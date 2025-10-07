/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useSelectedWorknote, useUpdateWorknote } from '@/hooks/useWorknote';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import StreamingMarkdownViewer from './StreamingMarkdownViewer';
import WorkNoteActions from './WorknoteActions';
import WorkNoteEditor from './WorknoteEditor';

interface Props {
  fileName?: string;
  content?: string;
  isLoading?: boolean;
  onCopy?: () => void;
  onEnhance?: () => void;
  onAdd?: () => void;
  onClose?: () => void;
  width?: string;
  className?: string;
  // NEW: Props from Chat.tsx for streaming
  message?: string;
  botResponse?: string;
  isBotTyping?: boolean;
  chatId?: string; // NEW: Add chatId prop for StreamingMarkdownViewer
}

const WorkNoteSidebar = ({
  fileName: propFileName = 'Untitled Work Note',
  content: propContent,
  isLoading = false,
  onCopy,
  onEnhance,
  onAdd,
  onClose,
  width = 'w-full',
  className,
  // NEW: Props from Chat.tsx for streaming
  message,
  botResponse,
  isBotTyping,
  chatId, // NEW: Add chatId prop
}: Props) => {
  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');
  const [isExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [fileNameState, setFileNameState] = useState(propFileName);
  const [isRenaming, setIsRenaming] = useState(false);
  const [closeAttempts, setCloseAttempts] = useState(0);

  // ✅ Streaming state management - tied to chatId, NOT worknoteId
  const [isShowingStreaming, setIsShowingStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [hasStreamingCompleted, setHasStreamingCompleted] = useState(false);

  // ✅ Track which chatIds have been streamed (not worknoteIds)
  const streamedChatIdsRef = useRef<Set<string>>(new Set());

  const { toast } = useToast();

  const { initializeWorknote, setTitle, markTitleSaved, markAsStreamed } =
    useWorknoteEditStore();
  const { setWorknoteEditing } = useWorknoteUI();
  const { activeIcon, setActiveIcon } = useMainStore([
    'activeIcon',
    'setActiveIcon',
  ]);

  const {
    selectedWorknoteId,
    worknoteData,
    isLoading: worknoteLoading,
    hasSelectedWorknote,
  } = useSelectedWorknote();

  const updateWorknote = useUpdateWorknote();

  const worknoteId = selectedWorknoteId;

  // ✅ Get title from Zustand store
  const worknoteTitle = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.title : null,
  );

  // ✅ Use Zustand title as the source of truth
  const fileName = worknoteTitle || worknoteData?.title || fileNameState;

  // ✅ Get document blocks and streaming state at component level (after worknoteId is defined)
  const documentBlocks = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.documentBlocks || [] : [],
  );

  // ✅ Get persisted streaming state from store
  const hasBeenStreamed = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.hasBeenStreamed || false : false,
  );

  // ✅ Check if worknote has content in Zustand store
  const worknoteContent = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.content : null,
  );

  const hasValidWorknoteId = hasSelectedWorknote && worknoteId !== 'generating';
  const isGeneratingWorknote = worknoteId === 'generating';

  // ✅ Show skeleton only when truly loading data, not during generation or streaming
  const shouldShowLoading =
    isLoading || (worknoteLoading && hasValidWorknoteId);

  // ✅ Streaming orchestration logic - Stream ONLY ONCE per CHAT MESSAGE (not per worknote)
  useEffect(() => {
    // Skip if no chatId or worknoteId
    if (!chatId || !worknoteId) {
      return;
    }

    // ✅ Check if this specific chat message has already been streamed
    const hasStreamedThisChat = streamedChatIdsRef.current.has(chatId);

    // ✅ If worknote already has content (from API or previous session), skip streaming
    if (
      hasBeenStreamed ||
      hasStreamedThisChat ||
      (worknoteContent && worknoteContent.trim().length > 0)
    ) {
      return;
    }

    // Check if we have document blocks in the message (after bot finished typing)
    const currentContent = message || '';
    const hasDocumentBlocksInContent =
      /```document\s*([\s\S]*?)(?:```|$)/g.test(currentContent);

    // ✅ Only trigger streaming if:
    // 1. We have document blocks in the message
    // 2. Bot has finished typing
    // 3. This chat message has NEVER been streamed before
    // 4. We're not already showing streaming
    // 5. Worknote doesn't have content yet
    if (hasDocumentBlocksInContent && !isBotTyping && !isShowingStreaming) {
      // eslint-disable-next-line no-console
      console.log(
        `🎬 Starting streaming animation for chat: ${chatId}, worknote: ${worknoteId}`,
      );

      // Start streaming animation
      setStreamingContent(currentContent);
      setIsShowingStreaming(true);
      setHasStreamingCompleted(false);

      // ✅ Track this chatId as streamed (prevents re-streaming when switching worknotes)
      streamedChatIdsRef.current.add(chatId);
    }
  }, [
    chatId,
    worknoteId,
    hasBeenStreamed,
    worknoteContent,
    message,
    isBotTyping,
    isShowingStreaming,
  ]);

  // ✅ Handle streaming completion - Store in worknote using worknoteId
  const handleStreamingComplete = useCallback(
    (processedContent?: string) => {
      // eslint-disable-next-line no-console
      console.log(
        `✅ Streaming completed for chat: ${chatId}, worknote: ${worknoteId}`,
      );

      setIsShowingStreaming(false);
      setHasStreamingCompleted(true);

      // Store the processed document content in the worknote store using worknoteId
      if (worknoteId && processedContent) {
        initializeWorknote(worknoteId, processedContent, 1);
        // ✅ Mark this worknote as streamed in the store (persisted)
        markAsStreamed(worknoteId);
      }
    },
    [worknoteId, chatId, initializeWorknote, markAsStreamed],
  );

  // ✅ Click-outside handler to prevent interactions during editing mode
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isEditing) {
        const target = event.target as Element;

        // Allow clicks on WorkNote editing toolbar (undo, redo, cancel, save buttons)
        const isEditingToolbarClick = !!target.closest(
          '[data-editing-toolbar="worknote"]',
        );

        // Allow clicks inside the BlockNote editor
        const isBlockNoteEditor = !!target.closest('.bn-editor');

        // Allow clicks on the WorkNote editor container
        const isWorknoteEditorContainer = !!target.closest(
          '.worknote-editor-container',
        );

        // Allow clicks on the WorkNote sidebar content area
        const isWorknoteSidebarContent = !!target.closest(
          '.worknote-sidebar-content',
        );

        // Allow clicks on dropdown menus (save dropdown) and save buttons
        const isDropdownMenuClick =
          !!target.closest('[data-worknote-save-buttons]') ||
          !!target.closest('[data-radix-dropdown-menu-content]') ||
          !!target.closest('[data-radix-dropdown-menu-trigger]') ||
          !!target.closest('[data-radix-dropdown-menu-item]') ||
          !!target.closest('[data-radix-popper-content-wrapper]') ||
          !!target.closest('[role="menu"]') ||
          !!target.closest('[role="menuitem"]') ||
          !!target.closest('button[aria-haspopup="menu"]') ||
          !!target.closest('[data-state="open"]');

        // Allow clicks on toast notifications
        const isToastClick =
          !!target.closest('[data-sonner-toast]') ||
          !!target.closest('[data-radix-toast-viewport]');

        // Allow any of these interactions
        if (
          isEditingToolbarClick ||
          isBlockNoteEditor ||
          isWorknoteEditorContainer ||
          isWorknoteSidebarContent ||
          isDropdownMenuClick ||
          isToastClick
        ) {
          return true;
        }

        // Block all other interactions and show warning
        event.preventDefault();
        event.stopPropagation();

        return false;
      }
      return true;
    };

    if (isEditing) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }

    return undefined;
  }, [isEditing, toast]);

  // ✅ Update local state when Zustand title changes
  useEffect(() => {
    if (worknoteTitle) {
      setFileNameState(worknoteTitle);
    }
  }, [worknoteTitle]);

  // ✅ Initialize worknote from API data and mark as already streamed
  useEffect(() => {
    if (!worknoteId) return;

    if (worknoteData) {
      initializeWorknote(
        worknoteId,
        worknoteData.content,
        worknoteData.current_version,
        worknoteData.title, // ✅ Pass title to initializeWorknote
        worknoteData.edit_history || [], // Pass edit history from API
      );
      setFileNameState(worknoteData.title);

      // ✅ CRITICAL FIX: Mark worknote as already streamed when loaded from API
      // This prevents re-streaming on page refresh
      if (worknoteData.content && worknoteData.content.trim().length > 0) {
        markAsStreamed(worknoteId);
      }
    } else if (propContent) {
      initializeWorknote(worknoteId, propContent, 1, propFileName);
      // If we have propContent, also mark as streamed
      if (propContent.trim().length > 0) {
        markAsStreamed(worknoteId);
      }
    }
  }, [
    worknoteData,
    worknoteId,
    propContent,
    propFileName,
    initializeWorknote,
    markAsStreamed,
  ]);

  // ✅ Restore worknote data on mount if we have a selected ID but no data yet
  useEffect(() => {
    if (worknoteId && !worknoteData && !worknoteLoading) {
      // The useSelectedWorknote hook should automatically fetch the data
      // This effect just ensures we're ready to handle the data when it arrives
      // eslint-disable-next-line no-console
      console.log(
        `🔄 WorkNoteSidebar - Restoring worknote data for ID: ${worknoteId}`,
      );
    }
  }, [worknoteId, worknoteData, worknoteLoading]);

  // ✅ Auto-open worknote sidebar when a worknote is restored from localStorage
  useEffect(() => {
    if (worknoteId && !activeIcon.includes('worknote')) {
      // eslint-disable-next-line no-console
      console.log(
        `🔄 WorkNoteSidebar - Auto-opening sidebar for restored worknote: ${worknoteId}`,
      );
      setActiveIcon([...activeIcon, 'worknote']);
    }
  }, [worknoteId, activeIcon, setActiveIcon]);

  const handleLoadVersion = (versionContent: string) => {
    if (!worknoteId) return;
    initializeWorknote(worknoteId, versionContent);
  };

  const handleSaveFileName = async () => {
    if (!fileNameState.trim()) {
      setFileNameState('Untitled Work Note');
      setIsRenaming(false);
      return;
    }

    // Only update if we have a valid worknote ID and the title actually changed
    if (
      worknoteId &&
      worknoteId !== 'generating' &&
      fileNameState !== fileName
    ) {
      try {
        // ✅ Update Zustand store immediately for instant UI feedback
        setTitle(worknoteId, fileNameState.trim());

        // eslint-disable-next-line no-console
        console.log(
          `🔄 Updating worknote [${worknoteId}] title: "${fileNameState.trim()}"`,
        );

        await updateWorknote.mutateAsync({
          id: worknoteId,
          title: fileNameState.trim(),
        });

        // ✅ Mark title as saved in Zustand
        markTitleSaved(worknoteId, fileNameState.trim());

        // eslint-disable-next-line no-console
        console.log('✅ Worknote title updated successfully');
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('❌ Failed to update worknote title:', error);
        // ✅ Revert Zustand title on error
        setTitle(worknoteId, fileName);
        setFileNameState(fileName);
      }
    }

    setIsRenaming(false);
  };

  const handleEditStart = () => {
    setIsEditing(true);
    if (worknoteId) {
      setWorknoteEditing(worknoteId, true);
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setCloseAttempts(0); // Reset close attempts when editing is cancelled
    if (worknoteId) {
      setWorknoteEditing(worknoteId, false);
    }
  };

  const handleClose = () => {
    // Prevent closing when in editing mode, but allow force close after 2 attempts
    if (isEditing) {
      const newAttempts = closeAttempts + 1;
      setCloseAttempts(newAttempts);

      if (newAttempts >= 2) {
        // Force close after 2 attempts
        setIsEditing(false);
        if (worknoteId) {
          setWorknoteEditing(worknoteId, false);
        }
        setCloseAttempts(0);
      } else {
        toast({
          title: 'Exit Edit Mode',
          description:
            newAttempts === 1
              ? 'Save your changes or cancel to exit edit mode. Click X again to force close.'
              : 'Save your changes or cancel to exit edit mode before closing the sidebar.',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }
    }

    // Reset close attempts when not editing
    setCloseAttempts(0);

    // Deactivate worknote icon but PRESERVE worknote data (like ChatIconSection does)
    setActiveIcon(activeIcon.filter((icon) => icon !== 'worknote'));
    // ✅ REMOVED: clearWorknote(worknoteId) - this was clearing the data
    // ✅ REMOVED: selectWorknote(null) - this was clearing the selection
    // The worknote data will remain in the store for when user reopens

    // Call the onClose callback to notify Chat.tsx that user explicitly closed the sidebar
    if (onClose) onClose();
  };

  const handleCopy = () => onCopy?.();

  // ✅ Determine what to show
  const hasDocumentBlocks = documentBlocks && documentBlocks.length > 0;
  const shouldShowStreamingViewer = isShowingStreaming && streamingContent;
  const shouldShowEditor =
    !isShowingStreaming &&
    (hasStreamingCompleted || (!hasDocumentBlocks && !isGeneratingWorknote));

  // ✅ Check if we have worknote data even without a selected ID (for refresh scenarios)
  const hasWorknoteData = worknoteData && worknoteData.content;
  const shouldShowEditorWithData =
    shouldShowEditor && (worknoteId || hasWorknoteData);

  return (
    <AnimatePresence mode="popLayout">
      {activeIcon.includes('worknote') && (
        <motion.aside
          className={cn(
            'relative h-full rounded-lg bg-background-main text-text-paragraph',
            width,
            (isPortrait || !isDesktopView) && 'absolute right-0 z-10 h-full',
            isPortrait && 'w-[80%]',
            className,
          )}
          initial={{ x: '100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.5, type: 'spring', ease: 'easeOut' }}
        >
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stroke-card p-4">
              {isRenaming ? (
                <Input
                  value={fileNameState}
                  onChange={(e) => setFileNameState(e.target.value)}
                  onBlur={handleSaveFileName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveFileName();
                    if (e.key === 'Escape') {
                      setFileNameState(fileName);
                      setIsRenaming(false);
                    }
                  }}
                  autoFocus
                  style={{ width: `${Math.max(fileNameState.length, 1)}ch` }}
                  className="mb-[5px] mt-1.5 h-full w-auto min-w-[1ch] max-w-[510px] truncate border-none bg-transparent p-0 text-lg font-semibold shadow-none focus:ring-0"
                />
              ) : (
                <TooltipWrapper
                  content="Click to rename"
                  side="top"
                  tooltipContentProps={{ sideOffset: 5 }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className="cursor-pointer truncate pt-0.5 text-lg font-semibold"
                    style={{
                      maxWidth: `${Math.max(fileNameState.length, 4)}ch`,
                      minWidth: '4ch',
                    }}
                    onClick={() => setIsRenaming(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setIsRenaming(true);
                      }
                    }}
                  >
                    {fileNameState}
                  </div>
                </TooltipWrapper>
              )}

              <AnimatePresence>
                {!isRenaming && (
                  <motion.div
                    className="ml-2 flex items-center gap-[24px]"
                    initial={{ x: 0, opacity: 1 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 100, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    {worknoteId && (
                      <WorkNoteActions
                        fileName={fileNameState}
                        onCopy={handleCopy}
                        onEnhance={onEnhance}
                        onAdd={onAdd}
                        disabled={shouldShowLoading || isShowingStreaming}
                        isEditing={isEditing}
                        onEditStart={handleEditStart}
                        onCancel={handleEditCancel}
                        onEditComplete={() => {
                          setIsEditing(false);
                          setCloseAttempts(0); // Reset close attempts when editing is completed
                        }}
                        onLoadVersion={handleLoadVersion}
                        worknoteId={worknoteId}
                        // totalVersions={worknoteData?.total_versions || 1}
                      />
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClose}
                      className="flex h-8 w-8 items-center justify-center p-0 text-text-main"
                    >
                      <FiX className="h-5 w-5" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Content */}
            <div
              className="scrollbar worknote-sidebar-content h-screen flex-1 overflow-y-auto transition-colors duration-500 ease-in-out"
              style={{
                backgroundColor: isEditing
                  ? `rgba(var(--color-background-worknote-edit-mode), 1)`
                  : 'rgb(var(--color-background-translated))',
              }}
            >
              <div className="p-0">
                <div className="space-y-4">
                  <AnimatePresence mode="sync">
                    {isExpanded && (
                      <motion.div
                        key={`${worknoteId}-${isShowingStreaming ? 'streaming' : 'editor'}`}
                        className="overflow-hidden"
                        initial={false}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 1 }} // <- no fade out
                        transition={{ duration: 0 }} // <- instant
                      >
                        <div className="p-0">
                          {shouldShowStreamingViewer ? (
                            <StreamingMarkdownViewer
                              content={streamingContent}
                              onStreamingComplete={handleStreamingComplete}
                              isStreaming
                              speed={2}
                              botResponse={botResponse}
                              isBotTyping={isBotTyping}
                              chatId={chatId}
                            />
                          ) : shouldShowEditorWithData ? (
                            <WorkNoteEditor
                              worknoteId={worknoteId || 'temp_restored'}
                              editable={isEditing}
                              isGenerating={false}
                            />
                          ) : (
                            <div className="flex h-20 items-center justify-center text-placeholder-main">
                              <p className="text-sm">No content available</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default WorkNoteSidebar;
