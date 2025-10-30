/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import LazyLoader2 from '@/components/customs/AnimatedLoader/LazyLoader2';
import { toast } from '@/components/ui/use-toast';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useTheme } from '@/providers/ThemeProvider';
import '@/styles/CustomBlockNoteStyle.css';
import { UpdatedTranslatedMarkdownText } from '@/zustand/stores/translateStore';
import { BlockNoteView } from '@blocknote/mantine';
import { useCreateBlockNote } from '@blocknote/react';
import { debounce } from 'lodash';
import { MutableRefObject, useEffect, useRef, useState } from 'react';

type Props = {
  translatedParagraphArray: MutableRefObject<Map<number, string[]>>;
  translatedParagraph: string;
  translatedParagraphId: number;
  handleSave?: (
    objectId: number,
    editedParagraph: UpdatedTranslatedMarkdownText[],
  ) => Promise<any>;
  setMarkdown: (markdown: string[]) => void;
  setIsSaving: (value: boolean) => void;
  parentRef: MutableRefObject<HTMLDivElement | null>;
};

const SingleTranslateDocument = ({
  translatedParagraph,
  translatedParagraphId,
  handleSave,
  translatedParagraphArray,
  // setCurrentPageIndex,
  setMarkdown,
  setIsSaving,
  parentRef,
}: Props) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hasContentChanged, setHasContentChanged] = useState(false);
  const [, setEditInfo] = useState(translatedParagraph);
  const [, setSelectedText] = useState('');
  const [originalSplits, setOriginalSplits] = useState<string[]>([]);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [isRefetching, setIsRefetching] = useState(false);

  const { theme } = useTheme();

  const getIndices = (id: number) => {
    const row = Math.floor(id / 5) + 1;
    const col = id % 5;
    return [row, col];
  };

  const editor = useCreateBlockNote({
    domAttributes: {
      editor: {
        style: 'padding-inline: 0px;',
      },
    },
  });

  // Track content changes
  const handleEditorChange = () => {
    setHasContentChanged(true);
  };

  const handleSubmit = async (translatedMd: string) => {
    setIsEditing(false);
    setHasContentChanged(false);

    const [row, col] = getIndices(translatedParagraphId);
    const translatedMdSegment = translatedParagraphArray.current.get(row)![col];

    if (
      translatedMdSegment.trim() === translatedMd.trim() ||
      !hasContentChanged
    ) {
      return;
    }

    if (translatedMdSegment) {
      const updatedSentences = translatedMd.split(/(?<=[.!?])\s*/);

      const editedSentenceIndex = originalSplits.findIndex((item, index) => {
        return item !== updatedSentences[index];
      });

      const editedParagraph = {
        sentences: updatedSentences[editedSentenceIndex],
        position_id: editedSentenceIndex,
      };

      if (handleSave) {
        setIsSaving(true);
        translatedParagraphArray.current.clear();
        setMarkdown([]);

        handleSave(translatedParagraphId, [editedParagraph]);
      }
    }
  };

  const onBlur = async () => {
    if (isEditing && hasContentChanged) {
      const translatedMd = await editor.blocksToMarkdownLossy(editor.document);
      setEditInfo(translatedMd);
      handleSubmit(translatedMd);
    } else {
      setIsEditing(false);
    }
  };

  const toggleOnBlur = debounce(onBlur, 500);

  const handleEditorFocus = () => {
    setIsEditing(true);
    setHasContentChanged(false);
  };

  function getHighlightedText(): string | null {
    const selection = window.getSelection();
    if (selection) {
      const highlightedText = selection.toString().trim();
      return highlightedText.length > 0 ? highlightedText : null;
    }
    return null;
  }

  // Example usage: Store the highlighted text in a variable
  // document.addEventListener('mouseup', () => {
  // setIsEditing(false);
  // setSelectedText(getHighlightedText()!);
  // });

  useEffect(() => {
    const handleMouseUp = () => {
      const highlightedText = getHighlightedText();
      if (highlightedText) {
        setSelectedText(highlightedText);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  useEffect(() => {
    const splits = translatedParagraph
      .split(/(?<=[.!?])\s*/)
      .map((item, index) => {
        if (index === 0 && item.includes('\n')) {
          return item.replace(/\n/, '');
        }
        return item;
      });
    setOriginalSplits(splits);
  }, [translatedParagraph]);

  useEffect(() => {
    async function loadInitialHTML() {
      setIsLoading(true);
      try {
        const raw = translatedParagraph.replace('-----', '').trim();
        if (!raw) return;

        setIsRefetching(true);
        const blocks = await editor.tryParseMarkdownToBlocks(raw);
        const hasContent = blocks.some(
          (block) =>
            Array.isArray(block.content) &&
            block.content.some((node: any) => node?.text?.trim()),
        );

        if (!hasContent) {
          setTimeout(async () => {
            setIsRefetching(true);
            const retryBlocks = await editor.tryParseMarkdownToBlocks(raw);
            const retryHasContent = retryBlocks.some(
              (block) =>
                Array.isArray(block.content) &&
                block.content.some((node: any) => node?.text?.trim()),
            );
            if (retryHasContent) {
              editor.replaceBlocks(editor.document, retryBlocks);
              setIsEditorReady(true);
            }
          }, 100);
        } else {
          editor.replaceBlocks(editor.document, blocks);
          setIsEditorReady(true);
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
        setIsRefetching(false);
      }
    }

    loadInitialHTML();
  }, [translatedParagraph]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        editorRef.current &&
        !editorRef.current.contains(event.target as Node) &&
        parentRef.current &&
        !parentRef.current.contains(event.target as Node)
      ) {
        if (hasContentChanged) {
          toggleOnBlur();
        } else {
          setIsEditing(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [parentRef, isEditing, hasContentChanged, toggleOnBlur]);

  return (
    <div className="w-full" ref={editorRef}>
      {/* {!isLoading && isEditorReady ? (
        <BlockNoteView
          editor={editor}
          editable
          formattingToolbar={false}
          theme={theme === 'light' ? 'light' : 'dark'}
          sideMenu={false}
          onFocus={handleEditorFocus}
          onBlur={handleEditorBlur}
        >
          <EditorToolbars isTranslate selectedText={selectedText} />
        </BlockNoteView>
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
            onBlur={toggleOnBlur}
            onChange={handleEditorChange}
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
export default SingleTranslateDocument;
