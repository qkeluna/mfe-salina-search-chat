/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import useAudioRecorder from '@/hooks/useAudioRecorder';
import { errorLang } from '@/lib/lang/errorLang';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { homeLang } from '@/lib/lang/homeLang';
import { toastLang } from '@/lib/lang/toastLang';
import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import SendButtonGroup from './SendButtonGroup';
import SourceButtonGroup from './SourceButtonGroup';

interface ChatBarProps {
  handleQuery: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  id: string;
  refetch: () => void;
  refetchChatroom: () => void;
  messages?: MessageType[];
  disableMessageBar?: boolean;
  // chatroomData?: any;
}

const NewChatBar = ({
  handleQuery,
  setMessages,
  id,
  refetch,
  messages,
  disableMessageBar,
  refetchChatroom,
}: ChatBarProps) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const { pathname } = useLocation();
  // const makewithairoute = pathname.includes('/makewithai');
  const isInDocumentChatView = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_AI);
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { toast } = useToast();
  const { multipleFileId } = useFileStore();
  const { fileList } = useFileStore();
  const { currentRoomId, setCurrentChatId, isSuggestReply } =
    useChatroomStore();
  const {
    defaultQuery,
    isDoneGeneratingActivity,
    isMessageBarFocused,
    setIsMessageBarFocused,
  } = useChatStore([
    'defaultQuery',
    'isDoneGeneratingActivity',
    'isMessageBarFocused',
    'setIsMessageBarFocused',
  ]);

  const {
    useImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
    activeIcon,
  } = useMainStore([
    'setShowFilesSidebar',
    'useImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
    'activeIcon',
  ]);

  const { createChatRoom } = bebotChatroomService();

  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

  const [userQuery, setUserQuery] = useState('');
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);

  const { transcription, setTranscription } = useAudioRecorder();

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = 80; // Max height for the textarea
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;

      const isTextOverflowing = textareaRef.current.scrollHeight > maxHeight;
      textareaRef.current.style.overflowY = isTextOverflowing
        ? 'auto'
        : 'hidden';
      setIsOverflowing(isTextOverflowing);
    }
  };

  // Handle typing state with debounce
  const handleTyping = useCallback(() => {
    setIsTyping(true);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to detect when user stops typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 300);
  }, []);

  // Handles creating a chatroom from project route and redirecting to chat page
  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });

      if (response.data) {
        queryClient.invalidateQueries('infinite_projects');

        navigate(
          `${MAIN_ROUTES.CHAT}?search=true&rid=${response.data}${selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''}`,
          {
            replace: true,
          },
        );
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
  };

  // Main handler for sending messages
  const handleSend = async () => {
    if (isCreatingChatroom || isDoneGeneratingActivity || disableMessageBar)
      return;

    if (userQuery.trim()) {
      setUserQuery(userQuery);

      if (isInProjectRoute) {
        await handleCreateChatroom();
      } else {
        if (messages && messages.length === 1 && messages[0].id === '0') {
          setMessages([
            {
              id: '0',
              message: userQuery,
              type: 'user',
              feedback: null,
              file:
                fileList.length > 0
                  ? [
                      {
                        file_name: fileList[0].name,
                        file_size: fileList[0].size,
                        file_type: fileList[0].type,
                      },
                    ]
                  : undefined,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: prev.length.toString(),
              message: userQuery,
              type: 'user',
              feedback: null,
              file:
                fileList.length > 0
                  ? [
                      {
                        file_name: fileList[0].name,
                        file_size: fileList[0].size,
                        file_type: fileList[0].type,
                      },
                    ]
                  : undefined,
            },
          ]);
        }

        handleQuery({
          file_id: (multipleFileId as string) || fileIdFromParams!,
          chat_room_id: (currentRoomId as string) || activeChatroomId!,
          isGenerateImage:
            (useImageGenerator as boolean) || (generateImage as boolean),
          message: userQuery,
          is_suggest_reply: isSuggestReply,
        });
      }
    }

    setUserQuery('');
    setIsTyping(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Textarea handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      handleTyping();
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserQuery(e.target.value);
    handleTyping();
  };

  const handleFocus = () => {
    setIsMessageBarFocused(true);
  };

  const handleBlur = () => {
    // Small delay to allow for clicks on buttons to close the chatbar
    setTimeout(() => {
      if (userQuery.trim() === '' && !isMessageBarFocused) {
        setIsMessageBarFocused(false);
      }
    }, 150);
  };

  // Handle clicking on the collapsed state to expand the chatbar
  const handleCollapsedClick = () => {
    setIsMessageBarFocused(true);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 100);
  };

  // Handle outside clicks to close the chatbar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Check if click is on popover/dropdown/dialog content
      const isPopoverClick =
        target.closest('#source-button-group-chat') ||
        target.closest('#send-button-group-chat') ||
        target.closest('#attachments-dropdown-menu-chat') ||
        target.closest('#more-options-dropdown-menu-chat') ||
        target.closest('[role="dialog"]') ||
        target.closest('[data-state="open"]');

      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        !isPopoverClick
      ) {
        setTimeout(() => {
          if (userQuery.trim() === '') {
            setIsMessageBarFocused(false);
          }
        }, 100);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userQuery]);

  useEffect(() => {
    setCurrentChatId(id);
  }, [id]);

  useEffect(() => {
    setUserQuery(defaultQuery.query);
  }, [defaultQuery]);

  useEffect(() => {
    const roomId = currentRoomId || chatroomIdFromParams;
    setActiveChatroomId(roomId);
  }, [currentRoomId, chatroomIdFromParams]);

  // Set the selected search source based on the selected focus from params
  useEffect(() => {
    if (selectedFocus) {
      const matchSource = CONTENT_ITEMS.find(
        (item) => item.key === selectedFocus,
      );

      if (
        matchSource &&
        (!selectedSearchSource || selectedSearchSource.key !== selectedFocus)
      ) {
        setSelectedSearchSource(matchSource);
      }
    }
  }, [selectedFocus]);

  // Sets the transcription from the microphone to the query
  useEffect(() => {
    if (transcription) {
      setUserQuery((prevQuery) => `${prevQuery} ${transcription}`);
      setTranscription('');
    }
  }, [transcription]);

  // Auto-resize textarea on query change
  useEffect(() => {
    autoResizeTextarea();
  }, [userQuery]);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={cn(
        'relative w-full max-w-[706px] border border-stroke-main bg-input-and-foreground-main shadow-messageBar transition-all duration-300 ease-in-out mx-auto',
        isMessageBarFocused
          ? 'rounded-lg shadow-messageBarFocused'
          : 'rounded-2xl',
        isInDocumentChatView && activeIcon.length === 2 && 'max-w-[680px]',
        isInDocumentTranslateAI && 'shadow-none',
      )}
    >
      <div
        className={cn(
          'transition-all duration-300 ease-in-out',
          isMessageBarFocused ? 'p-4 space-y-4' : 'px-4 py-3',
        )}
      >
        <div className="flex-1 relative w-full">
          {/* Collapsed State */}
          {!isMessageBarFocused ? (
            <div
              role="button"
              tabIndex={0}
              className="flex items-center justify-between w-full cursor-text"
              onClick={handleCollapsedClick}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCollapsedClick();
                }
              }}
            >
              <div className="flex-1 cursor-text text-sm text-placeholder-main">
                {homeLang.placeholders.searchBar}
              </div>

              <SendButtonGroup
                isCreatingChatroom={isCreatingChatroom}
                handleSend={handleSend}
                query={userQuery}
                fileList={fileList}
                isExpanded={isMessageBarFocused}
                disableMessageBar={disableMessageBar ?? false}
                id={id}
                refetch={refetch}
              />
            </div>
          ) : (
            // Expanded state full textarea
            <>
              <textarea
                id="query-bar-textarea-chat"
                ref={textareaRef}
                value={userQuery}
                onChange={handleQueryChange}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder={homeLang.placeholders.searchBar}
                rows={1}
                className={cn(
                  'w-full min-h-[38px] resize-none rounded-md border-0 bg-transparent text-sm text-text-paragraph placeholder-placeholder-main focus:outline-none focus:ring-0 scrollbar',
                )}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  lineHeight: '1.5',
                }}
              />

              {/* Gradient for the textarea to blur last line of text when overflowing */}
              {isOverflowing && !isTyping && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to bottom, transparent 0%, rgb(var(--color-input-and-foreground-main) / 0.8) 70%, rgb(var(--color-input-and-foreground-main)) 100%)',
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* Action Buttons when expanded */}
        {isMessageBarFocused && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.1 }}
            className="flex justify-between items-center gap-1 flex-shrink-0 w-full"
          >
            {/* Search Source, Projects, and File Attachment */}
            <SourceButtonGroup
              selectedSearchSource={selectedSearchSource}
              fileList={fileList}
              chatroomIdFromParams={chatroomIdFromParams}
              refetchChatroom={refetchChatroom}
              disableMessageBar={disableMessageBar ?? false}
            />

            {/* Model Selection, Mic, and Send Button */}
            {/* Voice Input and Send Button */}
            <SendButtonGroup
              isCreatingChatroom={isCreatingChatroom}
              handleSend={handleSend}
              query={userQuery}
              fileList={fileList}
              isExpanded={isMessageBarFocused}
              disableMessageBar={disableMessageBar ?? false}
              id={id}
              refetch={refetch}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default NewChatBar;
