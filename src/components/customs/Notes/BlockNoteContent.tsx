/**
 * BlockNoteContent component adds and updates new content for notes using the BlockNoteContent dependencies.
 * Functions such as italisize, add images, add tables, strikethrough is based on the BlockNoteContent dependency
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.selectedNoteContent] -
 * @param {string} [props.handleSave] -
 * @param {boolean} [props.pathname] -
 * @param {boolean} [props.handleContentChange] -
 * @param {boolean} [props.selectedNoteTitle] -
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
import { useTheme } from '@/providers/ThemeProvider';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
import '@blocknote/core/fonts/inter.css';
import {
  AddBlockButton,
  BlockNoteView,
  DragHandleButton,
  SideMenu,
  SideMenuController,
  useCreateBlockNote,
} from '@blocknote/react';
import '@blocknote/react/style.css';
import { debounce } from 'lodash';
import { useEffect, useRef, useState } from 'react';
import '@/styles/CustomBlockNoteStyle.css';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const BlockNoteContent = ({
  // contentArray,
  // setEditedContentArray,
  selectedNoteContent,
  // selectedNote,
  // editedContentArray,
  handleSave,
  pathname,
  handleContentChange,
  selectedNoteTitle,
}: any) => {
  const { isTagsModalOpen, setCurrentNote } = useNotesStore();
  const editor = useCreateBlockNote();

  const [isFloaterInDOM, setisFloaterInDOM] = useState<boolean>(false);
  const lastSavedContentRef = useRef<string>('');
  const addButtonRef = useRef<HTMLDivElement | null>(null);
  const dragHandleButtonRef = useRef<HTMLDivElement | null>(null);
  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const { theme } = useTheme();

  /**
   * Handles mouse down event on the add button.
   * Ensures the button and its parent elements are visible.
   */
  const handleAddButtonMouseDown = () => {
    if (addButtonRef.current) {
      addButtonRef.current.removeAttribute('aria-hidden');
      let parent = addButtonRef.current.parentElement;
      while (parent) {
        parent.removeAttribute('aria-hidden');
        parent = parent.parentElement;
      }
    }
    clickedAddButton.current = true;
  };

  /**
   * Handles mouse down event on the drag handle button.
   * Ensures the button and its parent elements are visible.
   */
  const handleDragHandleButtonMouseDown = () => {
    if (dragHandleButtonRef.current) {
      dragHandleButtonRef.current.removeAttribute('aria-hidden');
      let parent = dragHandleButtonRef.current.parentElement;
      while (parent) {
        parent.removeAttribute('aria-hidden');
        parent = parent.parentElement;
      }
    }
    clickedDragHandleButton.current = true;
  };

  /**
   * For initialization; on mount, convert the initial HTML to blocks and replace the default editor's content.
   */
  useEffect(() => {
    async function loadInitialHTML() {
      const text =
        selectedNoteContent === 'Write Something Here '
          ? ''
          : selectedNoteContent;
      const blocks = await editor.tryParseHTMLToBlocks(text);
      editor.replaceBlocks(editor.document, blocks);
    }
    loadInitialHTML();
  }, [editor, selectedNoteContent]);

  const onBlur = async () => {
    if (clickedAddButton.current || clickedDragHandleButton.current) {
      clickedAddButton.current = false;
      clickedDragHandleButton.current = false;
      return;
    }

    const html = await editor.blocksToHTMLLossy(editor.document);
    if (html !== lastSavedContentRef.current) {
      handleSave(selectedNoteTitle || '', html);
      lastSavedContentRef.current = html;
    }
  };

  const onChange = async () => {
    const html = await editor.blocksToHTMLLossy(editor.document);
    setCurrentNote(html);
    handleContentChange(html);
  };

  const modalFloaterChecker = () => {
    const modalFloaterClass = document.getElementsByClassName('modal_floater');

    const isMatching = /\/notes\/.+/.test(window.location.href);

    if (isMatching) {
      setTimeout(() => {
        modalFloaterChecker();
      }, 1500);
    }

    if (modalFloaterClass.length > 0) {
      setisFloaterInDOM(true);
    } else {
      setisFloaterInDOM(false);
    }
  };

  const toggleOnBlur = debounce(onBlur, 500);

  useEffect(() => {
    modalFloaterChecker();
  }, []);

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
    <BlockNoteView
      key={isFloaterInDOM ? 1 : 2}
      editable={!isFloaterInDOM}
      editor={editor}
      theme={theme === 'light' ? 'light' : 'dark'}
      onBlur={toggleOnBlur}
      onChange={onChange}
      className={cn('w-full h-full', isTagsModalOpen && 'hidden')}
      sideMenu={false}
    >
      <SideMenuController
        sideMenu={(props) => (
          <SideMenu {...props}>
            <TooltipWrapper side="right" content="Click to open menu">
              <div
                ref={addButtonRef}
                onMouseDown={handleAddButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <AddBlockButton {...props} />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Drag to move">
              <div
                ref={dragHandleButtonRef}
                onMouseDown={handleDragHandleButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <DragHandleButton {...props} />
              </div>
            </TooltipWrapper>
          </SideMenu>
        )}
      />
    </BlockNoteView>
  );
};

export default BlockNoteContent;
