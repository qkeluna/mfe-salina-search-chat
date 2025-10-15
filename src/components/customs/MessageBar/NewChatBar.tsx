/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { useToast } from '@/components/ui/use-toast';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { homeLang } from '@/lib/lang/homeLang';
import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PiArrowBendDownRightDuotone } from 'react-icons/pi';
import { useLocation, useSearchParams } from 'react-router-dom';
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
  chatroomData?: any;
  // ✅ Worknote context function (backend handles edit detection)
  extractWorknoteIds?: () => string[];
}

const NewChatBar = ({
  handleQuery,
  setMessages,
  id,
  refetch,
  messages,
  disableMessageBar,
  refetchChatroom,
  chatroomData,
  extractWorknoteIds,
}: ChatBarProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { pathname } = useLocation();
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { multipleFileId } = useFileStore();
  const { fileList } = useFileStore();
  const { currentRoomId, setCurrentChatId, isSuggestReply } =
    useChatroomStore();
  const {
    defaultQuery,
    isDoneGeneratingActivity,
    isMessageBarFocused,
    setIsMessageBarFocused,
    selectedText,
    setSelectedText,
  } = useChatStore([
    'defaultQuery',
    'isDoneGeneratingActivity',
    'isMessageBarFocused',
    'setIsMessageBarFocused',
    'selectedText',
    'setSelectedText',
  ]);

  const {
    useImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
  } = useMainStore([
    'setShowFilesSidebar',
    'useImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
  ]);

  const { isAnyWorknoteEditing } = useWorknoteUI();
  const { toast } = useToast();

  const [userQuery, setUserQuery] = useState('');
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);
  const [isMicActive, setIsMicActive] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );

  // Check if we have selected text to show
  const hasSelectedText = Boolean(
    selectedText && selectedText.trim().length > 0,
  );

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      if (userQuery.trim() === '') {
        textareaRef.current.style.height = 'auto';
        return;
      }

      textareaRef.current.style.height = 'auto';
      const maxHeight = 80; // Max height for the textarea
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  };

  // Main handler for sending messages
  const handleSend = async () => {
    if (
      (isDoneGeneratingActivity && !isInDocumentTranslateAI) ||
      disableMessageBar
    )
      return;

    // Prevent sending messages when WorkNote is in editing mode
    if (isAnyWorknoteEditing) {
      toast({
        title: 'Exit Edit Mode',
        description:
          'Save your changes or cancel to exit edit mode before sending messages.',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    if (userQuery.trim()) {
      // Create the final message with selected text context if available
      let finalMessage = userQuery;
      if (hasSelectedText) {
        // Clean the selected text by removing excessive whitespace
        const cleanedSelectedText = selectedText
          .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
          .trim(); // Remove leading/trailing whitespace

        // Format with blockquote (vertical line) similar to Explain functionality
        finalMessage = `${userQuery}\n\n> ${cleanedSelectedText}`;
      }

      setUserQuery(userQuery);

      if (messages && messages.length === 1 && messages[0].id === '0') {
        setMessages([
          {
            id: '0',
            message: finalMessage,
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
            message: finalMessage,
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

      // ✅ Check if there are worknotes in the chat - backend will handle edit detection
      let targetWorknoteId: string | null = null;
      if (extractWorknoteIds) {
        const worknoteIds = extractWorknoteIds();

        // ✅ If worknotes exist, always send the most recent one as context
        // Backend will decide if it's an edit or just context
        if (worknoteIds.length > 0) {
          targetWorknoteId = worknoteIds[worknoteIds.length - 1]; // Most recent worknote
        }
      }

      // ✅ Detect if user is requesting worknote generation/editing
      // Keywords that indicate worknote operations (not just normal chat)
      const worknoteKeywords = [
        'edit',
        'update',
        'modify',
        'change',
        'generate',
        'create',
        'worknote',
        'document',
        'rewrite',
        'revise',
        'improve',
        'enhance',
      ];

      const isWorknoteRequest =
        !!targetWorknoteId &&
        worknoteKeywords.some((keyword) =>
          finalMessage.toLowerCase().includes(keyword),
        );

      // Regular chat request (always include worknote_id if available)
      handleQuery({
        file_id: (multipleFileId as string) || fileIdFromParams!,
        chat_room_id: (currentRoomId as string) || activeChatroomId!,
        isGenerateImage:
          (useImageGenerator as boolean) || (generateImage as boolean),
        message: finalMessage,
        is_suggest_reply: isSuggestReply,
        // ✅ Keep sidebar open only when:
        // 1. Using Ask Salina feature (hasSelectedText), OR
        // 2. User is explicitly requesting worknote operations (edit, generate, etc.)
        keepSidebarOpen: hasSelectedText || isWorknoteRequest,
        ...(targetWorknoteId && { worknote_id: targetWorknoteId }), // Include worknote_id for backend context
      });
    }

    setUserQuery('');
    setSelectedText(''); // Clear selected text after sending
    setIsMessageBarFocused(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.blur();
    }
  };

  // Textarea handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();

      // Prevent sending messages when WorkNote is in editing mode
      if (isAnyWorknoteEditing) {
        toast({
          title: 'Exit Edit Mode',
          description:
            'Save your changes or cancel to exit edit mode before sending messages.',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }

      handleSend();
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserQuery(e.target.value);
  };

  const setUserMessageFromMicFn = (message: string) => {
    setUserQuery((prevQuery) =>
      prevQuery ? `${prevQuery} ${message}` : message,
    );
  };

  const handleFocus = () => {
    // Don't expand when selected text is present
    if (!hasSelectedText) {
      setIsMessageBarFocused(true);
    }
  };

  const handleBlur = () => {
    // Small delay to allow for clicks on buttons to close the chatbar
    setTimeout(() => {
      if (userQuery.trim() === '' && !isMessageBarFocused) {
        setIsMessageBarFocused(false);
      }
    }, 150);
  };

  const handleClearSelectedText = () => {
    setSelectedText('');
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
        target.closest('#select-model-content-chat') ||
        target.closest('#select-model-chat') ||
        target.closest('[role="dialog"]') ||
        target.closest('[role="combobox"]') ||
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

    document.addEventListener('pointerdown', handleClickOutside);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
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

  // Auto-resize textarea on query change
  useEffect(() => {
    autoResizeTextarea();
  }, [userQuery]);

  return (
    <motion.div
      onClick={hasSelectedText ? undefined : handleFocus}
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
        'relative w-full overflow-hidden rounded-2xl bg-message-bar-main shadow-messageBar transition-all duration-300 ease-in-out',
        isMessageBarFocused && 'max-h-[10rem] shadow-messageBarFocused',
        isInDocumentTranslateAI && 'min-w-full shadow-none',
        isMicActive && 'shadow-messageBarFocused',
      )}
    >
      <div
        className={cn(
          'h-full p-4 transition-all duration-300 ease-in-out',
          isMessageBarFocused && !hasSelectedText && 'mb-[2rem] space-y-4',
          hasSelectedText && 'space-y-3',
        )}
      >
        {/* Selected Text Display */}
        <AnimatePresence>
          {hasSelectedText && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mb-6 rounded-xl bg-stroke-main p-3"
            >
              <div className="grid grid-cols-[auto_1fr_auto] items-start gap-3">
                <PiArrowBendDownRightDuotone className="mt-0.5 h-4 w-4 text-text-paragraph" />
                <p className="line-clamp-3 text-sm leading-relaxed text-text-paragraph">
                  {selectedText}
                </p>
                <button
                  type="button"
                  onClick={handleClearSelectedText}
                  className="hover:text-text-secondary text-text-paragraph transition-colors"
                >
                  <Icon.Close className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="relative flex h-full w-full flex-1 flex-col justify-between"
          onClick={hasSelectedText ? undefined : handleFocus}
        >
          <div className="flex items-center justify-between">
            <textarea
              id="query-bar-textarea-chat"
              maxLength={54000}
              ref={textareaRef}
              value={userQuery}
              onChange={handleQueryChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={
                hasSelectedText
                  ? 'Ask a question about the selected text...'
                  : homeLang.placeholders.searchBar
              }
              rows={1}
              className={cn(
                'scrollbar flex min-h-0 w-full resize-none items-center justify-between overflow-x-hidden rounded-md border-0 bg-transparent text-sm leading-[1.5] text-text-paragraph placeholder-placeholder-dark focus:outline-none focus:ring-0 focus:ring-offset-0',
                isMessageBarFocused && !hasSelectedText && 'min-h-[3rem]',
                isMicActive && 'pointer-events-none opacity-50',
              )}
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          'absolute bottom-0 right-0 flex h-[2.1rem] w-fit translate-y-[-30%] items-center justify-between px-4',
          isMessageBarFocused && !hasSelectedText && 'w-full',
        )}
      >
        <AnimatePresence>
          {isMessageBarFocused && !hasSelectedText && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: isMicActive ? 0.6 : 1,
                y: 0,
                scale: isMicActive ? 0.95 : 1,
              }}
              exit={{
                opacity: 0,
                y: 20,
                transition: { duration: 0.1 },
              }}
              transition={{
                duration: isMicActive ? 0.25 : 0.1,
                ease: isMicActive ? [0.4, 0, 0.2, 1] : 'easeInOut',
                delay: isMicActive ? 0 : 0.1,
              }}
              style={{
                pointerEvents: isMicActive ? 'none' : 'auto',
              }}
            >
              <SourceButtonGroup
                selectedSearchSource={selectedSearchSource}
                fileList={fileList}
                chatroomIdFromParams={chatroomIdFromParams}
                refetchChatroom={refetchChatroom}
                disableMessageBar={disableMessageBar ?? false}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-shrink-0 items-center justify-center">
          <SendButtonGroup
            isCreatingChatroom={false}
            handleSend={handleSend}
            query={userQuery}
            fileList={fileList}
            isExpanded={isMessageBarFocused && !hasSelectedText}
            disableMessageBar={disableMessageBar ?? false}
            id={id}
            refetch={refetch}
            isMicActive={isMicActive}
            mediaRecorder={mediaRecorder}
            setIsMicActive={setIsMicActive}
            setMediaRecorder={setMediaRecorder}
            chatroomData={chatroomData}
            handleSetUserMessageFromMic={(message) => {
              setUserMessageFromMicFn(message);
            }}
            hideIcons={hasSelectedText}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default NewChatBar;
