/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { BlockNoteView, useCreateBlockNote } from '@blocknote/react';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/providers/ThemeProvider';
import { toastLang } from '@/lib/lang/toastLang';
import { errorLang } from '@/lib/lang/errorLang';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toast } from '@/components/ui/use-toast';
import { UpdatedTranslatedMarkdownText } from '@/zustand/stores/translateStore';
import { debounce } from 'lodash';
import LazyLoader2 from '@/components/customs/AnimatedLoader/LazyLoader2';
import '@/styles/CustomBlockNoteStyle.css';
import EditorToolbars from '../PdfViewer/EditorToolbars';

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
  const [, setEditInfo] = useState(translatedParagraph);
  const [selectedText, setSelectedText] = useState('');
  const [originalSplits, setOriginalSplits] = useState<string[]>([]);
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
        style: 'padding-inline: 0px;',
      },
    },
  });

  const handleSubmit = async (translatedMd: string) => {
    setIsEditing(false);

    const [row, col] = getIndices(translatedParagraphId);
    const translatedMdSegment = translatedParagraphArray.current.get(row)![col];

    if (translatedMdSegment.trim() === translatedMd.trim()) {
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
    if (isEditing) {
      const translatedMd = await editor.blocksToMarkdownLossy(editor.document);
      setEditInfo(translatedMd);
      handleSubmit(translatedMd);
    }
  };

  const toggleOnBlur = debounce(onBlur, 500);

  const handleEditorFocus = () => {
    setIsEditing(true);
  };

  const handleEditorBlur = () => {
    setIsEditing(false);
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
  document.addEventListener('mouseup', () => {
    setIsEditing(false);
    setSelectedText(getHighlightedText()!);
  });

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
        const blocks = await editor.tryParseMarkdownToBlocks(
          translatedParagraph.replace('-----', ''),
        );

        editor.replaceBlocks(editor.document, blocks);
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
  }, [translatedParagraph]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        editorRef.current &&
        !editorRef.current.contains(event.target as Node) &&
        parentRef.current &&
        !parentRef.current.contains(event.target as Node)
      ) {
        toggleOnBlur();
        setIsEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [parentRef, isEditing]);

  return (
    <div className="w-full" ref={editorRef}>
      {!isLoading ? (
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
        <div className="bg-red-500/0 w-full flex justify-start items-center">
          <LazyLoader2 />
        </div>
      )}
    </div>
  );
};
export default SingleTranslateDocument;
