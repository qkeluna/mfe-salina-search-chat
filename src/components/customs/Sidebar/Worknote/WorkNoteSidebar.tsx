/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import useMediaQuery from '@/hooks/useMediaQuery';
import {
  useSelectedWorknote,
  // useUpdateNewVersion, // TODO: Uncomment when version creation is re-enabled
  useUpdateWorknote,
} from '@/hooks/useWorknote';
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
  const [isSuggestionMode, setIsSuggestionMode] = useState(false); // ✅ New state for suggestion mode
  const [fileNameState, setFileNameState] = useState(propFileName);
  const [isRenaming, setIsRenaming] = useState(false);
  const [closeAttempts, setCloseAttempts] = useState(0);

  // ✅ Streaming state management - tied to LIVE GENERATION, NOT message content
  const [isShowingStreaming, setIsShowingStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [hasStreamingCompleted, setHasStreamingCompleted] = useState(false);

  // ✅ Track which worknote IDs have completed their INITIAL streaming animation
  // This ensures we only stream DURING generation, not on refresh
  // PERSIST to localStorage so it survives page refresh
  const STREAMED_WORKNOTES_KEY = 'salina_streamed_worknotes';

  const getStreamedWorknotes = (): Set<string> => {
    try {
      const stored = localStorage.getItem(STREAMED_WORKNOTES_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  };

  const markWorknoteAsStreamed = (id: string) => {
    try {
      const streamed = getStreamedWorknotes();
      streamed.add(id);
      localStorage.setItem(
        STREAMED_WORKNOTES_KEY,
        JSON.stringify([...streamed]),
      );
    } catch (error) {
      console.error('Failed to mark worknote as streamed:', error);
    }
  };

  const hasWorknoteBeenStreamed = (id: string): boolean => {
    return getStreamedWorknotes().has(id);
  };

  // ✅ Track the previous worknoteId to detect switches
  const prevWorknoteIdRef = useRef<string | null>(null);

  // ✅ Track if streaming has been initiated for current session (prevents re-trigger during streaming)
  const streamingInitiatedRef = useRef(false);

  const { toast } = useToast();

  const {
    initializeWorknote,
    setTitle,
    markTitleSaved,
    setUserSelectedVersion,
  } = useWorknoteEditStore();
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
  // const updateNewVersion = useUpdateNewVersion(); // TODO: Uncomment when version creation is re-enabled

  const worknoteId = selectedWorknoteId;

  // ✅ Get title from Zustand store
  const worknoteTitle = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.title : null,
  );

  // ✅ Use Zustand title as the source of truth
  const fileName = worknoteTitle || worknoteData?.title || fileNameState;

  // ✅ Get document blocks at component level (after worknoteId is defined)
  const documentBlocks = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.documentBlocks || [] : [],
  );

  const hasValidWorknoteId = hasSelectedWorknote && worknoteId !== 'generating';
  const isGeneratingWorknote = worknoteId === 'generating';

  // ✅ Show skeleton only when truly loading data, not during generation or streaming
  const shouldShowLoading =
    isLoading || (worknoteLoading && hasValidWorknoteId);

  // ✅ Reset streaming state when switching between worknotes
  useEffect(() => {
    // Detect worknote switch
    if (prevWorknoteIdRef.current !== worknoteId) {
      // Reset streaming state when switching to a different worknote
      setIsShowingStreaming(false);
      setStreamingContent('');
      setHasStreamingCompleted(false);
      streamingInitiatedRef.current = false; // Reset initiated flag

      // Update the previous worknote ID
      prevWorknoteIdRef.current = worknoteId;
    }
  }, [worknoteId]);

  // ✅ NEW APPROACH: Stream only during LIVE GENERATION (bot typing)
  // Do NOT stream on page refresh or when switching to existing worknotes
  useEffect(() => {
    const hasBeenStreamedBefore = worknoteId
      ? hasWorknoteBeenStreamed(worknoteId)
      : false;

    // Skip if no chatId or worknoteId
    if (!chatId || !worknoteId) {
      return;
    }

    // ✅ CRITICAL: If streaming has already been initiated, skip to prevent re-trigger
    if (streamingInitiatedRef.current && isShowingStreaming) {
      return; // Streaming already in progress
    }

    // ✅ CRITICAL: If this worknote already completed streaming, don't stream again
    // This prevents re-streaming on page refresh or sidebar reopen
    // Checked from localStorage so it persists across page refreshes
    if (hasBeenStreamedBefore) {
      return;
    }

    // ✅ KEY INSIGHT: Only stream if bot is currently typing OR just finished
    // This means we're in GENERATION mode, not REFRESH mode
    // On refresh: isBotTyping = false, so this check prevents re-streaming

    // Check if we have document blocks in the current message or botResponse
    const currentContent = (isBotTyping ? botResponse : message) || '';
    const hasDocumentBlocksInContent = /~~~document\s*([\s\S]*?)(?:~~|$)/g.test(
      currentContent,
    );

    // Skip if no document blocks in the current chat message
    if (!hasDocumentBlocksInContent) {
      return;
    }

    // ✅ ONLY stream if bot is actively typing (GENERATION mode)
    if (isBotTyping && hasDocumentBlocksInContent) {
      // Start/continue streaming animation while bot is typing
      if (!isShowingStreaming && !streamingInitiatedRef.current) {
        setStreamingContent(currentContent);
        setIsShowingStreaming(true);
        setHasStreamingCompleted(false);
        streamingInitiatedRef.current = true; // Mark as initiated
      } else if (isShowingStreaming) {
        // Update streaming content as bot types (don't re-trigger)
        setStreamingContent(currentContent);
      }
      return;
    }

    // ✅ If bot JUST finished typing and we have content, start final streaming
    // But ONLY if we haven't already completed streaming for this worknote
    if (
      !isBotTyping &&
      hasDocumentBlocksInContent &&
      !isShowingStreaming &&
      !streamingInitiatedRef.current
    ) {
      // Start streaming animation after bot finishes
      setStreamingContent(currentContent);
      setIsShowingStreaming(true);
      setHasStreamingCompleted(false);
      streamingInitiatedRef.current = true; // Mark as initiated

      // ✅ Mark this worknote as having completed streaming in localStorage
      // This prevents re-streaming on refresh
      if (worknoteId) {
        markWorknoteAsStreamed(worknoteId);
      }
    }
  }, [
    chatId,
    worknoteId,
    message,
    botResponse,
    isBotTyping,
    isShowingStreaming,
    hasWorknoteBeenStreamed,
    markWorknoteAsStreamed,
  ]);

  // ✅ Use ref to store worknoteData to prevent callback recreation
  const worknoteDataRef = useRef(worknoteData);
  useEffect(() => {
    worknoteDataRef.current = worknoteData;
  }, [worknoteData]);

  // ✅ Handle streaming completion - Store in worknote using worknoteId
  const handleStreamingComplete = useCallback(
    async (processedContent?: string) => {
      setIsShowingStreaming(false);
      setHasStreamingCompleted(true);

      // Store the processed document content in the worknote store using worknoteId
      if (worknoteId && processedContent) {
        // Initialize worknote locally with the streamed content
        initializeWorknote(worknoteId, processedContent, 1);

        // TODO: Uncomment when streaming loop is fully resolved
        // Check if this worknote already exists (has been saved before)
        // ✅ Use ref to access latest worknoteData without re-creating callback
        // const currentWorknoteData = worknoteDataRef.current;
        // const isExistingWorknote =
        //   currentWorknoteData &&
        //   currentWorknoteData.content &&
        //   currentWorknoteData.content.trim().length > 0;

        // if (isExistingWorknote) {
        //   // ✅ CRITICAL FIX: For existing worknotes edited via chat, create NEW VERSION
        //   try {
        //     // Get current version number from API data
        //     const currentVersion = currentWorknoteData.current_version || 1;
        //     const newVersionNumber = currentVersion + 1;

        //     // Save as new version via API using dedicated hook
        //     await updateNewVersion.mutateAsync({
        //       id: worknoteId,
        //       content: processedContent,
        //     });

        //     // Initialize worknote with new version number
        //     initializeWorknote(worknoteId, processedContent, newVersionNumber);

        //     toast({
        //       variant: 'success',
        //       title: 'Worknote Updated',
        //       description: `Saved as Version ${newVersionNumber}`,
        //     });
        //   } catch (error) {
        //     console.error('Failed to save worknote as new version:', error);
        //     toast({
        //       variant: 'destructive',
        //       title: 'Save Failed',
        //       description: 'Could not save worknote changes. Please try again.',
        //     });
        //   }
        // }
      }
    },
    [worknoteId, chatId, initializeWorknote],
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

        // Allow clicks on suggestion popover (for smart suggestions)
        const isSuggestionPopoverClick = !!target.closest(
          '.suggestion-popover',
        );

        // Allow any of these interactions
        if (
          isEditingToolbarClick ||
          isBlockNoteEditor ||
          isWorknoteEditorContainer ||
          isWorknoteSidebarContent ||
          isDropdownMenuClick ||
          isToastClick ||
          isSuggestionPopoverClick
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

  // ✅ Initialize worknote from API data
  useEffect(() => {
    if (!worknoteId) return;

    if (worknoteData) {
      // ✅ FIX: Check if user has manually selected a version
      const currentState =
        useWorknoteEditStore.getState().worknotes[worknoteId];
      const userSelectedVersion = currentState?.userSelectedVersion || false;

      // ✅ Use user's selected version if they manually selected one, otherwise use version with latest edit history
      let versionToUse = worknoteData.current_version; // Default to API version

      if (userSelectedVersion) {
        // User manually selected a version, preserve it
        versionToUse =
          currentState?.currentVersionNumber || worknoteData.current_version;
      } else {
        // Auto-select version with latest edit history
        const editHistory = worknoteData.edit_history || [];
        if (editHistory.length > 0) {
          // Sort by timestamp descending to get the latest edit
          const sortedEdits = [...editHistory].sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          );
          const latestEditVersion = sortedEdits[0]?.version_number;
          if (latestEditVersion) {
            versionToUse = latestEditVersion;
          }
        }
      }

      initializeWorknote(
        worknoteId,
        worknoteData.content,
        versionToUse, // ✅ Use preserved version instead of always using API version
        worknoteData.title, // ✅ Pass title to initializeWorknote
        worknoteData.edit_history || [], // Pass edit history from API
      );
      setFileNameState(worknoteData.title);
    } else if (propContent) {
      initializeWorknote(worknoteId, propContent, 1, propFileName);
    }
  }, [worknoteData, worknoteId, propContent, propFileName, initializeWorknote]);

  // ✅ Auto-open worknote sidebar when a worknote is restored from localStorage
  useEffect(() => {
    if (worknoteId && !activeIcon.includes('worknote')) {
      setActiveIcon([...activeIcon, 'worknote']);
    }
  }, [worknoteId, activeIcon, setActiveIcon]);

  const handleLoadVersion = (versionContent: string, versionNumber: number) => {
    if (!worknoteId) return;

    // ✅ FIX: Preserve userSelectedVersion when loading version content
    const currentState = useWorknoteEditStore.getState().worknotes[worknoteId];
    const preservedUserSelectedVersion =
      currentState?.userSelectedVersion || false;

    // ✅ Initialize worknote with the provided content
    // This will update the store and trigger the editor to reload
    initializeWorknote(
      worknoteId,
      versionContent,
      versionNumber,
      currentState?.title,
    );

    // ✅ Restore userSelectedVersion after initializeWorknote
    if (preservedUserSelectedVersion) {
      setUserSelectedVersion(worknoteId, true);
    }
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

        await updateWorknote.mutateAsync({
          id: worknoteId,
          title: fileNameState.trim(),
        });

        // ✅ Mark title as saved in Zustand
        markTitleSaved(worknoteId, fileNameState.trim());
      } catch (error) {
        console.error('Failed to update worknote title:', error);
        setTitle(worknoteId, fileName);
        setFileNameState(fileName);
      }
    }

    setIsRenaming(false);
  };

  const handleEditStart = () => {
    setIsEditing(true);
    setIsSuggestionMode(false); // Clear suggestion mode when entering full edit mode
    if (worknoteId) {
      setWorknoteEditing(worknoteId, true);
    }
  };

  const handleSuggestionModeStart = () => {
    // ✅ Suggestion mode: Show save/cancel buttons but keep BlockNote read-only
    setIsSuggestionMode(true);
    setIsEditing(false); // Not in full edit mode
    if (worknoteId) {
      setWorknoteEditing(worknoteId, true); // For global state tracking
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setIsSuggestionMode(false); // ✅ Also clear suggestion mode
    setCloseAttempts(0); // Reset close attempts when editing is cancelled
    if (worknoteId) {
      setWorknoteEditing(worknoteId, false);
    }
  };

  const handleClose = () => {
    // Prevent closing when in editing mode or suggestion mode, but allow force close after 2 attempts
    if (isEditing || isSuggestionMode) {
      const newAttempts = closeAttempts + 1;
      setCloseAttempts(newAttempts);

      if (newAttempts >= 2) {
        // Force close after 2 attempts
        setIsEditing(false);
        setIsSuggestionMode(false); // ✅ Also clear suggestion mode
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
    (hasStreamingCompleted ||
      hasDocumentBlocks || // ✅ Show editor when we have existing content
      (!hasDocumentBlocks && !isGeneratingWorknote));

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
            <div className="flex items-center justify-between p-4">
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
                  className="mb-[5px] mt-1.5 h-full w-auto min-w-[1ch] max-w-[510px] truncate border-none bg-transparent p-0 text-lg font-semibold shadow-none focus:bg-transparent focus:ring-0 focus-visible:ring-0"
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
                        isEditing={isEditing || isSuggestionMode} // ✅ Show edit toolbar for both modes
                        isSuggestionMode={isSuggestionMode} // ✅ Pass suggestion mode state
                        onEditStart={handleEditStart}
                        onSuggestionModeStart={handleSuggestionModeStart} // ✅ Pass suggestion mode handler
                        onCancel={handleEditCancel}
                        onEditComplete={() => {
                          setIsEditing(false);
                          setIsSuggestionMode(false); // ✅ Clear suggestion mode on save
                          setCloseAttempts(0); // Reset close attempts when editing is completed
                        }}
                        onLoadVersion={handleLoadVersion}
                        worknoteId={worknoteId}
                        isGenerating={
                          isGeneratingWorknote || isShowingStreaming
                        }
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
              className="scrollbar worknote-sidebar-content h-screen flex-1 overflow-y-auto rounded-b-lg transition-colors duration-500 ease-in-out"
              style={{
                backgroundColor:
                  isEditing || isSuggestionMode // ✅ Also apply edit mode bg for suggestions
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
                              editable={isEditing} // ✅ Only editable in full edit mode, not suggestion mode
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
