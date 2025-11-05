/* eslint-disable no-cond-assign */
/* eslint-disable no-continue */
/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
/* eslint-disable no-empty */
/* eslint-disable no-inner-declarations */
import { useApplySmartSuggestions } from '@/hooks/useApplySmartSuggestions';
import { useWorknote } from '@/hooks/useWorknote';
import '@/styles/BlockNoteEditorStyles.css';

import { toast } from '@/components/ui/use-toast';
import { useTextSelection } from '@/hooks/useTextSelection';
import {
  blocksToMarkdownWithEmptyBlocks,
  markdownToBlocksWithEmptyBlocks,
} from '@/lib/helpers/blockNoteEmptyBlocks';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import { filterSuggestionItems } from '@blocknote/core';
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import {
  getDefaultReactSlashMenuItems,
  SuggestionMenuController,
  useCreateBlockNote,
} from '@blocknote/react';
import { debounce } from 'lodash';
import { History } from 'lucide-react';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import ExplainPopover from '../../TextSelection/ExplainPopover';
import SmartSuggestionLoader from './SmartSuggestionLoader';
import WorknoteDiffViewer from './WorknoteDiffViewer';

// Worknote-specific wrapper for ExplainPopover that handles scroll coordinate updates
interface WorknoteExplainPopoverProps {
  selection: {
    selectedText: string;
    range: Range | null;
    rect: DOMRect | null;
    containerElement: Element | null;
  };
  containerRef: React.RefObject<HTMLElement>;
  onExplain: (text: string) => void;
  onAskSalina: (text: string) => void;
  isDisabled?: boolean;
}

const WorknoteExplainPopover = ({
  selection,
  containerRef,
  onExplain,
  onAskSalina,
  isDisabled = false,
}: WorknoteExplainPopoverProps) => {
  const [liveRect, setLiveRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!selection.range || !selection.selectedText) {
      setLiveRect(null);
      return undefined;
    }

    const updatePosition = () => {
      try {
        // Get live coordinates from the current range
        const currentRect = selection.range!.getBoundingClientRect();
        setLiveRect(currentRect);
      } catch (error) {
        console.warn('Error updating Worknote popover position:', error);
        setLiveRect(null);
      }
    };

    // Update position immediately
    updatePosition();

    // Update position on container scroll and window resize
    const handleUpdate = () => updatePosition();

    // Listen to container scroll if available
    if (containerRef.current) {
      containerRef.current.addEventListener('scroll', handleUpdate);
    }

    // Listen to window scroll and resize as fallback
    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);

    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('scroll', handleUpdate);
      }
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [selection.range, selection.selectedText, containerRef]);

  if (!liveRect || !selection.selectedText) {
    return null;
  }

  return (
    <ExplainPopover
      selectedText={selection.selectedText}
      rect={liveRect}
      onExplain={onExplain}
      onAskSalina={onAskSalina}
      isDisabled={isDisabled}
    />
  );
};

interface WorkNoteEditorProps {
  worknoteId: string;
  editable: boolean;
  isGenerating?: boolean;
}

export interface WorkNoteEditorRef {
  getHTML: () => Promise<string>;
  getMarkdown: () => Promise<string>;
}

