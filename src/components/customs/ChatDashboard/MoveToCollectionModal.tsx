/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Stack from '@/assets/icons/Stack';
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { CheckCircle2Icon, Clock } from 'lucide-react';
import { DateTime } from 'luxon';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import Heading from '../Typography/Heading';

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
  // const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const currentFolderId = searchParams.get('id');

  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [folderName, setFolderName] = useState('');

  const { updateFolder } = useFolderService();

  const {
    // setMoveModalOpen,
    // setSelectedChatId,
    selectedChatId,
    setIsBulkDelete,
    // selectedChatrooms,
    setSelectedChatrooms,
    // setOpenDeleteDialog,
  } = useChatDashboardStore();

  const {
    data: foldersData,
    isLoading: isLoadingFolders,
    // fetchNextPage: fetchNextFolders,
    // hasNextPage: hasNextFolders,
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

  //   const folderItems =
  //     foldersDataMemo.length > 0
  //       ? foldersDataMemo.map((item) => {
  //           return {
  //             ...item,
  //             folderItemCount: item.chat_rooms?.length,
  //           };
  //         })
  //       : [];

  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: async () => {
        // refetch();
        // queryClient.invalidateQueries({
        //   queryKey: ['infiniteChatrooms_inside_folder', 'infinite_folders'],
        // });

        queryClient.resetQueries({
          queryKey: ['infiniteChatrooms_inside_folder'],
        });

        if (refetchSideFolders) {
          refetchSideFolders();
        }
        if (refetchChatroom) {
          refetchChatroom();
        }
        // setMoveModalOpen(false);
        // setEditFolderOpen(false);
        setSelectedFolderId('');
        closeModal();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Chat has been moved to collection',
        });

        // if (payload.folder_name && folderId) {
        //   navigate(
        //     `${MAIN_ROUTES.CHAT_HOMEPAGE}/${encodeURIComponent(
        //       payload.folder_name,
        //     )}?id=${payload.folder_id}`,
        //   );
        // }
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
    <div className="flex flex-col gap-3 h-[72dvh]">
      <Heading level={4} className="font-semibold">
        Move to Collection
      </Heading>

      <div className="h-full overflow-y-auto flex flex-col gap-3 scrollbar pb-2 px-1 pr-3 pt-1">
        <Input
          id="search-input-movecollection"
          onChange={debounceHandler}
          className="w-full text-sm py-[6px] px-4"
          placeholder="Search"
        />

        {isLoadingFolders && (
          <div className="bg-red-500/0 h-[8rem] flex justify-center items-center">
            <AnimatedLoader className="!me-0 text-text-paragraph" />
          </div>
        )}

        {foldersDataMemo.length !== 0 && (
          <div className="flex flex-col w-full gap-3 h-full">
            {foldersDataMemo.map((item) => {
              return (
                <div
                  key={`chatroom-inside-collection-modal-key-${item._id}`}
                  className={cn(
                    'cursor-pointer border border-solid border-gray-200 p-4 flex items-center justify-between gap-2 rounded-md',

                    currentFolderId === item._id &&
                      'pointer-events-none bg-gray-400',
                    selectedFolderId === item._id && 'bg-[#F6F8FC]',
                  )}
                  onClick={() => setSelectedFolderId(item._id)}
                >
                  <div className="flex flex-col gap-2 bg-red-500/0 w-[90%]">
                    <p className="text-sm font-semibold truncate bg-red-500/0">
                      {item.folder_name}
                    </p>
                    <div className="flex items-center gap-2">
                      <Stack className="h-3 w-3" />{' '}
                      <span className="text-xs">
                        {item.chat_rooms.length}{' '}
                        {item.chat_rooms.length > 1 ? 'Chats' : 'Chat'}{' '}
                        available
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xxs">
                      <Clock className="h-[10px] w-[10px] mb-[2px]" />{' '}
                      {DateTime.fromFormat(
                        item.date_created,
                        'yyyy-MM-dd HH:mm:ss',
                      )
                        .plus({ hour: 8 })
                        .toRelative()}
                    </div>
                  </div>

                  {currentFolderId === item._id && (
                    <CheckCircle2Icon className="fill-[#BDBDBD] text-white " />
                  )}

                  {selectedFolderId === item._id && (
                    <CheckCircle2Icon className="fill-[#32D291] text-white " />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!isLoadingFolders && foldersDataMemo.length === 0 && (
          <div className="flex flex-col items-center h-[3rem] justify-center bg-red-500/0 gap-4 w-full ">
            <div className="text-center w-full">
              <span className="font-semibold text-sm mb-1">
                No collection available
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-end gap-2 mt-2">
        <Button
          id="cancel-move-button"
          variant="outline"
          size="sm"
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
            });
          }}
          loading={updateFolderLoading}
          disabled={!selectedFolderId || updateFolderLoading}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default MoveToCollectionModal;
