/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/control-has-associated-label */
import {
  BroomIcon,
  CloseCircleOutlined,
  File,
  Navigation,
} from '@/assets/icons';
import { Button } from '@/components/ui';
import useChatHooks from '@/hooks/useChatHooks';
import useStreamMessage, {
  NewStreamMessagePayloads,
} from '@/hooks/useStreamMessage';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { homeLang } from '@/lib/lang/homeLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
// import { FiPaperclip } from 'react-icons/fi';
import { toast } from '@/components/ui/use-toast';
import { Register } from '@/pages/auths';
import { useMutation, useQueryClient } from 'react-query';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Folder2 from '@/assets/icons/Folder2';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { FiX } from 'react-icons/fi';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTheme } from '@/providers/ThemeProvider';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IContextClearRequestPayload } from '@/lib/typings/IBuboyContextClear';
import { cn } from '@/lib/utils';
import { useLogStore } from '@/zustand/stores/logStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import { Flex, TooltipWrapper } from '../../Wrappers';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';

import AddMyFilesModal from '../../MyFiles/AddMyFilesModal';
import UploadFile from '../../Chat/UploadFile';

interface Props {
  refetch?: () => void;
  setClientHeight?: (height: number) => void;
  refetchChatroom?: () => void;
  abortController?: AbortController | null;
  progressLoading?: boolean;
}

