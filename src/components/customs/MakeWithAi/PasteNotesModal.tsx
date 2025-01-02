/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Icon from '@/assets/icons/Icon';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { cn } from '@/lib/utils';
import NotesDropdownContent from './NotesDropdownContent';

interface Props {
  content: string;
  refetching: boolean;
  isClearingContext?: boolean;
  isContextMenu?: boolean;
  iconColor?: string;
}

const PasteNotesModal = ({
  content,
  refetching,
  isClearingContext,
  isContextMenu,
  iconColor,
}: Props) => {
  const { botResponse } = useMakeWithAiStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          id="note-button-paste"
          className="rounded-full p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          disabled={botResponse.isTyping || refetching || isClearingContext}
          icon={<Icon.NoteWithAi className={cn('w-5 h-5', iconColor)} />}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36 h-8 items-center">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="rounded-md text-sm font-medium h-full relative">
            Paste to note
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <NotesDropdownContent
              content={content}
              contextMenu={isContextMenu}
            />
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PasteNotesModal;
