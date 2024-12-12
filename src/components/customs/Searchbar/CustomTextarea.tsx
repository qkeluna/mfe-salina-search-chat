/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { BroomIcon, Navigation } from '@/assets/icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { useContextClearService } from '@/dataServices/buboy/contextClear';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { hasLink, isDLPLinkOnHold } from '@/lib/helpers/hasLink';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { IContextClearRequestPayload } from '@/lib/typings/IBuboyContextClear';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { CheckCircle2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useAudioRecorder from 'myAgents/useAudioRecorder';
import MicButton from 'myAgents/MicButton';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BodyText from '../Typography/BodyText';

interface Props {
  placeholder?: string;
  isAgentChat?: boolean;
  setMessages?: React.Dispatch<React.SetStateAction<IMessages[]>>;
  handleChat?: (text?: string) => void;
  isEditMode?: boolean;
  isDisabled?: boolean;
  isBotTyping?: boolean;
  refetch?: () => void;
  agentStatus?: string;
  setClientHeight?: (height: number) => void;
}

const CustomTextArea = ({
  placeholder,
  isAgentChat,
  setMessages,
  handleChat,
  isEditMode,
  isDisabled,
  isBotTyping,
  refetch,
  agentStatus,
  setClientHeight,
}: Props) => {
  const { toast } = useToast();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { logsParameter: geoInfo } = useLogStore();
  const { fileList, setCurrentFileId, setMultipleFileId } = useFileStore();
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { setIsUploadingFile } = useChatStore(['setIsUploadingFile']);
  const {
    setSearchPopoverOpen,
    setSelectedPlatform,
    setIsFileUploadLoading,
    setShowFilesSidebar,
    selectedSearchSource,
    generateImage,
  } = useMainStore([
    'setSearchPopoverOpen',
    'setSelectedPlatform',
    'setIsFileUploadLoading',
    'setShowFilesSidebar',
    'selectedSearchSource',
    'generateImage',
  ]);
  const { isChatBotBuilderCreated } = useChatBotBuilderStore();
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { clearContext } = useContextClearService();
  const { messageId } = useChatStore(['messageId']);
  const threadId = searchParams.get('thread');
  const { theme } = useTheme();

  const { upload } = bebotUploadService();
  const { setUploadToApp } = useUploadStore();
  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: uploadMutation, isLoading } = useMutation(upload);
  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

  const [query, setQuery] = useState('');

  const isQueryHasLink = hasLink(query);
  const isLinkOnHold = isDLPLinkOnHold(query);

  const {
    getVideoMetadata,
    result,
    isLoadingLinkMetaData,
    isSuccess,
    isValidationSuccess,
    reset,
  } = useUrlValidator();

  const queryClient = useQueryClient();

  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);

  const {
    isAudioRecording,
    isSTTLoading,
    transcription,
    handleRecord,
    handleStopRecord,
    setTranscription,
  } = useAudioRecorder();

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

  const handleCreateChatroom = async (url?: string) => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });
      setSelectedPlatform('salina');
      if (url) {
        setIsUploadingFile(true);

        navigate(`${MAIN_ROUTES.CHAT}?rid=${response.chat_room_id}`, {
          state: { link: url, type: 'link' },
          replace: true,
        });

        const videoLink: UploadedFileProps = {
          type: 'link',
          title: url,
          duration: '',
          id: Math.random() * 9999,
          link: url,
        };

        setUploadToApp({
          UploadedFiles: [videoLink],
          currentChatRoomId: response.chat_room_id,
        });
      } else {
        const baseUrl = `${MAIN_ROUTES.CHAT}?query=${encodeURIComponent(
          query,
        )}&search=true&rid=${response.chat_room_id}`;

        navigate(
          `${baseUrl}${
            selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''
          }${generateImage ? `&mode=image` : ''}`,
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpload = async (file: File[]) => {
    try {
      const response = await uploadMutation({
        file_upload: file,
        platform: 'unified',
        logs_parameter: geoInfo
          ? {
              ip: geoInfo.ip,
              city: geoInfo.city,
              region: geoInfo.region,
              country: geoInfo.country,
              country_name: geoInfo.country_name,
              country_code: geoInfo.country_code,
              country_code_iso3: geoInfo.country_code_iso3,
              latitude: geoInfo.latitude,
              longitude: geoInfo.longitude,
            }
          : undefined,
      });

      if (response.data.files.length > 1) {
        const fileIds = response.data.files.map((f) => f.file_id);
        const fileIdsString = `[${fileIds.join(', ')}]`;
        setMultipleFileId(fileIdsString);
      }
      setCurrentFileId(response.data.files[0].file_id);
      setCurrentRoomId(response.chat_room_id);
      setSelectedPlatform('bebot');
      setShowFilesSidebar(false);
      setIsFileUploadLoading(false);
      if (query !== '') {
        navigate(
          `${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
            response.data.files[0].file_name,
          )}&query=${encodeURIComponent(query)}&rid=${response.chat_room_id}`,
        );
      } else {
        navigate(
          `${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
            response.data.files[0].file_name,
          )}&rid=${response.chat_room_id}`,
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const sendMessage = () => {
    if ((query.trim() === '' && fileList.length === 0) || isCreatingChatroom) {
      return;
    }
    if (isAgentChat && setMessages && handleChat && isEditMode) {
      setMessages((prev) => [
        ...prev,
        {
          _id: prev.length.toString(),
          chat_thread_id: [],
          role: 'user',
          content: query,
          suggested_replies: [],
          date_created: '',
          date_updated: '',
          is_context_cleared: false,
          feedback: false,
          files: {
            file_name: '',
            file_size: '',
          },
          is_pinned: false,
        },
      ]);
      setSelectedPlatform('bebot');
      handleChat(query);
    } else if (fileList.length > 0) {
      setVideoLink('');
      setIsFileUploadLoading(true);
      handleUpload(fileList);
    } else if (query.trim() !== '' && !isAgentChat && fileList.length === 0) {
      setVideoLink('');
      if (currentRoomId) {
        setCurrentRoomId(undefined);
      }
      if (isLinkOnHold) {
        return;
      }
      if (
        !isSuccess &&
        isValidationSuccess &&
        isQueryHasLink.url !== '' &&
        query !== '' &&
        !isLoadingLinkMetaData
      ) {
        return;
      }
      // if (isQueryHasLink.url) {
      //   if (!isSuccess || result?.is_live) {
      //     return;
      //   }
      //   resetUploadStore();
      //   setSelectedPlatform('salina');
      //   setVideoLink('');
      //   setIsVideoAttaching(true);
      //   handleCreateChatroom(isQueryHasLink.url);

      //   // navigate('/video/chat', {
      //   //   state: { link: isQueryHasLink.url, selectedModel },
      //   // });
      // } else {
      //   setVideoLink('');
      //   setSelectedPlatform('bebot');
      //   handleCreateChatroom();
      // }

      setVideoLink('');
      setSelectedPlatform('bebot');
      handleCreateChatroom();
      // toast({
      //   variant: 'default',
      //   title: 'Coming Soon',
      //   description:
      //     'This feature is in development and will be available soon.',
      // });
    }
    setSearchPopoverOpen(false);
    setQuery('');
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      const maxHeight = 130; // Maximum height in pixels
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';
      // console.log({ message });

      if (setClientHeight) {
        if (textareaRef.current.clientHeight > 52 && query !== '') {
          setClientHeight(newHeight - 60); // Call the function to update height
        } else {
          setClientHeight(0);
        }
      }
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [query]);

  useEffect(() => {
    if (transcription) {
      setQuery((prevQuery) => `${prevQuery} ${transcription}`);
      setTranscription('');
    }
  }, [transcription]);

  useEffect(() => {
    if (isSuccess && isValidationSuccess) {
      setTimeout(() => {
        sendMessage();
      }, 500);
    }
  }, [isSuccess, isValidationSuccess]);

  return (
    <div className="flex flex-col justify-start mb-1">
      <div
        className={`${
          isAgentChat ? 'w-full' : 'w-full'
        } relative flex items-center justify-center mt-3`}
      >
        {!pathname.includes('/home') && (
          <button
            id="context-clear-button-custom"
            className={`absolute bottom-3 p-0 duration-300 transition rounded-md md:bottom-[0.56rem] md:p-2 bg-transparent left-3 md:left-2 border-0 ${
              (isBotTyping || isClearingContext || !isChatBotBuilderCreated) &&
              'opacity-50'
            }`}
            type="button"
            onClick={() => {
              handleClearContext({
                _id: messageId!,
                chat_thread_id: threadId!,
                is_context_cleared: true,
              });
            }}
            disabled={
              !isChatBotBuilderCreated || isBotTyping || isClearingContext
            }
          >
            <BroomIcon
              height={24}
              width={24}
              className="text-placeholder-main"
            />
          </button>
        )}
        <textarea
          id="query-area-home"
          ref={textareaRef}
          maxLength={54000}
          tabIndex={0}
          rows={1}
          placeholder={placeholder || homeLang.placeholders.searchBar}
          className={cn(
            'bg-input-and-foreground-main p-4 pl-4 pr-20 rounded-md text-start w-full max-h-[130px] min-h-[55px] m-0 resize-none text-text-paragraph placeholder-placeholder-main focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm scrollbar',
            pathname.includes('/chat') && 'pl-14 pr-16',
            theme === 'light' && 'border border-solid border-stroke-card',
            placeholder &&
              placeholder.includes('Test your chatbot here') &&
              'border border-solid border-stroke-card',
          )}
          style={{
            overflowX: 'hidden',
            fontFamily: 'Inter',
            // backgroundColor: 'var(--color-input-and-foreground-main)',
            outlineWidth: '0px',
          }}
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoSave="off"
          autoCapitalize="off"
          onChange={(e) => {
            setQuery(e.target.value);
            if (isValidationSuccess) {
              reset();
            }
          }}
          value={query}
          onKeyDown={async (e) => {
            if (e.shiftKey && e.key === 'Enter') {
              setQuery(`${query}`);
            }
            if (
              e.key === 'Enter' &&
              !isBotTyping &&
              !e.ctrlKey &&
              !e.altKey &&
              !e.shiftKey
            ) {
              e.preventDefault();
              if (
                isLoadingLinkMetaData ||
                isValidationSuccess ||
                isCreatingChatroom ||
                isLoading
              )
                return;

              // if (isQueryHasLink.hasLink) {
              //   await getVideoMetadata(isQueryHasLink.url || '');
              // } else {
              //   sendMessage();
              // }
              sendMessage();
            }
          }}
          disabled={
            isLoadingLinkMetaData ||
            (isSuccess && isValidationSuccess && !result?.is_live) ||
            (isAgentChat && agentStatus !== 'Success')
          }
        />
        {isLoadingLinkMetaData && query && (
          <AnimatedLoader className="absolute right-14 text-text-paragraph" />
        )}
        {isSuccess && isValidationSuccess && !result?.is_live && query && (
          <CheckCircle2Icon className="absolute right-14 fill-[#32D291] stroke-background-main" />
        )}
        <div>
          <MicButton
            loaderClassName="absolute bg-[#F4F4F5] pointer-events-none right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.38rem] p-1 md:p-2 rounded-full transition duration-200"
            stopClassName="absolute bg-red-500 hover:bg-red-700 right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.38rem] p-1 md:p-2 rounded-full transition duration-200"
            playClassName="absolute bg-placeholder-main/20 hover:bg-icon-main right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.38rem] p-1 md:p-2 rounded-full transition duration-200"
            height={24}
            width={24}
            stopOnClick={handleStopRecord}
            playOnClick={handleRecord}
            isRecording={isAudioRecording}
            isLoading={isSTTLoading}
            isDisabled={
              isLoading ||
              !!isDisabled ||
              isBotTyping ||
              isCreatingChatroom ||
              (isAgentChat && agentStatus !== 'Success')
            }
          />
          <button
            id="send-button-home"
            className={cn(
              'absolute bottom-3 p-0 rounded-full md:bottom-[0.38rem] md:p-2 duration-200 transition bg-icon-main right-3 md:right-2 border-0',
              (isLoading ||
                (fileList.length === 0 && query.trim() === '') ||
                isCreatingChatroom ||
                isBotTyping ||
                isDisabled ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live) ||
                (isAgentChat && agentStatus !== 'Success')) &&
                'bg-placeholder-main/20',
              pathname.includes('/home') && 'p-1 bottom-3',
            )}
            // className={`absolute bottom-3 p-0 rounded-full md:bottom-[0.38rem] md:p-2 duration-200 transition ${
            //   isLoading ||
            //   (fileList.length === 0 && query.trim() === '') ||
            //   isCreatingChatroom ||
            //   isBotTyping ||
            //   isDisabled ||
            //   isLoadingLinkMetaData ||
            //   (isSuccess && isValidationSuccess && !result?.is_live) ||
            //   (isAgentChat && agentStatus !== 'Success')
            //     ? 'bg-[#717171]/20'
            //     : 'bg-gray-900'
            // }   right-3 md:right-2 border-0 `}
            // ${
            //   isDisabled ||
            //   (fileList.length === 0 && query.trim() === '') ||
            //   isBotTyping ||
            //   isLoadingLinkMetaData
            //     ? 'bg-[#717171]/20'
            //     : 'bg-gray-900'
            // }
            type="button"
            disabled={
              isLoading ||
              !!isDisabled ||
              isBotTyping ||
              isLoadingLinkMetaData ||
              isCreatingChatroom ||
              (isSuccess && isValidationSuccess && !result?.is_live) ||
              (isAgentChat && agentStatus !== 'Success')
            }
            onClick={() => {
              if (isQueryHasLink.hasLink) {
                getVideoMetadata(isQueryHasLink.url || '');
              } else {
                sendMessage();
              }
            }}
          >
            {isLoading ? (
              <AnimatedLoader
                className="max-md:h-[24px] max-md:w-[24px] text-text-paragraph"
                width="21"
                height="21"
              />
            ) : (
              <Navigation className="text-card-main" />
            )}
          </button>
        </div>
      </div>
      {(isLinkOnHold ||
        (!isSuccess &&
          isValidationSuccess &&
          isQueryHasLink.url !== '' &&
          query !== '' &&
          !isLoadingLinkMetaData &&
          !result?.is_live) ||
        (isSuccess &&
          result?.is_live &&
          query !== '' &&
          isQueryHasLink.url !== '' &&
          isValidationSuccess)) && (
        <BodyText level={5} className="my-2 font-bold text-red-500">
          {modalLang.uploadVideo.err.link.url}
        </BodyText>
      )}
    </div>
  );
};

export default CustomTextArea;
