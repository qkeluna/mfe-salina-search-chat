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
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { Clock, MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';
import { cp } from 'fs';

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
  const queryClient = useQueryClient();

  const {
    setEditFolderOpen,
    setDeleteFolderOpen,
    setSelectedFolderId,
    selectedChatId,
    isDraggingActive,
    setSelectedChatId,
    setIsUpdatingCollection,
  } = useChatDashboardStore();

  const relativeDateCreated = formatTimeAgoCompact(dateCreated);
  const relativeDateUpdated = formatTimeAgoCompact(dateUpdated);

  const { collection } = useParams();
  const collectionId = collection as string;

  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const { updateFolder } = useFolderService();
  const { mutateAsync: updateFolderMutation } = useMutation(updateFolder);

  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: async () => {
        await Promise.allSettled([
          [
            'infiniteChatrooms_inside_folder',
            'infinite_folders',
            'infinite_chatrooms',
          ].forEach((queryKey) => {
            queryClient.invalidateQueries({
              queryKey,
            });
          }),
        ]);

        setSelectedFolderId('');
        setSelectedChatId([]);
        setIsUpdatingCollection(false);
        setIsDraggingOver(false);
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Chat has been moved to collection',
        });
      },
      onError: (error: any) => {
        setIsUpdatingCollection(false);
        setIsDraggingOver(false);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleViewFolder = () => {
    setTitle(folderName);
    setPrevTitle(folderName);
    setSelectedChatId([]);
    navigate(`${MAIN_ROUTES.CHAT_HOMEPAGE}/${folderId}`);
  };

  const handleDrop = () => {
    if (selectedChatId.length > 0 && isDraggingActive) {
      if (collectionId === folderId) {
        return;
      }

      setIsUpdatingCollection(true);

      console.log({ folderId, collectionId });

      const updateFolderPayload: IUpdateFolderRequestPayload = {
        folder_id: collectionId ? collectionId : folderId,
        chat_room_ids: selectedChatId,
        method: collectionId ? 'move' : 'add',
        folder_type: 'chat_room',
      };

      if (collectionId) {
        updateFolderPayload.new_folder_id = folderId;
      }

      console.log({ updateFolderPayload });
      handleUpdateFolder(updateFolderPayload);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-2 w-full bg-background-home-agents rounded-md px-5 py-3 cursor-pointer text-text-paragraph hover:shadow-lg duration-500',
        isDraggingOver && 'bg-single-folder opacity-35 shadow-lg',
        isDraggingOver && collectionId === folderId && 'cursor-no-drop shadow-none',
        collectionId === folderId && 'bg-single-folder opacity-35 pointer-events-none',
      )}
      onClick={() => handleViewFolder()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="flex items-center gap-2 justify-between">
        <span className="font-semibold text-sm bg-red-500/0 truncate w-full">
          {folderName}
        </span>
        <DropdownMenu>
          <TooltipWrapper side="top" content="More Options">
            <DropdownMenuTrigger
              id="open-menu-button-collection"
              asChild
              className="cursor-pointer"
            >
              <MoreVertical className="cursor-pointer rotate-90 h-4 flex-shrink-0 font-normal" />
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
        className="flex items-center justify-between text-xxs gap-3"
        onClick={() => handleViewFolder()}
      >
        <div className="flex items-center gap-1 ">
          <Clock className="h-[10px] w-[10px]" /> {relativeDateCreated}
        </div>
        <span className="hidden">Updated {relativeDateUpdated}</span>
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
