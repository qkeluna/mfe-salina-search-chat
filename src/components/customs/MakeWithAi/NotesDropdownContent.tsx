/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import {
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSubContent,
} from '@/components/ui/context-menu';
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import MarkdownIt from 'markdown-it';
import { useState } from 'react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import AllNotes from '../Notes/AllNotes';

type Props = {
  content: string;
  contextMenu?: boolean;
  isTranslate?: boolean;
};

const NotesDropdownContent = ({ content, contextMenu, isTranslate }: Props) => {
  const md = new MarkdownIt();
  const { setContent } = useMakeWithAiStore();
  const { createNote } = useNotes();
  const { setActiveIcon } = useMainStore(['setActiveIcon']);
  const { setActiveNoteId, setIsNotesClicked, setShowNotes } = transcribeStore([
    'setActiveNoteId',
    'setIsNotesClicked',
    'setShowNotes',
  ]);

  const [isCreateNoteLoading, setIsCreateNoteLoading] = useState(false);

  const handleCreateNewNote = async () => {
    setContent('');
    setIsCreateNoteLoading(true);

    const payload = {
      title: '',
      content: md.render(content) || 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };

    try {
      const res = await createNote(payload);
      setActiveNoteId(res.data._id);
      setIsNotesClicked(true);
      setActiveIcon(['notes']);
      setShowNotes(true);

      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'New note successfully created!',
        duration: 3000,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response.data.message || errorLang.tryAgain,
        duration: 3000,
      });
    } finally {
      setIsCreateNoteLoading(false);
    }
  };

  if (contextMenu) {
    return (
      <ContextMenuSubContent className="w-52">
        <ContextMenuGroup className="mb-2 space-y-3.5">
          <ContextMenuLabel>
            <Searchbar className="relative w-full font-normal" />
          </ContextMenuLabel>
          <ContextMenuItem
            id="new-note-item-context"
            onClick={() => {
              if (!isCreateNoteLoading) handleCreateNewNote();
            }}
            className="mx-2 cursor-pointer rounded-md bg-nav-main text-xs font-medium text-text-paragraph hover:bg-hover-main"
          >
            <Icon.Plus color="black" className="mr-2 h-4 w-4" /> New Note
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <div className="scrollbar h-full max-h-[250px] overflow-y-auto rounded-md px-2 focus:bg-transparent">
          <AllNotes
            isContextMenu
            isPasteToNotes
            contents={md.render(content)}
          />
        </div>
      </ContextMenuSubContent>
    );
  }

  if (isTranslate) {
    return (
      <div className="w-52 overflow-hidden px-0">
        <div className="mb-2 space-y-3.5">
          <div>
            <Searchbar className="relative w-full font-normal" />
          </div>
          <div
            id="new-note-item-notes"
            onClick={() => {
              if (!isCreateNoteLoading) handleCreateNewNote();
            }}
            className="mx-2 cursor-pointer rounded-md bg-nav-main text-xs font-medium text-text-paragraph hover:bg-hover-main"
          >
            <Icon.Plus color="black" className="mr-2 h-4 w-4" /> New Note
          </div>
        </div>
        <hr className="bg-stroke-card" />
        <div className="scrollbar -ml-1 h-full max-h-[250px] overflow-y-auto rounded-md focus:bg-transparent">
          <AllNotes
            isPasteToNotes
            contents={md.render(content)}
            isTranslate={isTranslate}
          />
        </div>
      </div>
    );
  }

  return (
    <DropdownMenuSubContent className="ml-4 w-52 overflow-hidden px-0">
      <DropdownMenuGroup className="mb-2 space-y-3.5">
        <DropdownMenuLabel>
          <Searchbar className="relative w-full font-normal" />
        </DropdownMenuLabel>
        <DropdownMenuItem
          id="new-note-item-notes"
          onClick={(e) => {
            e.preventDefault();
            if (!isCreateNoteLoading) handleCreateNewNote();
          }}
          className="mx-2 cursor-pointer rounded-md bg-nav-main text-xs font-medium text-text-paragraph hover:bg-hover-main"
          disabled={isCreateNoteLoading}
        >
          {isCreateNoteLoading ? (
            <div className="flex items-center gap-2">
              <AnimatedLoader className="text-text-paragraph" />
              <p className="text-text-paragraph">Creating note...</p>
            </div>
          ) : (
            <>
              <Icon.Plus color="black" className="mr-2 h-4 w-4" /> New Note
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator className="bg-stroke-card" />
      <div className="scrollbar -ml-1 h-full max-h-[250px] overflow-y-auto rounded-md focus:bg-transparent">
        <AllNotes
          isPasteToNotes
          contents={md.render(content)}
          disabled={isCreateNoteLoading}
        />
      </div>
    </DropdownMenuSubContent>
  );
};

export default NotesDropdownContent;
