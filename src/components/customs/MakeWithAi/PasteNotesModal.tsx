/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { TooltipWrapper } from '../Wrappers';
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
      <TooltipWrapper content="Paste to note" side="bottom">
        <DropdownMenuTrigger asChild>
          <Button
            id="note-button-paste"
            className="w-fit rounded-full p-0 px-2 hover:bg-hover-main"
            variant="ghost"
            disabled={botResponse.isTyping || refetching || isClearingContext}
            icon={<Icon.NoteWithAi className={cn('h-5 w-5', iconColor)} />}
          />
        </DropdownMenuTrigger>
      </TooltipWrapper>
      <DropdownMenuContent className="h-8 w-36 items-center">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="relative h-full rounded-md text-sm font-medium">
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
