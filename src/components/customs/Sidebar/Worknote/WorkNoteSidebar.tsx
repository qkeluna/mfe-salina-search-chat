/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useSelectedWorknote } from '@/hooks/useWorknote';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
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

  // ✅ Streaming state management
  const [isShowingStreaming, setIsShowingStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [hasStreamingCompleted, setHasStreamingCompleted] = useState(false);

  const { initializeWorknote, clearWorknote } = useWorknoteEditStore();
  const { selectWorknote } = useWorknoteUI();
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

  const fileName = worknoteData?.title || fileNameState;
  const worknoteId = selectedWorknoteId;

  // ✅ Get document blocks and bot typing state at component level (after worknoteId is defined)
  const documentBlocks = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.documentBlocks || [] : [],
  );

  const hasValidWorknoteId = hasSelectedWorknote && worknoteId !== 'generating';
  const isGeneratingWorknote = worknoteId === 'generating';

  // ✅ Show skeleton only when truly loading data, not during generation or streaming
  const shouldShowLoading =
    isLoading || (worknoteLoading && hasValidWorknoteId);

  // ✅ Streaming orchestration logic - BASED ON CHAT_ID for StreamingMarkdownViewer
  useEffect(() => {
    // Check if we have document blocks in the current botResponse or message
    const currentContent =
      isBotTyping && botResponse ? botResponse : message || '';
    const hasDocumentBlocksInContent =
      /```document\s*([\s\S]*?)(?:```|$)/g.test(currentContent);

    // Only trigger streaming for NEW bot responses during typing
    if (hasDocumentBlocksInContent && chatId && isBotTyping) {
      // We have NEW document content during streaming
      if (!isShowingStreaming && !hasStreamingCompleted) {
        // Start streaming when we have NEW content and haven't streamed yet

        setStreamingContent(currentContent);
        setIsShowingStreaming(true);
        setHasStreamingCompleted(false);
      } else if (isShowingStreaming && currentContent !== streamingContent) {
        // Update streaming content if it changed during streaming

        setStreamingContent(currentContent);
      }
    } else if (!hasDocumentBlocksInContent && isShowingStreaming) {
      // No document blocks anymore, stop streaming

      setIsShowingStreaming(false);
      setHasStreamingCompleted(false);
      setStreamingContent('');
    }
  }, [
    botResponse,
    message,
    isBotTyping,
    isShowingStreaming,
    hasStreamingCompleted,
    streamingContent,
    chatId, // Use chatId for streaming logic
    worknoteId,
    isGeneratingWorknote,
  ]);

  // ✅ Handle streaming completion - Store in worknote using worknoteId
  const handleStreamingComplete = useCallback(
    (processedContent?: string) => {
      setIsShowingStreaming(false);
      setHasStreamingCompleted(true);

      // Store the processed document content in the worknote store using worknoteId
      if (worknoteId && processedContent) {
        initializeWorknote(worknoteId, processedContent, 1);
      }
    },
    [worknoteId, initializeWorknote],
  );

  // ✅ Reset streaming state when chatId changes (for StreamingMarkdownViewer)
  useEffect(() => {
    setIsShowingStreaming(false);
    setHasStreamingCompleted(false);
    setStreamingContent('');
  }, [chatId]);

  useEffect(() => {
    if (!worknoteId) return;

    if (worknoteData) {
      initializeWorknote(
        worknoteId,
        worknoteData.content,
        worknoteData.current_version,
      );
      setFileNameState(worknoteData.title);
    } else if (propContent) {
      initializeWorknote(worknoteId, propContent, 1);
    }
  }, [worknoteData, worknoteId, propContent, initializeWorknote]);

  const handleLoadVersion = (versionContent: string) => {
    if (!worknoteId) return;
    initializeWorknote(worknoteId, versionContent);
  };

  const handleSaveFileName = () => {
    if (!fileNameState.trim()) setFileNameState('Untitled Work Note');
    setIsRenaming(false);
    // TODO: Implement API call to update worknote title
  };

  const handleEditStart = () => setIsEditing(true);
  const handleEditCancel = () => setIsEditing(false);

  const handleClose = () => {
    setActiveIcon(activeIcon.filter((icon) => icon !== 'worknote'));
    if (worknoteId) clearWorknote(worknoteId);
    selectWorknote(null);
    if (onClose) onClose();
  };

  const handleCopy = () => onCopy?.();

  // ✅ Determine what to show - FIXED
  const hasDocumentBlocks = documentBlocks && documentBlocks.length > 0;
  const shouldShowStreamingViewer = isShowingStreaming && streamingContent;
  const shouldShowEditor =
    !isShowingStreaming &&
    (hasStreamingCompleted || (!hasDocumentBlocks && !isGeneratingWorknote));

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
                  className="truncate text-lg font-semibold"
                />
              ) : (
                <TooltipWrapper
                  content="Double-click to rename"
                  side="top"
                  tooltipContentProps={{ sideOffset: 5 }}
                >
                  <h2
                    className="cursor-pointer truncate text-lg font-semibold"
                    onDoubleClick={() => setIsRenaming(true)}
                  >
                    {fileNameState}
                  </h2>
                </TooltipWrapper>
              )}

              <div className="ml-2 flex items-center gap-[24px]">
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
                    onEditComplete={() => setIsEditing(false)}
                    onLoadVersion={handleLoadVersion}
                    worknoteId={worknoteId}
                    totalVersions={worknoteData?.total_versions || 1}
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
              </div>
            </div>

            {/* Content */}
            <div className="scrollbar h-screen flex-1 overflow-y-auto bg-background-translated">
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
                              speed={5}
                              botResponse={botResponse}
                              isBotTyping={isBotTyping}
                              chatId={chatId}
                            />
                          ) : shouldShowEditor && worknoteId ? (
                            <WorkNoteEditor
                              worknoteId={worknoteId}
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
