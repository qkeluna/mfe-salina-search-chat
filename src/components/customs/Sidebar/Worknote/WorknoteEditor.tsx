/* eslint-disable no-empty */
/* eslint-disable no-inner-declarations */
import { useWorknote } from '@/hooks/useWorknote';
import '@/styles/BlockNoteEditorStyles.css';

import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import { debounce } from 'lodash';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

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

    // 🚀 NEW: Fetch worknote data to check for document blocks
    const { data: worknoteData } = useWorknote(worknoteId, !!worknoteId);

    const editor = useCreateBlockNote();

    // 🚀 Document block processing functions
    const processDocumentBlocks = useCallback((content: string): string => {
      const documentBlockRegex = /```document\s*([\s\S]*?)(?:```|$)/g;
      let processedContent = content;

      let match;
      // eslint-disable-next-line no-cond-assign
      while ((match = documentBlockRegex.exec(content)) !== null) {
        const documentContent = match[1];
        // Remove document metadata from the content
        const cleanDocumentContent = documentContent
          .replace(/^\{[^}]+\}\s*\n?/, '')
          .trim();
        // Replace document block with processed markdown content (without metadata)
        processedContent = processedContent.replace(
          match[0],
          cleanDocumentContent,
        );
      }

      return processedContent;
    }, []);

    const storeContent = worknoteState?.content || '';
    const currentVersionNumber = worknoteState?.currentVersionNumber || 1;

    // Process content - prioritize store content, then worknote data
    const displayContent = React.useMemo(() => {
      // Priority 1: Store content
      if (storeContent) {
        return processDocumentBlocks(storeContent);
      }

      // Priority 2: Worknote data with document blocks
      if (worknoteData?.data?.content) {
        return processDocumentBlocks(worknoteData.data.content);
      }

      return '';
    }, [storeContent, worknoteData?.data?.content, processDocumentBlocks]);

    // 🚀 Load content into editor
    const loadContentIntoEditor = useCallback(
      async (content: string) => {
        try {
          const blocks = await editor.tryParseMarkdownToBlocks(content);
          editor.replaceBlocks(editor.document, blocks);

          // Update refs to track the loaded content
          lastLoadedContent.current = content;
          lastLoadedVersionNumber.current = currentVersionNumber;
          hasInitialized.current = true;
          setIsInitialLoading(false);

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
        } catch (error) {
          // console.error('Error loading content:', error);
          editor.replaceBlocks(editor.document, []);
          lastLoadedContent.current = '';
          lastLoadedVersionNumber.current = currentVersionNumber;
          hasInitialized.current = true;
          setIsInitialLoading(false);
        }
      },
      [editor, currentVersionNumber],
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
        if (displayContent) {
          await loadContentIntoEditor(displayContent);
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
        const markdown = await editor.blocksToMarkdownLossy(editor.document);
        // ✅ Update refs to reflect the current editor content
        lastLoadedContent.current = markdown;
        debouncedSetContent(worknoteId, markdown);
      } catch (error) {
        // console.error('Error converting editor content to markdown:', error);
      }
    }, [editable, editor, worknoteId, debouncedSetContent]);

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

    // Responsive padding
    useEffect(() => {
      if (!containerRef.current) return;
      const MIN_PADDING = 16;
      const MAX_PADDING = 200;
      const MIN_WIDTH = 320;
      const MAX_WIDTH = 1600;

      const updatePadding = () => {
        const width = containerRef.current!.clientWidth; // Changed from offsetWidth to clientWidth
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

      updatePadding();
      const observer = new ResizeObserver(updatePadding);
      observer.observe(containerRef.current);
      // eslint-disable-next-line consistent-return
      return () => observer.disconnect();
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
            className="relative w-full max-w-4xl"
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

    return (
      <div
        key={worknoteId} // ✅ force remount on worknoteId change
        ref={containerRef}
        className="relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-in-out"
          style={{
            backgroundColor: editable
              ? `rgba(var(--color-background-worknote-edit-mode), 1)`
              : 'transparent',
            opacity: editable ? 1 : 0,
          }}
        />

        <div
          className="relative w-full max-w-4xl"
          style={{ paddingLeft: padding, paddingRight: padding }}
        >
          {/* BlockNote editor */}
          {shouldShowBlockNote && (
            <BlockNoteView
              editor={editor}
              onChange={handleChange}
              theme={theme}
              editable={editable}
              className="h-full w-full !bg-transparent"
            />
          )}
        </div>
      </div>
    );
  },
);

export default WorkNoteEditor;
