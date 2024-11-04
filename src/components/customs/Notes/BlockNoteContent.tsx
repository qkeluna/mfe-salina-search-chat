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

const BlockNoteContent = ({
  // contentArray,
  // setEditedContentArray,
  selectedNoteContent,
  // editedContentArray,
  handleSave,
  pathname,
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

  // const htmlInputChanged = useCallback(
  //   async (e: ChangeEvent<HTMLTextAreaElement>) => {
  //     // Whenever the current HTML content changes, converts it to an array of
  //     // Block objects and replaces the editor's content with them.
  //     const blocks = await editor.tryParseHTMLToBlocks(e.target.value);
  //     editor.replaceBlocks(editor.document, blocks);
  //   },
  //   [editor],
  // );

  // For initialization; on mount, convert the initial HTML to blocks and replace the default editor's content
  useEffect(() => {
    // console.log(selectedNoteContent);
    async function loadInitialHTML() {
      const blocks = await editor.tryParseHTMLToBlocks(selectedNoteContent);
      // console.log('NAGRUN TO');
      // console.log(blocks, selectedNoteContent);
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

    // const formattedDoc = JSON.stringify(editor.document);
    // const html = await editor.blocksToHTMLLossy(editor.document);

    // // console.log(html);
    // handleSave(html, 'content');
    const html = await editor.blocksToHTMLLossy(editor.document);
    if (html !== lastSavedContentRef.current) {
      handleSave(html, 'content');
      lastSavedContentRef.current = html;
    }
  };

  const onChange = async () => {
    const html = await editor.blocksToHTMLLossy(editor.document);
    setCurrentNote(html);
  };

  const modalFloaterChecker = () => {
    const modalFloaterClass = document.getElementsByClassName('modal_floater');

    const isMatching = /\/notes\/.+/.test(window.location.href);

    if (isMatching) {
      setTimeout(() => {
        modalFloaterChecker();
      }, 1500);
    }

    // console.log(modalFloaterClass, modalFloaterClass.length);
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
        backgroundColor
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
            <div
              ref={addButtonRef}
              onMouseDown={handleAddButtonMouseDown}
              className="flex justify-center items-center"
              {...props}
            >
              <AddBlockButton {...props} />
            </div>
            <div
              ref={dragHandleButtonRef}
              onMouseDown={handleDragHandleButtonMouseDown}
              className="flex justify-center items-center"
              {...props}
            >
              <DragHandleButton {...props} />
            </div>
          </SideMenu>
        )}
      />
    </BlockNoteView>
    // onBlur={() => {
    //   editor.blocksToHTMLLossy(editor.document).then((res) => {
    //     handleSave(res, 'contnt');
    //   });
    // }}
  );
};

export default BlockNoteContent;
