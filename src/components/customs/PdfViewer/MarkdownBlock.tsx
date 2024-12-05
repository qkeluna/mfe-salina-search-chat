/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
import { toast } from '@/components/ui/use-toast';
import { useTheme } from '@/providers/ThemeProvider';
import {
  useMainStore,
  MarkdownText,
  MarkdownTextSplit,
} from '@/zustand/stores/mainStore';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { BlockNoteView, useCreateBlockNote } from '@blocknote/react';
import { debounce } from 'lodash';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import LazyLoader2 from '@/components/customs/AnimatedLoader/LazyLoader2';
import '@/styles/CustomBlockNoteStyle.css';
import { useLocation } from 'react-router-dom';
import EditorToolbars from './EditorToolbars';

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
  const { querySentence, setHighlightedBlockId, isReferenceClicked } =
    useMainStore([
      'querySentence',
      'setHighlightedBlockId',
      'isReferenceClicked',
    ]);
  const { pathname } = useLocation();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [isEditing, setIsEditing] = useState(false);
  const [, setEditInfo] = useState(paragraph);

  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const { theme } = useTheme();

  const getIndices = (id: number) => {
    const row = Math.floor(id / 5) + 1;
    const col = id % 5;
    return [row, col];
  };

  const editor = useCreateBlockNote({
    domAttributes: {
      editor: {
        style: 'padding-inline: 48px;',
      },
    },
  });

  const handleSubmit = async (markdown: string) => {
    setIsEditing(false);

    const [row, col] = getIndices(paragraphID);
    const markdownSegment = paragraphArray.current.get(row)![col];

    if (markdownSegment.trim() === markdown.trim()) {
      return;
    }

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
    async function loadInitialHTML() {
      setIsLoading(true);

      try {
        const blocks = await editor.tryParseMarkdownToBlocks(
          paragraph.replace('-----', ''),
        );

        editor.replaceBlocks(editor.document, blocks);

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
        setIsLoading(false);
      }
    }
    loadInitialHTML();
  }, [
    paragraph,
    querySentence,
    isReferenceClicked,
    isMarkdownLoading,
    activePdfTab,
  ]);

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

  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;

    if (container) {
      const backgroundColor =
        // eslint-disable-next-line no-nested-ternary
        theme !== 'light'
          ? pathname.includes('chat') || pathname.includes('document')
            ? '#202020'
            : '#2B2A27'
          : 'white';

      container.style.setProperty(
        '--bn-colors-editor-background',
        backgroundColor,
      );
    }
  }, [theme, pathname]);

  return (
    <div className="w-full z-50" ref={editorRef}>
      {!isLoading ? (
        <BlockNoteView
          editor={editor}
          editable
          theme={theme === 'light' ? 'light' : 'dark'}
          formattingToolbar={false}
          sideMenu={false}
          onFocus={handleEditorFocus}
          onBlur={handleEditorBlur}
        >
          <EditorToolbars />
        </BlockNoteView>
      ) : (
        <div className="bg-red-500/0 w-full flex justify-start items-center">
          <LazyLoader2 />
        </div>
      )}
    </div>
  );
};

export default MarkdownBlock;