const WorkNoteEditor = forwardRef<WorkNoteEditorRef, WorkNoteEditorProps>(
  ({ worknoteId, editable, isGenerating = false }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const blockNoteContainerRef = useRef<HTMLDivElement>(null);
    const [padding, setPadding] = useState(200);
    const [isInitialLoading, setIsInitialLoading] = useState(true);

    const isUpdatingFromEditor = useRef(false);
    const lastLoadedContent = useRef<string>('');
    const lastLoadedVersionNumber = useRef<number>(1);
    const hasInitialized = useRef(false);

    const worknoteState = useWorknoteEditStore(
      (state) => state.worknotes[worknoteId],
    );
    const setContent = useWorknoteEditStore((state) => state.setContent);
    const {
      smartSuggestions,
      isShowingSuggestions,
      isLoadingSmartSuggestions,
      acceptSuggestion,
      rejectSuggestion,
    } = useWorknoteEditStore((state) => ({
      smartSuggestions: state.worknotes[worknoteId]?.smartSuggestions || [],
      isShowingSuggestions:
        state.worknotes[worknoteId]?.isShowingSuggestions || false,
      isLoadingSmartSuggestions:
        state.worknotes[worknoteId]?.isLoadingSmartSuggestions || false,
      acceptSuggestion: state.acceptSuggestion,
      rejectSuggestion: state.rejectSuggestion,
    }));

    // 🚀 NEW: Fetch worknote data to check for document blocks
    const { data: worknoteData } = useWorknote(worknoteId, !!worknoteId);

    // 🚀 Hooks for explain functionality
    const { setQuery } = useChatroomStore();
    const location = useLocation();

    // Import chat store for Ask Salina functionality
    const { setSelectedText } = useChatStore(['setSelectedText']);

    // 🚀 Get loading states to disable ExplainPopover when bot is active
    const { isBotTyping: chatIsBotTyping } = useChatStore(['isBotTyping']);
    const worknoteIsBotTyping = worknoteState?.isBotTyping || false;

    // 🚀 Determine if ExplainPopover should be disabled
    // Disable when: bot is typing, generating content, or in initial loading
    const isExplainPopoverDisabled =
      chatIsBotTyping ||
      worknoteIsBotTyping ||
      isGenerating ||
      isInitialLoading;

    const editor = useCreateBlockNote();

    // 🚀 Custom slash menu items - filter out Image, Video, Audio, and File
    const getCustomSlashMenuItems = useCallback(() => {
      const defaultItems = getDefaultReactSlashMenuItems(editor);
      // Remove Image, Video, Audio, and File options by their key
      // Note: DefaultReactSuggestionItem omits 'key' in the type, but it's present at runtime
      return defaultItems.filter((item) => {
        const itemKey = (item as any).key;
        return (
          itemKey !== 'image' &&
          itemKey !== 'video' &&
          itemKey !== 'audio' &&
          itemKey !== 'file'
        );
      });
    }, [editor]);

    // 🚀 Text selection functionality - only active when not in edit mode
    const { selection, clearSelection, isSelecting } = useTextSelection(
      !editable ? blockNoteContainerRef : undefined,
    );

    // 🚀 Handle text selection explain functionality
    const handleExplainSelection = useCallback(
      (selectedText: string) => {
        // Validate we have content
        if (!selectedText || selectedText.trim().length === 0) {
          toast({
            variant: 'destructive',
            title: 'No Text Selected',
            description: 'Please select some text to explain.',
            duration: 3000,
          });
          return;
        }

        // Clean the selected text by removing excessive whitespace and line breaks
        const cleanedText = selectedText
          .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
          .trim(); // Remove leading/trailing whitespace

        // Create explanation query with blockquote formatting (vertical line)
        const explainQuery = `Please explain this text:\n\n> ${cleanedText}`;

        // Set the query in the chatroom store
        setQuery(explainQuery);

        // Instead of navigating, trigger auto-send by updating URL params without navigation
        const searchParams = new URLSearchParams(location.search);

        // Try multiple parameter names to match Chat component logic
        const fileId = searchParams.get('fileId') || searchParams.get('fileID');
        const rid = searchParams.get('rid') || searchParams.get('roomId');

        // For worknotes, we may not need fileId - just check if we have a chat room
        if (rid) {
          // Add autoSend parameter to current URL without navigation
          const currentUrl = new URL(window.location.href);
          currentUrl.searchParams.set('autoSend', 'true');

          // Update URL without triggering navigation/reload
          window.history.replaceState({}, '', currentUrl.toString());

          // Manually trigger a custom event to notify the Chat component
          const autoSendEvent = new CustomEvent('triggerAutoSend', {
            detail: {
              query: explainQuery,
              fileId: fileId || null, // Include fileId if available, but don't require it
              rid,
              keepSidebarOpen: true,
            },
          });
          window.dispatchEvent(autoSendEvent);
        } else {
          // Fallback: Even without URL params, the query is already set in the store
          // The user can manually click send if auto-send doesn't work
        }

        // Clear the selection after sending
        clearSelection();
      },
      [setQuery, location.search, clearSelection],
    );

    // 🚀 Handle Ask Salina functionality
    const handleAskSalinaSelection = useCallback(
      (selectedText: string) => {
        // Validate we have content
        if (!selectedText || selectedText.trim().length === 0) {
          toast({
            variant: 'destructive',
            title: 'No Text Selected',
            description: 'Please select some text to ask Salina about.',
            duration: 3000,
          });
          return;
        }

        // Clean the selected text by removing excessive whitespace and line breaks
        const cleanedText = selectedText
          .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
          .trim(); // Remove leading/trailing whitespace

        // Set the selected text in the chat store for NewChatBar to display
        setSelectedText(cleanedText);

        // Clear the selection after setting the text
        clearSelection();
      },
      [setSelectedText, clearSelection],
    );

    // 🚀 Custom Markdown Conversion with Empty Block Preservation
    const blocksToMarkdownWithEmptyBlocksCallback = useCallback(
      async (blocks: any[]): Promise<string> => {
        return blocksToMarkdownWithEmptyBlocks(editor, blocks);
      },
      [editor],
    );

    // 🚀 Enhanced Markdown Parsing with Empty Block Restoration
    const markdownToBlocksWithEmptyBlocksCallback = useCallback(
      async (markdown: string): Promise<any[]> => {
        return markdownToBlocksWithEmptyBlocks(editor, markdown);
      },
      [editor],
    );

    // 🚀 Document block processing functions
    const processDocumentBlocks = useCallback((content: string): string => {
      const documentBlockRegex = /~~~document\s*([\s\S]*?)(?:~~|$)/g;
      let processedContent = content;

      let match;
      // eslint-disable-next-line no-cond-assign
      while ((match = documentBlockRegex.exec(content)) !== null) {
        const documentContent = match[1];
        // Remove document metadata from the content and convert escape sequences
        // ✅ Preserve all whitespace and newlines - don't trim or limit consecutive newlines
        const cleanDocumentContent = documentContent.replace(
          /^\{[^}]+\}\s*\n?/,
          '',
        );
        // ✅ Convert literal \n to actual newlines
        // Replace document block with processed markdown content (without metadata)
        processedContent = processedContent.replace(
          match[0],
          cleanDocumentContent,
        );
      }

      processedContent = processedContent
        .replace(/\\n/g, '\n') // Convert literal \n to actual newlines everywhere
        .replace(/~/g, ''); // Clean up any remaining tildes that aren't part of document blocks
      // ✅ Removed .trim() and .replace(/\n{3,}/g, '\n\n') to preserve all whitespace and newlines

      // Preserve empty lines by ensuring they're represented (empty blocks are preserved in markdown naturally)
      // The markdown parser will handle empty lines, so we don't need to add markers here
      // The markers will be added during conversion from blocks to markdown

      return processedContent;
    }, []);

    const storeContent = worknoteState?.content || '';
    const currentVersionNumber = worknoteState?.currentVersionNumber || 1;
    const isPreviewMode = worknoteState?.isPreviewMode || false;
    const previewContent = worknoteState?.previewContent || '';
    const clearPreviewMode = useWorknoteEditStore(
      (state) => state.clearPreviewMode,
    );
    // ✅ Get diff highlighting state
    const isShowingDiff = worknoteState?.isShowingDiff || false;
    const diffOldContent = worknoteState?.diffOldContent || '';
    const diffNewContent = worknoteState?.diffNewContent || '';

    // Process content - NO modification before BlockNote parsing
    // ✅ Preserve all newlines and whitespace - don't clean up empty lines
    const displayContent = React.useMemo(() => {
      let content = '';

      // Priority 0: Preview content (when viewing edit history)
      if (isPreviewMode && previewContent) {
        // Only process document blocks, preserve all newlines
        content = processDocumentBlocks(previewContent);
      }
      // Priority 1: Store content (from API - already has empty lines preserved)
      else if (storeContent) {
        // Only process document blocks, preserve all newlines
        content = processDocumentBlocks(storeContent);
      } else if (worknoteData?.data?.content) {
        // Priority 2: Worknote data with document blocks (from API)
        // Only process document blocks, preserve all newlines
        content = processDocumentBlocks(worknoteData.data.content);
      }

      // Return content with all newlines preserved - BlockNote will read it as-is
      return content;
    }, [
      isPreviewMode,
      previewContent,
      storeContent,
      worknoteData?.data?.content,
      processDocumentBlocks,
    ]);

    // 🚀 Load content into editor
    const loadContentIntoEditor = useCallback(
      async (content: string, shouldPositionCursor: boolean = false) => {
        try {
          // Use custom parser that preserves empty blocks
          const blocks = await markdownToBlocksWithEmptyBlocksCallback(content);
          editor.replaceBlocks(editor.document, blocks);

          // Update refs to track the loaded content
          lastLoadedContent.current = content;
          lastLoadedVersionNumber.current = currentVersionNumber;
          hasInitialized.current = true;
          setIsInitialLoading(false);

          // Only position cursor on initial load or version switch, not during normal editing
          if (shouldPositionCursor) {
            setTimeout(() => {
              const lastBlock = editor.document.at(-1);
              if (lastBlock) {
                try {
                  editor.setTextCursorPosition(lastBlock, 'end');
                } catch {
                  // Ignore cursor positioning errors
                }
              }
            }, 50);
          }
        } catch (error) {
          // Fallback to regular parsing
          try {
            const blocks = await editor.tryParseMarkdownToBlocks(content);
            editor.replaceBlocks(editor.document, blocks);
            lastLoadedContent.current = content;
            lastLoadedVersionNumber.current = currentVersionNumber;
            hasInitialized.current = true;
            setIsInitialLoading(false);
          } catch {
            editor.replaceBlocks(editor.document, []);
            lastLoadedContent.current = '';
            lastLoadedVersionNumber.current = currentVersionNumber;
            hasInitialized.current = true;
            setIsInitialLoading(false);
          }
        }
      },
      [editor, currentVersionNumber, markdownToBlocksWithEmptyBlocksCallback],
    );

    const debouncedSetContent = useCallback(
      debounce((id: string, content: string) => {
        isUpdatingFromEditor.current = true;
        setContent(id, content);
        setTimeout(() => {
          isUpdatingFromEditor.current = false;
        }, 50);
      }, 800),
      [setContent],
    );

    // 🚀 Apply smart suggestions using custom hook
    useApplySmartSuggestions({
      containerRef,
      editor,
      smartSuggestions,
      isShowingSuggestions,
      worknoteId,
      currentContent: storeContent,
      onAcceptSuggestion: (suggestionId) =>
        acceptSuggestion(worknoteId, suggestionId),
      onRejectSuggestion: (suggestionId) =>
        rejectSuggestion(worknoteId, suggestionId),
    });

    useImperativeHandle(ref, () => ({
      getHTML: async () => editor.blocksToFullHTML(editor.document),
      getMarkdown: async () => editor.blocksToMarkdownLossy(editor.document),
    }));

    useEffect(() => {
      let isMounted = true;

      // Check if this is a version switch (different version number)
      const isVersionSwitch =
        lastLoadedVersionNumber.current !== currentVersionNumber;
      // Check if content has changed (use displayContent for document processing)
      const isContentChange = lastLoadedContent.current !== displayContent;
      // Check if this is initial load
      const isInitialLoad = !hasInitialized.current;

      // Only reload if:
      // 1. Initial load, OR
      // 2. Version switched (user selected different version), OR
      // 3. Content changed AND we're not currently updating from editor
      const shouldReload =
        isInitialLoad ||
        isVersionSwitch ||
        (isContentChange && !isUpdatingFromEditor.current);

      if (!shouldReload) {
        return;
      }

      // For version switches or refreshes, show skeleton
      if (isVersionSwitch && displayContent) {
        hasInitialized.current = false;
        setIsInitialLoading(true);
      }

      async function handleContentLoad() {
        if (!displayContent && !isGenerating) {
          setIsInitialLoading(false);
          hasInitialized.current = true;
          lastLoadedContent.current = '';
          lastLoadedVersionNumber.current = currentVersionNumber;
          return;
        }

        if (!isMounted) return;

        // Direct load content into editor
        // Only position cursor for initial load or version switch, not during normal editing
        if (displayContent) {
          await loadContentIntoEditor(
            displayContent,
            isInitialLoad || isVersionSwitch,
          );
        }
      }

      handleContentLoad();

      // Cleanup function
      // eslint-disable-next-line consistent-return
      return () => {
        isMounted = false;
      };
    }, [
      worknoteId,
      displayContent,
      currentVersionNumber,
      isGenerating,
      loadContentIntoEditor,
    ]);

    const handleChange = useCallback(async () => {
      if (!editable || !hasInitialized.current) return;
      try {
        // Use custom markdown conversion that preserves empty blocks
        const markdown = await blocksToMarkdownWithEmptyBlocksCallback(
          editor.document,
        );
        // ✅ Update refs to reflect the current editor content
        lastLoadedContent.current = markdown;
        debouncedSetContent(worknoteId, markdown);
      } catch (error) {
        // Fallback to regular conversion
        try {
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          lastLoadedContent.current = markdown;
          debouncedSetContent(worknoteId, markdown);
        } catch {
          // Error converting editor content to markdown
        }
      }
    }, [
      editable,
      editor,
      worknoteId,
      debouncedSetContent,
      blocksToMarkdownWithEmptyBlocksCallback,
    ]);

    useEffect(() => {
      return () => debouncedSetContent.cancel();
    }, [debouncedSetContent]);

    // ✅ Reset state when worknoteId changes
    useEffect(() => {
      hasInitialized.current = false;
      lastLoadedContent.current = '';
      lastLoadedVersionNumber.current = 1;
      setIsInitialLoading(true);
    }, [worknoteId]);

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        // General cleanup if needed
      };
    }, []);

    // Responsive padding with zoom detection (handles Ctrl+/Ctrl-)
    useEffect(() => {
      if (!containerRef.current) return;
      const MIN_PADDING = 16;
      const MAX_PADDING = 200;
      const MIN_WIDTH = 320;
      const MAX_WIDTH = 1600;

      const updatePadding = () => {
        if (!containerRef.current) return;
        const width = containerRef.current.clientWidth;
        let calculatedPadding =
          ((width - MIN_WIDTH) / (MAX_WIDTH - MIN_WIDTH)) *
            (MAX_PADDING - MIN_PADDING) +
          MIN_PADDING;
        calculatedPadding = Math.max(
          MIN_PADDING,
          Math.min(MAX_PADDING, calculatedPadding),
        );
        setPadding(calculatedPadding);
      };

      // Initial update
      updatePadding();

      // ResizeObserver for container size changes
      const observer = new ResizeObserver(updatePadding);
      observer.observe(containerRef.current);

      // Listen to window resize for zoom detection (Ctrl+/Ctrl-)
      window.addEventListener('resize', updatePadding);

      // Listen to visualViewport resize for better zoom detection
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', updatePadding);
      }

      // eslint-disable-next-line consistent-return
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', updatePadding);
        if (window.visualViewport) {
          window.visualViewport.removeEventListener('resize', updatePadding);
        }
      };
    }, []);

    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    useEffect(() => {
      const root = document.documentElement;
      const updateTheme = () => {
        setTheme(root.classList.contains('dark') ? 'dark' : 'light');
      };
      updateTheme();
      const observer = new MutationObserver(updateTheme);
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      return () => observer.disconnect();
    }, []);

    // Show loading skeleton only for refresh/version switches
    if (isInitialLoading) {
      return (
        <div
          key={worknoteId}
          ref={containerRef}
          className="relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
        >
          <div
            className="relative w-full"
            style={{ paddingLeft: padding, paddingRight: padding }}
          >
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-3/4 rounded bg-gray-300" />
              <div className="h-4 w-1/2 rounded bg-gray-300" />
              <div className="h-4 w-5/6 rounded bg-gray-300" />
              <div className="h-4 w-2/3 rounded bg-gray-300" />
            </div>
          </div>
        </div>
      );
    }

    // Determine what to show
    const shouldShowBlockNote = hasInitialized.current;
    const shouldShowLoader =
      isLoadingSmartSuggestions ||
      (isShowingSuggestions && !shouldShowBlockNote);

    return (
      <>
        {/* Show loader when loading smart suggestions */}
        {shouldShowLoader ? (
          <div className="relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] pt-64 transition-colors duration-500 ease-in-out">
            <SmartSuggestionLoader
              isLoading={isLoadingSmartSuggestions}
              isShowingSuggestions={isShowingSuggestions}
              padding={padding}
            />
          </div>
        ) : (
          <div
            key={worknoteId} // ✅ force remount on worknoteId change
            ref={containerRef}
            className="worknote-editor-container relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
          >
            {/* Preview Mode Banner */}
            {isPreviewMode && (
              <div className="absolute left-0 right-0 top-0 z-10 border-b border-gray-500 bg-transparent px-4 py-3">
                <div className="flex max-w-[800px] items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-placeholder-dark dark:text-blue-200">
                    <History className="h-4 w-4" />
                    <span>
                      {isShowingDiff
                        ? 'Comparing Changes'
                        : 'Viewing Edit History'}
                    </span>
                  </div>
                  <button
                    onClick={() => clearPreviewMode(worknoteId)}
                    className="rounded-md px-3 py-1 text-xs font-medium text-placeholder-dark transition-colors hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-800/50"
                    type="button"
                  >
                    {isShowingDiff ? 'Exit Comparison' : 'Exit Preview'}
                  </button>
                </div>
              </div>
            )}

            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-in-out"
              style={{
                backgroundColor: (() => {
                  if (isPreviewMode) return 'rgba(219, 234, 254, 0)';
                  if (editable)
                    return `rgba(var(--color-background-worknote-edit-mode), 1)`;
                  return 'transparent';
                })(),
                opacity: isPreviewMode || editable ? 1 : 0,
              }}
            />

            <div
              className="relative w-full"
              style={{ paddingLeft: padding, paddingRight: padding }}
              ref={blockNoteContainerRef}
              data-selection-container
            >
              {/* ✅ CONDITIONAL RENDERING: Show either DiffViewer or BlockNote */}
              {isShowingDiff
                ? // Show WorknoteDiffViewer when comparing versions
                  shouldShowBlockNote && (
                    <WorknoteDiffViewer
                      oldContent={diffOldContent}
                      newContent={diffNewContent}
                    />
                  )
                : // Show BlockNote editor when not in diff mode
                  shouldShowBlockNote && (
                    <BlockNoteView
                      editor={editor}
                      onChange={handleChange}
                      theme={theme}
                      editable={editable && !isShowingSuggestions}
                      className="h-full w-full !bg-transparent"
                      slashMenu={false}
                    >
                      <SuggestionMenuController
                        triggerCharacter="/"
                        getItems={async (query) =>
                          filterSuggestionItems(
                            getCustomSlashMenuItems(),
                            query,
                          )
                        }
                      />
                    </BlockNoteView>
                  )}
            </div>
          </div>
        )}

        {/* Text Selection Explain Popover - Only show when NOT in diff mode */}
        {!shouldShowLoader &&
          !editable &&
          !isShowingDiff &&
          selection &&
          !isSelecting && (
            <WorknoteExplainPopover
              selection={selection}
              containerRef={containerRef}
              onExplain={handleExplainSelection}
              onAskSalina={handleAskSalinaSelection}
              isDisabled={isExplainPopoverDisabled}
            />
          )}
      </>
    );
  },
);

export default WorkNoteEditor;
