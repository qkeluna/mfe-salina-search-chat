/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { CheckCircle2Icon, Clock, SearchIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import Heading from '../Typography/Heading';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';

type Props = {
  isInsideFolder?: boolean;
  refetchSideFolders?: () => void;
  refetchChatroom?: () => void;
};

const MoveToCollectionModal = ({
  isInsideFolder,
  refetchSideFolders,
  refetchChatroom,
}: Props) => {
  const queryClient = useQueryClient();
  const { getInfiniteFolders } = useFolderService();
  const { closeModal } = useMainStore(['closeModal']);

  const [searchParams] = useSearchParams();
  const currentFolderId = searchParams.get('id');

  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [folderName, setFolderName] = useState('');

  const { updateFolder } = useFolderService();

  const { selectedChatId, setIsBulkDelete, setSelectedChatrooms } =
    useChatDashboardStore();

  const {
    data: foldersData,
    isLoading: isLoadingFolders,
    refetch: refetchFolder,
  } = getInfiniteFolders(
    {
      folder_type: 'chat_room',
      sort: 'date-created-desc',
      folder_name: folderName,
    },
    true,
    'infiniteFolders_inside_moveToCollectionModal',
  );

  const foldersDataMemo = useMemo(() => {
    if (foldersData) {
      return foldersData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [foldersData]);

  const { mutateAsync: updateFolderMutation, isLoading: updateFolderLoading } =
    useMutation(updateFolder);

  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: async () => {
        queryClient.resetQueries({
          queryKey: ['infiniteChatrooms_inside_folder'],
        });

        if (refetchSideFolders) {
          refetchSideFolders();
        }
        if (refetchChatroom) {
          refetchChatroom();
        }

        setSelectedFolderId('');
        closeModal();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Chat has been moved to collection',
        });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setFolderName(value);
  }, []);

  const debounceHandler = useCallback(_.debounce(handleSearch, 500), [
    handleSearch,
  ]);

  useEffect(() => {
    refetchFolder();
  }, [refetchFolder]);

  return (
    <div className="flex h-[72dvh] flex-col gap-3">
      <Heading level={4} className="font-semibold">
        Move to Collection
      </Heading>

      <div className="scrollbar flex h-full flex-col gap-3 overflow-y-auto px-1 pb-2 pr-3 pt-1">
        <Input
          id="search-input-movecollection"
          icon={
            <SearchIcon
              size={18}
              className="aspect-square text-placeholder-main"
            />
          }
          searchTextOffset="pl-[2.3rem]"
          onChange={debounceHandler}
          className="w-full bg-message-bar-main px-4 py-[6px] text-sm focus:shadow-inputFieldFocused"
          placeholder="Search"
        />

        {isLoadingFolders && (
          <div className="flex h-[8rem] items-center justify-center bg-red-500/0">
            <AnimatedLoader className="!me-0 text-text-paragraph" />
          </div>
        )}

        {foldersDataMemo.length !== 0 && (
          <div className="flex h-full w-full flex-col gap-3">
            {foldersDataMemo.map((item) => {
              return (
                <CardHoverWrapper
                  key={`chatroom-inside-collection-modal-key-${item._id}`}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-2 rounded-md bg-card-main p-4 hover:bg-hover-collection-card' /* HOVER COLOR HERE */,
                    currentFolderId === item._id &&
                      'pointer-events-none bg-hover-dropdown',
                    selectedFolderId === item._id &&
                      'bg-hover-collection-modal',
                  )}
                  onClick={() => setSelectedFolderId(item._id)}
                >
                  <div className="flex w-[90%] flex-col gap-2 bg-red-500/0">
                    <p className="truncate bg-red-500/0 text-sm font-semibold">
                      {item.folder_name}
                    </p>
                    <div className="flex items-center gap-2">
                      <Icon.Stack className="h-3 w-3" />{' '}
                      <span className="text-xs">
                        {item.chat_rooms.length}{' '}
                        {item.chat_rooms.length > 1 ? 'Chats' : 'Chat'}{' '}
                        available
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xxs">
                      <Clock className="mb-[2px] h-[10px] w-[10px]" />{' '}
                      {formatTimeAgoCompact(item.date_created)}
                    </div>
                  </div>

                  {currentFolderId === item._id && (
                    <CheckCircle2Icon className="fill-[#BDBDBD] text-white" />
                  )}

                  {selectedFolderId === item._id && (
                    <CheckCircle2Icon className="fill-[#32D291] text-white" />
                  )}
                </CardHoverWrapper>
              );
            })}
          </div>
        )}

        {!isLoadingFolders && foldersDataMemo.length === 0 && (
          <div className="flex h-[3rem] w-full flex-col items-center justify-center gap-4 bg-red-500/0">
            <div className="w-full text-center">
              <span className="mb-1 text-sm font-semibold">
                No collection available
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-end gap-2">
        <Button
          id="cancel-move-button"
          variant="outline"
          size="sm"
          className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
          onClick={() => {
            setSelectedFolderId('');
            closeModal();
          }}
        >
          Cancel
        </Button>
        <Button
          id="save-move-button"
          variant="default"
          size="sm"
          onClick={() => {
            setIsBulkDelete(false);
            setSelectedChatrooms([]);
            const updateFolderPayload: IUpdateFolderRequestPayload = {
              folder_id: selectedFolderId as string,
              chat_room_ids: selectedChatId,
              method: 'add',
              folder_type: 'chat_room',
            };

            if (!isInsideFolder) {
              handleUpdateFolder(updateFolderPayload);
              return;
            }

            handleUpdateFolder({
              ...updateFolderPayload,
              folder_id: currentFolderId as string,
              method: 'move',
              new_folder_id: selectedFolderId as string,
              folder_type: 'chat_room',
            });
          }}
          loading={updateFolderLoading}
          disabled={!selectedFolderId || updateFolderLoading}
        >
          Create Project
        </Button>
      </div>
    </div>
  );
};

export default MoveToCollectionModal;
