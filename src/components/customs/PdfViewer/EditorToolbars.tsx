import { createContext, useContext, useMemo, useRef } from 'react';
import {
  SideMenu,
  SideMenuController,
  AddBlockButton,
  DragHandleButton,
  FormattingToolbar,
  FormattingToolbarController,
  BlockTypeSelect,
  BasicTextStyleButton,
  TextAlignButton,
  ColorStyleButton,
  NestBlockButton,
  UnnestBlockButton,
  CreateLinkButton,
} from '@blocknote/react';
import { Menu, Button } from '@mantine/core';
import Icon from '@/assets/icons/Icon';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
// import NotesDropdownContent from '@/components/customs/MakeWithAi/NotesDropdownContent';

const ToolbarContext = createContext({ isTranslate: false, selectedText: '' });

const SideMenuContent = (props: any) => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const dragHandleButtonRef = useRef<HTMLButtonElement>(null);

  const handleAddButtonMouseDown = () => {
    if (addButtonRef.current) {
      addButtonRef.current.removeAttribute('aria-hidden');
      let parent = addButtonRef.current.parentElement;
      while (parent) {
        parent.removeAttribute('aria-hidden');
        parent = parent.parentElement;
      }
    }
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
  };
  return (
    <SideMenu {...props}>
      <TooltipWrapper side="right" content="Click to open menu">
        <button
          ref={addButtonRef}
          onMouseDown={handleAddButtonMouseDown}
          className="flex justify-center items-center"
          type="button"
        >
          <AddBlockButton {...props} />
        </button>
      </TooltipWrapper>

      <TooltipWrapper side="bottom" content="Drag to move">
        <button
          ref={dragHandleButtonRef}
          onMouseDown={handleDragHandleButtonMouseDown}
          className="flex justify-center items-center"
          type="button"
        >
          <DragHandleButton {...props} />
        </button>
      </TooltipWrapper>
    </SideMenu>
  );
};

const FormattingToolbarContent = () => {
  // const { isTranslate, selectedText } = useContext(ToolbarContext);
  const { isTranslate } = useContext(ToolbarContext);
  return (
    <FormattingToolbar>
      <BlockTypeSelect key="blockTypeSelect" />
      <BasicTextStyleButton basicTextStyle="bold" key="boldStyleButton" />
      <BasicTextStyleButton basicTextStyle="italic" key="italicStyleButton" />
      <BasicTextStyleButton
        basicTextStyle="underline"
        key="underlineStyleButton"
      />
      <BasicTextStyleButton basicTextStyle="strike" key="strikeStyleButton" />
      <BasicTextStyleButton key="codeStyleButton" basicTextStyle="code" />
      <TextAlignButton textAlignment="left" key="textAlignLeftButton" />
      <TextAlignButton textAlignment="center" key="textAlignCenterButton" />
      <TextAlignButton textAlignment="right" key="textAlignRightButton" />
      <ColorStyleButton key="colorStyleButton" />
      <NestBlockButton key="nestBlockButton" />
      <UnnestBlockButton key="unnestBlockButton" />
      <CreateLinkButton key="createLinkButton" />

      {isTranslate && (
        <Menu withinPortal={false}>
          <Menu.Target>
            <Button
              id="note-button-paste"
              className="rounded-full p-0 px-2"
              variant="ghost"
            >
              <Icon.NoteWithAi className="w-5 h-5" />
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            {/* TODO: Connect to NotesDropdownContent endpoint */}
            {/* <NotesDropdownContent content={selectedText} isTranslate /> */}
          </Menu.Dropdown>
        </Menu>
      )}
    </FormattingToolbar>
  );
};

interface Props {
  isTranslate?: boolean;
  selectedText?: string;
}

const EditorToolbars = ({ isTranslate = false, selectedText = '' }: Props) => {
  const contextValue = useMemo(
    () => ({ isTranslate, selectedText }),
    [isTranslate, selectedText],
  );

  return (
    <ToolbarContext.Provider value={contextValue}>
      <div>
        <SideMenuController sideMenu={SideMenuContent} />
        <FormattingToolbarController
          formattingToolbar={FormattingToolbarContent}
        />
      </div>
    </ToolbarContext.Provider>
  );
};

export default EditorToolbars;