const ChatBar = ({
  refetch,
  setClientHeight,
  refetchChatroom,
  abortController,
  progressLoading,
}: Props) => {
  const { user } = useAuthStore();
  const [message, setMessage] = useState('');

  const { fileList, setFileList } = useFileStore();

  const {
    payloads,
    setPayloads,
    chat,
    setChat,
    messageId,
    uploadFileModalOpen,
    setUploadFileModalOpen,
  } = useChatStore([
    'payloads',
    'setPayloads',
    'chat',
    'setChat',
    'messageId',
    'uploadFileModalOpen',
    'setUploadFileModalOpen',
  ]);
  const { selectedModel, generateImage, setModalConfig } = useMainStore([
    'selectedModel',
    'generateImage',
    'setModalConfig',
  ]);
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();
  const { chatBotFile } = useChatBotResponseStore();
  const { handleStreamMessageChatBot } = useStreamMessage();
  const { handlePromptStats } = useChatHooks();
  const { clearContext } = useContextClearService();
  const { logsParameter } = useLogStore();

  const queryClient = useQueryClient();

  const { theme } = useTheme();

  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);

  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['message_thread']);
        if (refetch) {
          refetch();
        }
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    if (!message) return;

    const sentMessagesCount = parseInt(
      localStorage.getItem('sentMessages') || '0',
      10,
    );
    if (!user.is_user_verified && sentMessagesCount >= 3) {
      // open register modal if unverified user sent more than 3 queries
      setModalConfig({
        modalOpen: true,
        modalChildren: <Register />,
        modalClass: 'w-[min(90%,26rem)] overflow',
      });
      toast({
        variant: 'destructive',
        title: 'Please register to continue.',
        description: 'You need to register to send more messages.',
      });
      return;
    }

    const payload: NewStreamMessagePayloads = {
      chat_thread_id: payloads.chatThreadId!,
      message,
      is_ai_search: payloads.is_ai_search,
      selected_focus: payloads.selected_focus,
      model: chat.activeBot?.model || selectedModel,
      mode: fileList.length ? undefined : payloads.mode,
      remaining_tokens: payloads.remaining_tokens,
      platform: payloads.platform,
      agent_name: !generateImage
        ? chat.latestChat?.agent_name?.[0] ||
          chat.latestChat?.agent_name ||
          chat.activeBot?.agent_name
        : undefined,
      user_id: user._id,
      agent_id: payloads.agentId!,
      access_token: user?.token,
      timezone: logsParameter?.timezone,
      file_id: chatBotFile?.multipleFiles,
    };

    setMessage('');
    setPayloads({ ...payloads, message });
    setChat({ ...chat, botIsTyping: true, isFetching: true });
    localStorage.setItem('sentMessages', (sentMessagesCount + 1).toString());

    const handleError = () => {
      if (fileList.length > 0) setFileList([]);
      setPayloads({ ...payloads, message: '' });
      setChat({ ...chat, chatJoinedTextResponse: '', botIsTyping: false });
    };

    const doneProgress = async () => {
      if (chat.refetch) chat.refetch();
      setTimeout(() => {
        setChat({ ...chat, botIsTyping: false });
      }, 2000);

      const agentId = payloads.agentId || chat.activeBot?._id;
      if (agentId) {
        handlePromptStats(agentId);
      }
    };

    handleStreamMessageChatBot(
      payload,
      {
        onProgress: (joinedText: string) => {
          // console.log(joinedText);
          const data = joinedText.replace(/"data": \[(.*?)\][\s\S]*/g, '');
          setChat({
            ...chat,
            chatJoinedTextResponse: data,
            botIsTyping: true,
          });
        },
        onDoneProgress: doneProgress,
        onError: handleError,
      },
      abortController?.signal,
    );
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !chat.botIsTyping) {
      if (e.shiftKey) {
        // If Shift + Enter, insert a newline
        setMessage((prevMessage) => `${prevMessage}`);
      } else {
        e.preventDefault();
        handleSendMessage();
      }
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      const maxHeight = 200; // Maximum height in pixels
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';
      // console.log(textareaRef.current.clientHeight);
      // console.log({ message });
      if (setClientHeight) {
        if (textareaRef.current.clientHeight > 52 && message !== '') {
          setClientHeight(newHeight - 60); // Call the function to update height
        } else {
          setClientHeight(0);
        }
      }
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [message]);

  // const hiddenFileInput = useRef<HTMLInputElement>(null);

  // const handleFileClick = () => {
  //   if (hiddenFileInput && hiddenFileInput.current) {
  //     hiddenFileInput.current.click();
  //   }
  // };

  return (
    <Flex
      className={cn(
        'bg-nav-main w-full p-4 rounded-md flex-col gap-2',
        theme === 'light' && 'bg-gray-200',
      )}
    >
      {fileList.length > 0 && !chat.botIsTyping ? (
        <Button
          id="close-files-button-chatbar"
          title={fileList[0].name}
          variant="outline"
          className="flex items-center h-6 gap-1 px-2 py-1 text-xs font-medium bg-background-main"
          // onClick={() => handleClick()} // This line is commented out, make sure handleClick is defined
          icon={
            <CloseCircleOutlined
              className="hover:fill-secondary-500"
              onClick={() => setFileList([])}
            />
          }
          disabled={
            !!(
              chat.fileProgress &&
              chat.fileProgress <= 100 &&
              chat.fileStatus === 'Processing'
            )
          }
        >
          {ellipseText(fileList[0].name, 25)}
        </Button>
      ) : null}
      <Flex
        variant="centered"
        className="gap-2 px-3 rounded-md bg-input-and-foreground-main"
      >
        {/* <div className="ml-2 cursor-pointer">
          <ClearContext />
        </div> */}
        <button
          id="context-clear-button-chatbar"
          className={`bg-transparent duration-200 transition ${
            (!user.is_user_verified || chat.botIsTyping || isClearingContext) &&
            'opacity-50'
          }`}
          type="button"
          onClick={() => {
            handleClearContext({
              _id: messageId!,
              chat_thread_id: payloads.chatThreadId!,
              is_context_cleared: true,
            });
          }}
          disabled={
            !user.is_user_verified ||
            chat.botIsTyping ||
            isClearingContext ||
            progressLoading
          }
        >
          <BroomIcon height={25} width={25} className="text-placeholder-main" />
        </button>
        <textarea
          id="chat-with-agent-input"
          ref={textareaRef}
          value={message}
          tabIndex={0}
          maxLength={54000}
          rows={1}
          placeholder={homeLang.placeholders.searchBar}
          className="py-4 px-2 rounded-md text-start w-full m-0 resize-none scrollbar text-text-paragraph placeholder-placeholder-main bg-input-and-foreground-main focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm"
          style={{
            overflowY: 'hidden',
            fontFamily: 'Inter',
            // backgroundColor: 'white',
            outlineWidth: '0px',
          }}
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoSave="off"
          autoCapitalize="off"
          onChange={onChange}
          onKeyDown={onKeyDown}
        />

        <Button
          variant="secondary"
          id="chat-with-agent-button"
          onClick={handleSendMessage}
          disabled={
            chat.botIsTyping || message.trim() === '' || progressLoading
          }
          className="w-10 h-10 rounded-full bg-icon-main"
        >
          {chat.botIsTyping ? (
            <div className="-ml-1.5">
              <AnimatedLoader
                className="max-md:h-[24px] max-md:w-[24px] text-text-paragraph"
                width="21"
                height="21"
              />
            </div>
          ) : (
            <div className="-ml-2">
              <Navigation className="text-card-main" />
            </div>
          )}
        </Button>
      </Flex>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <TooltipWrapper side="bottom" content="Select Attachments">
            <DropdownMenuTrigger
              asChild
              disabled={chat.botIsTyping || progressLoading}
            >
              <Button
                id="attachments-button-chatroom"
                variant="outline"
                icon={<FiX className="rotate-45" size={16} />}
                className="flex items-center h-full gap-1 px-2 py-1 text-xs font-medium bg-background-main hover:bg-hover-card hover:text-text-paragraph"
              >
                {/* Media */}
              </Button>
            </DropdownMenuTrigger>
          </TooltipWrapper>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" side="right">
          <DropdownMenuGroup>
            <DropdownMenuItem
              id="my-files-button-chatroom"
              onClick={() => setAddMyFilesModalOpen(true)}
              disabled={fileList.length >= 3 || !!generateImage}
              className="gap-2"
            >
              <Folder2 className="size-4" />
              {homeLang.searchBar.myFilesLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="add-file-button-chatroom"
              onClick={() => setUploadFileModalOpen(true)}
              disabled={fileList.length >= 3 || !!generateImage}
              className="gap-2"
            >
              <File width={16} height={16} color="#050505" />
              {homeLang.searchBar.fileLabel}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* <button
        type="button"
        className="bg-transparent shadow-none text-slate-500"
        onClick={handleFileClick}
        title="Attach a file"
        disabled
      >
        <File color="#3090FB" width={40} height={40} />

        <Input
          id="fileupload"
          type="file"
          multiple={false}
          onChange={(e) => {
            const { files } = e.target;

            if (files && files.length > 0) {
              setFileList([files[0]] as File[]);
            } else {
              setFileList([]);
            }
          }}
          ref={hiddenFileInput}
          className="hidden"
          accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, text/csv"
        />
      </button> */}

      {/* My Files Modal */}

      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => setAddMyFilesModalOpen(open)}
      >
        <DialogContent className="max-w-6xl px-0 pb-0 max-h-[90vh] border-stroke-card">
          <AddMyFilesModal refetch={refetchChatroom} isInAgents />
        </DialogContent>
      </Dialog>

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadFile />
        </DialogContent>
      </Dialog>
    </Flex>
  );
};

export default ChatBar;
