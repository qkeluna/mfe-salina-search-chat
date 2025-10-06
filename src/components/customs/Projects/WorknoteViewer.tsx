import { useWorknote } from '@/hooks/useWorknote';
import '@/styles/BlockNoteEditorStyles.css';
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import FilesLoader from '../AnimatedLoader/FilesLoader';

interface WorknoteViewerProps {
  worknoteId: string;
}

const WorknoteViewer = ({ worknoteId }: WorknoteViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [padding, setPadding] = useState(200);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const editor = useCreateBlockNote();

  const { data: worknoteData } = useWorknote(worknoteId, !!worknoteId);

  // Process document blocks (same as WorknoteEditor)
  const processDocumentBlocks = useCallback((content: string): string => {
    const documentBlockRegex = /```document\s*([\s\S]*?)(?:```|$)/g;
    let processedContent = content;

    let match;
    // eslint-disable-next-line no-cond-assign
    while ((match = documentBlockRegex.exec(content)) !== null) {
      const documentContent = match[1];
      const cleanDocumentContent = documentContent
        .replace(/^\{[^}]+\}\s*\n?/, '')
        .trim();
      processedContent = processedContent.replace(
        match[0],
        cleanDocumentContent,
      );
    }

    return processedContent;
  }, []);

  // Load content into BlockNote editor
  const loadContentIntoEditor = useCallback(
    async (content: string) => {
      try {
        const blocks = await editor.tryParseMarkdownToBlocks(content);
        editor.replaceBlocks(editor.document, blocks);
        setIsLoading(false);
      } catch (err) {
        console.error('Error loading worknote content:', err);
        editor.replaceBlocks(editor.document, []);
        setIsLoading(false);
      }
    },
    [editor],
  );

  // Load worknote content on mount/change
  useEffect(() => {
    if (!worknoteData) return;

    const loadContent = async () => {
      const processedContent = processDocumentBlocks(worknoteData.data.content);
      await loadContentIntoEditor(processedContent);
    };

    loadContent();
  }, [worknoteData]);

  // useEffect(() => {
  //   console.log("worknotedata id", worknoteData);
  // }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const MIN_PADDING = 16;
    const MAX_PADDING = 200;
    const MIN_WIDTH = 320;
    const MAX_WIDTH = 1600;

    const updatePadding = () => {
      const width = containerRef.current!.clientWidth;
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

  // Loading skeleton
  if (isLoading) {
    return (
      <div
        ref={containerRef}
        className="relative flex h-full w-full justify-center gap-10 overflow-auto bg-transparent py-[50px]"
      >
        <div
          className="relative w-full max-w-4xl"
          style={{ paddingLeft: padding, paddingRight: padding }}
        >
          <FilesLoader dataLength={3} />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="scrollbar relative h-full w-full overflow-auto bg-transparent transition-colors duration-500 ease-in-out"
    >
      <div
        className="relative w-full max-w-4xl"
        style={{ paddingLeft: padding, paddingRight: padding }}
      >
        <BlockNoteView
          editor={editor}
          theme={theme}
          editable={false}
          className="w-full !bg-transparent"
        />
      </div>
    </div>
  );
};

export default WorknoteViewer;
