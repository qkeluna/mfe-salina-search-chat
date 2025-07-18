/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { Clock, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  folderName: string;
  folderItemCount: number;
  dateCreated: string;
  dateUpdated: string;
  folderId: string;
  setTitle: React.Dispatch<React.SetStateAction<string>>;
  setPrevTitle: React.Dispatch<React.SetStateAction<string>>;
}

const CollectionCard = ({
  folderName,
  folderItemCount,
  dateCreated,
  dateUpdated,
  folderId,
  setTitle,
  setPrevTitle,
}: Props) => {
  const navigate = useNavigate();

  const { theme } = useTheme();

  const {
    setEditFolderOpen,
    setDeleteFolderOpen,
    setSelectedFolderId,
    setSelectedChatId,
  } = useChatDashboardStore();

  const relativeDateCreated = formatTimeAgoCompact(dateCreated);

  const relativeDateUpdated = formatTimeAgoCompact(dateUpdated);

  const handleViewFolder = () => {
    setTitle(folderName);
    setPrevTitle(folderName);
    setSelectedChatId([]);
    navigate(`${MAIN_ROUTES.CHAT_HOMEPAGE}/${folderId}`);
  };

  return (
    <div
      className={cn(
        'flex flex-col w-full bg-background-home-agents rounded-md p-4 cursor-pointer text-text-paragraph hover:shadow-lg hover:bg-placeholder-main duration-500',
        theme !== 'light' && 'hover:bg-background-home-agents',
      )}
      onClick={() => handleViewFolder()}
    >
      <div className="flex items-center gap-2 justify-between">
        <span className="font-medium text-sm truncate w-full">
          {folderName}
        </span>
      </div>
      <div
        className="flex items-center gap-2"
        onClick={() => handleViewFolder()}
      >
        <Icon.Stack className="h-3 w-3 text-text-paragraph" />{' '}
        <span className="text-xs">
          {folderItemCount} {folderItemCount > 1 ? 'Chats' : 'Chat'} available
        </span>
      </div>
      <div
        className="flex items-center justify-between text-xxs mt-[10px]"
        onClick={() => handleViewFolder()}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[#71717A]">
            <Clock className="h-[10px] w-[10px]" /> {relativeDateCreated}
          </div>
          <span className="hidden">Updated {relativeDateUpdated}</span>
        </div>

        <DropdownMenu>
          <TooltipWrapper
            side="top"
            content="More Options"
            tooltipTriggerClassname="w-fit"
          >
            <DropdownMenuTrigger
              id="open-menu-button-collection"
              asChild
              className="cursor-pointer"
            >
              <MoreVertical className="cursor-pointer rotate-90 h-4 flex-shrink-0 font-normal text-[#71717A]" />
            </DropdownMenuTrigger>
          </TooltipWrapper>
          <DropdownMenuContent
            onClick={(e) => e.stopPropagation()}
            className="w-auto bg-background-main p-1 rounded-md shadow-sm"
            align="start"
          >
            <DropdownMenuGroup>
              <DropdownMenuItem
                id="edit-item-collection"
                key="edit"
                textValue="Edit"
                className="cursor-pointer flex items-center gap-1"
                onClick={() => {
                  setTitle(folderName);
                  setPrevTitle(folderName);
                  setSelectedFolderId(folderId);
                  setEditFolderOpen(true);
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                id="delete-item-collection"
                key="delete"
                textValue="delete"
                className="cursor-pointer flex items-center gap-1"
                onClick={() => {
                  setTitle(folderName);
                  setSelectedFolderId(folderId);
                  setDeleteFolderOpen(true);
                }}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Button
        id="view-button-collection"
        variant="link"
        className="font-medium text-xs hidden text-primary-500 items-start m-0 p-0"
        onClick={() => {}}
      >
        View
      </Button>
    </div>
  );
};

export default CollectionCard;
