/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
import LazyLoader2 from '@/components/customs/AnimatedLoader/LazyLoader2';
import { toast } from '@/components/ui/use-toast';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import '@/styles/CustomBlockNoteStyle.css';
import {
  MarkdownText,
  MarkdownTextSplit,
  useDocumentMarkdownStore,
} from '@/zustand/stores/documentMarkdownStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { BlockNoteView } from '@blocknote/mantine';
import { useCreateBlockNote } from '@blocknote/react';
import { debounce } from 'lodash';
import { MutableRefObject, useEffect, useRef, useState } from 'react';

type Props = {
  paragraphArray: MutableRefObject<Map<number, string[]>>;
  paragraph: string;
  paragraphID: number;
  handleSave?: (objectId: number, editedParagraph: MarkdownText) => void;
  setMarkdown: (markdown: string[]) => void;
  setIsSaving: (value: boolean) => void;
  tabContentRef: MutableRefObject<HTMLDivElement | null>;
  isLoading: boolean;
  activePdfTab: string;
};

const MarkdownBlock = ({
  paragraphArray,
  paragraph,
  paragraphID,
  handleSave,
  tabContentRef,
  setMarkdown,
  setIsSaving,
  isLoading: isMarkdownLoading,
  activePdfTab,
}: Props) => {
  const { querySentence, isReferenceClicked } = useMainStore([
    'querySentence',
    'isReferenceClicked',
  ]);
  const { setHighlightedBlockId } = useDocumentMarkdownStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefetching, setIsRefetching] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [, setEditInfo] = useState(paragraph);
  const [originalEditorMarkdown, setOriginalEditorMarkdown] =
    useState<string>('');

  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);

  const { theme } = useTheme();

  const getIndices = (id: number) => {
    const row = Math.floor(id / 5) + 1;
    const col = id % 5;
    return [row, col];
  };

  const editor = useCreateBlockNote({
    domAttributes: {
      editor: {
        style: 'padding-inline: 20px;',
      },
    },
  });

  const handleSubmit = async (markdown: string) => {
    setIsEditing(false);

    if (originalEditorMarkdown.trim() === markdown.trim()) {
      return;
    }

    const [row, col] = getIndices(paragraphID);
    const markdownSegment = paragraphArray.current.get(row)![col];
    // console.log('markdownSegment', markdownSegment);
    // console.log('markdown', markdown);

    if (markdownSegment) {
      const chunkEditText = markdown
        .split(/(?<=[.!?])\s*/)
        .map((item: any, index: number) => {
          const split: MarkdownTextSplit = {
            position_id: index,
            sentences: item,
          };
          return split;
        });

      const updatedParagraph: MarkdownText = {
        position_id: paragraphID,
        splits: chunkEditText,
        token_count: 999,
      };

      if (handleSave) {
        setIsSaving(true);
        paragraphArray.current.clear();
        setMarkdown([]);

        handleSave(paragraphID, updatedParagraph);
      }
    }
  };

  const onBlur = async () => {
    if (clickedAddButton.current || clickedDragHandleButton.current) {
      clickedAddButton.current = false;
      clickedDragHandleButton.current = false;
      return;
    }

    if (isEditing) {
      const markdown = await editor.blocksToMarkdownLossy(editor.document);
      setEditInfo(markdown);
      handleSubmit(markdown);
    }
  };

  const toggleOnBlur = debounce(onBlur, 500);

  const handleEditorFocus = () => {
    setIsEditing(true);
  };

  const handleEditorBlur = () => {
    setIsEditing(false);
  };

  // highlight text in the markdown block
  const highlightText = () => {
    let isHighlighted = false;

    editor.document.forEach((block) => {
      if (block.type === 'paragraph' && Array.isArray(block.content)) {
        let updatedContent = block.content;

        querySentence.forEach((query) => {
          updatedContent = updatedContent.flatMap((node: any) => {
            const nodeText =
              node.text ||
              node.content?.map((subNode: any) => subNode.text).join('');

            if (typeof nodeText === 'string' && nodeText.includes(query)) {
              isHighlighted = true;
              const parts = nodeText.split(query);

              return parts.flatMap((part, idx) => {
                if (idx === 0) return [{ ...node, text: part }];
                return [
                  {
                    ...node,
                    text: query,
                    styles: { backgroundColor: 'blue' },
                  },
                  { ...node, text: part },
                ];
              });
            }
            return [node];
          });
        });

        if (updatedContent !== block.content) {
          editor.updateBlock(block, {
            ...block,
            content: updatedContent,
          });
        }
      }
    });

    if (isHighlighted) {
      setHighlightedBlockId(paragraphID);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadInitialHTML() {
      setIsLoading(true);
      setOriginalEditorMarkdown('');

      try {
        const raw = paragraph.replace('-----', '').trim();

        if (!raw) {
          setIsLoading(false);
          return;
        }

        setIsRefetching(true);
        const blocks = await editor.tryParseMarkdownToBlocks(raw);

        // check for content
        const hasText = blocks.some(
          (block) =>
            Array.isArray(block.content) &&
            block.content.some((node: any) => node?.text?.trim()),
        );

        if (!hasText) {
          setTimeout(async () => {
            try {
              setIsRefetching(true);
              const retryBlocks = await editor.tryParseMarkdownToBlocks(raw);
              const retryHasText = retryBlocks.some(
                (block) =>
                  Array.isArray(block.content) &&
                  block.content.some((node: any) => node?.text?.trim()),
              );

              if (retryHasText) {
                editor.replaceBlocks(editor.document, retryBlocks);
                setIsEditorReady(true);
              }
            } catch (retryError) {
              const { message } = extractServerErrorMessage(retryError);
              toast({
                variant: 'destructive',
                title: toastLang.error,
                description: message || errorLang.verifyError,
              });
            } finally {
              if (isMounted) setIsRefetching(false);
            }
          }, 100);
        } else {
          editor.replaceBlocks(editor.document, blocks);
          setIsEditorReady(true);
        }

        if (querySentence && isReferenceClicked && !isMarkdownLoading) {
          highlightText();
        }
      } catch (error) {
        const { message } = extractServerErrorMessage(error);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message || errorLang.verifyError,
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
          setIsRefetching(false);
        }
      }
    }

    loadInitialHTML();

    return () => {
      isMounted = false;
    };
  }, [
    paragraph,
    querySentence,
    isReferenceClicked,
    isMarkdownLoading,
    activePdfTab,
  ]);

  // store the original markdown of the editor
  useEffect(() => {
    if (isEditorReady && !originalEditorMarkdown) {
      const parseEditor = async () => {
        try {
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          setOriginalEditorMarkdown(markdown);
        } catch (error) {
          console.warn('Failed to parse editor:', error);
        }
      };
      parseEditor();
    }
  }, [isEditorReady, originalEditorMarkdown, editor]);

  // handle saving of markdown block when clicking outside of the editor
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        editorRef.current &&
        !editorRef.current.contains(event.target as Node) &&
        tabContentRef.current &&
        !tabContentRef.current.contains(event.target as Node)
      ) {
        toggleOnBlur();
        setIsEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [tabContentRef, isEditing]);

  return (
    <div className="z-50 w-full" ref={editorRef}>
      {/* {!isLoading && isEditorReady ? (
        <BlockNoteView
          editor={editor}
          editable
          theme={theme === 'light' ? 'light' : 'dark'}
          formattingToolbar={false}
          sideMenu={false}
          onFocus={handleEditorFocus}
          onBlur={handleEditorBlur}
        />
      ) : (
        <div className="flex w-full items-center justify-start bg-red-500/0">
          <LazyLoader2 />
        </div>
      )} */}

      {isEditorReady ? (
        <>
          <BlockNoteView
            editor={editor}
            editable
            theme={theme === 'light' ? 'light' : 'dark'}
            formattingToolbar={false}
            sideMenu={false}
            onFocus={handleEditorFocus}
            onBlur={handleEditorBlur}
            className={cn(
              'h-full w-full selection:bg-[#B4D7FE]',
              theme !== 'light' && 'selection:text-[#333333]',
            )}
          />
          {isRefetching && isLoading ? (
            <div className="flex w-full items-center justify-start">
              <LazyLoader2 />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
};

export default MarkdownBlock;
