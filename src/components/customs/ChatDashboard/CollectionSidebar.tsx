/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button, Input } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IFolderResponsePayload,
  IUpdateFolderRequestPayload,
} from '@/lib/typings/IBebotFolder';
import { cn, computeDelay } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import '@/styles/scrollbar.css';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { CheckCircle2Icon, Clock } from 'lucide-react';
import { DateTime } from 'luxon';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import {
  FetchNextPageOptions,
  InfiniteData,
  InfiniteQueryObserverResult,
  useMutation,
  useQueryClient,
} from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import Heading from '../Typography/Heading';
import { Modal } from '../Wrappers';
import CollectionCard from './CollectionCard';
// import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';

/* eslint-disable no-nested-ternary */

interface Props {
  foldersData: InfiniteData<IFolderResponsePayload> | undefined;
  foldersLoading: boolean;
  fetchNextPage: (
    options?: FetchNextPageOptions | undefined,
  ) => Promise<InfiniteQueryObserverResult<IFolderResponsePayload, Error>>;
  hasNextPage?: boolean;
  refetch: () => void;
}

const CollectionSidebar = ({
  foldersData,
  foldersLoading,
  fetchNextPage,
  hasNextPage,
  refetch,
}: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const { pathname } = useLocation();
  const { theme } = useTheme();

  const inChatDashBoard = pathname === MAIN_ROUTES.CHAT_HOMEPAGE;

  const { toast } = useToast();
  const {
    moveModalOpen,
    setMoveModalOpen,
    selectedFolderId,
    setSelectedFolderId,
    selectedChatId,
    editFolderOpen,
    setEditFolderOpen,
    deleteFolderOpen,
    setDeleteFolderOpen,
    refetch: refetchChatrooms,
  } = useChatDashboardStore();

  const { updateFolder, deleteFolder } = useFolderService();

  const { mutateAsync: updateFolderMutation, isLoading: updateFolderLoading } =
    useMutation(updateFolder);

  const { mutateAsync: deleteFolderMutation, isLoading: deleteFolderLoading } =
    useMutation(deleteFolder);

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const [title, setTitle] = useState('');
  const [prevTitle, setPrevTitle] = useState('');

  const folderId = searchParams.get('id');

  const foldersDataMemo = useMemo(() => {
    if (foldersData) {
      return foldersData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [foldersData]);

  const folderItems =
    foldersDataMemo.length > 0
      ? foldersDataMemo.map((item) => {
          return {
            ...item,
            folderItemCount: item.chat_rooms?.length,
          };
        })
      : [];

  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: (response) => {
        refetch();
        queryClient.invalidateQueries({ queryKey: 'infinite_chatrooms' });
        if (refetchChatrooms) {
          refetchChatrooms();
        }
        setMoveModalOpen(false);
        setEditFolderOpen(false);
        setSelectedFolderId('');

        toast({
          variant: 'success',
          title: toastLang.success,
          description: response.message || 'Chatroom was successfully updated',
        });

        if (payload.folder_name && folderId) {
          navigate(
            `${MAIN_ROUTES.CHAT_HOMEPAGE}/${encodeURIComponent(
              payload.folder_name,
            )}?id=${payload.folder_id}`,
          );
        }
      },
      onError: (error: any) => {
        const { message } = extractServerErrorMessage(error);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleDeleteFolder = (payload: string) => {
    deleteFolderMutation(payload, {
      onSuccess: (response) => {
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: response.message || 'Collection has been deleted.',
        });
        setDeleteFolderOpen(false);
        navigate(MAIN_ROUTES.CHAT_HOMEPAGE);
      },
      onError: (error: any) => {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message || errorLang.tryAgain,
        });
      },
    });
  };

  useEffect(() => {
    if (bottomInView) {
      if (hasNextPage) {
        fetchNextPage();
      }
    }
  }, [bottomInView, hasNextPage]);

  return (
    <div className="w-full">
      {foldersLoading ? (
        <div className="flex flex-col gap-4 pt-[10px]" ref={bottomRef}>
          {Array.from({
            length: Math.min(folderItems.length || 6, 10),
          }).map((_, idx) => {
            return (
              <SkeletonComponent
                key={`myFiles-skeleton-key-${Math.random() + idx} `}
                height={80}
                width="100%"
              />
            );
          })}
        </div>
      ) : foldersDataMemo.length > 0 && !foldersLoading ? (
        <div className="mt-6 flex w-full flex-col gap-4">
          <AnimatePresence>
            {folderItems.map((item, idx) => (
              <motion.div
                key={`folder-${item._id}`} // ✅ stable key on motion.div
                layout // ✅ smooth reorder
                initial={{ opacity: 0, y: 12 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    delay: computeDelay(idx),
                    duration: 0.42,
                    ease: 'easeOut',
                  },
                }}
                exit={{
                  opacity: 0,
                  y: 12,
                  transition: { duration: 0.25, ease: 'easeIn' }, // ✅ smoother exit
                }}
              >
                <CollectionCard
                  folderId={item._id}
                  folderName={item.folder_name}
                  folderItemCount={item.folderItemCount}
                  dateCreated={item.date_created || ''}
                  dateUpdated={item.date_updated || ''}
                  setTitle={setTitle}
                  setPrevTitle={setPrevTitle}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : foldersDataMemo.length === 0 ? (
        <div className="mt-4 flex w-full flex-col items-start justify-start gap-4">
          <div className="w-full border-0 border-b border-solid border-stroke-card">
            <span className="mb-1 text-sm font-semibold text-text-paragraph">
              No collection available
            </span>
          </div>
        </div>
      ) : null}

      {moveModalOpen && (
        <Modal
          open={moveModalOpen}
          className="h-[72dvh] w-[35dvw] !p-0"
          onClose={() => {
            setMoveModalOpen(false);
            setSelectedFolderId('');
          }}
          children={
            <div className="flex h-[72dvh] flex-col gap-3 px-8 py-6">
              <Heading level={4} className="font-semibold">
                Move to Collection
              </Heading>

              <div className="scrollbar flex h-full flex-col gap-3 overflow-y-auto px-1 py-2">
                <Input
                  id="search-input-collection"
                  // value={title}
                  // onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-[6px] text-sm"
                  placeholder="Search"
                />
                <div className="flex h-full w-full flex-col gap-3">
                  {foldersDataMemo.length > 0 ? (
                    foldersDataMemo.map((item) => (
                      // folderId === item._id
                      // `cursor-pointer border border-solid border-gray-200 p-4 flex items-center justify-between gap-2 rounded-md ${
                      //   (selectedFolderId === item._id ||
                      //     (folderId && folderId === item._id)) &&
                      //   'bg-[#F6F8FC]'
                      // }`
                      <div
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-2 rounded-md border border-solid border-gray-200 p-4',

                          folderId === item._id &&
                            'pointer-events-none bg-gray-400',
                          selectedFolderId === item._id && 'bg-[#F6F8FC]',

                          // (selectedFolderId === item._id ||
                          //   (folderId && folderId === item._id)) &&
                          //   'bg-[#F6F8FC]',
                        )}
                        onClick={() => {
                          setSelectedFolderId(item._id);
                        }}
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
                            {DateTime.fromFormat(
                              item.date_created,
                              'yyyy-MM-dd HH:mm:ss',
                            )
                              .plus({ hour: 8 })
                              .toRelative()}
                          </div>
                        </div>

                        {folderId === item._id && (
                          <CheckCircle2Icon className="fill-[#BDBDBD] text-white" />
                        )}

                        {selectedFolderId === item._id && (
                          <CheckCircle2Icon className="fill-[#32D291] text-white" />
                        )}

                        {/* {selectedFolderId === item._id ? (
                          <div>
                            <CheckCircle2Icon className="fill-[#32D291] text-white " />
                          </div>
                        ) : folderId && folderId === item._id ? (
                          <div>
                            <CheckCircle2Icon className="fill-[#BDBDBD] text-white " />
                          </div>
                        ) : null} */}
                      </div>
                    ))
                  ) : (
                    <div className="flex w-full flex-col items-start justify-start gap-4">
                      <div className="w-full border-0 border-b border-solid border-gray-200">
                        <span className="mb-1 text-sm font-semibold">
                          No collection available
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-end gap-2">
                <Button
                  id="cancel-button-collection"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedFolderId('');
                    setMoveModalOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  id="save-button-collection"
                  variant="default"
                  size="sm"
                  onClick={() => {
                    const updateFolderPayload: IUpdateFolderRequestPayload = {
                      folder_id: selectedFolderId as string,
                      chat_room_ids: selectedChatId,
                      method: 'add',
                      folder_type: 'chat_room',
                    };

                    if (inChatDashBoard) {
                      handleUpdateFolder(updateFolderPayload);
                      return;
                    }

                    handleUpdateFolder({
                      ...updateFolderPayload,
                      folder_id: folderId as string,
                      method: 'move',
                      new_folder_id: selectedFolderId as string,
                      folder_type: 'chat_room',
                    });
                  }}
                  loading={updateFolderLoading}
                  disabled={!selectedFolderId}
                >
                  Save
                </Button>
              </div>
            </div>
          }
        />
      )}

      {editFolderOpen && (
        <Modal
          open={editFolderOpen}
          className="h-fit w-[35dvw] !p-0"
          onClose={() => setEditFolderOpen(false)}
          children={
            <div className="flex flex-col gap-3 p-5">
              <Heading level={4} className="font-semibold">
                Edit
              </Heading>
              <Input
                id="edit-input-collection"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <Button
                  id="cancel-edit-button-collection"
                  variant="outline"
                  size="sm"
                  className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
                  onClick={() => setEditFolderOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  id="save-edit-button-collection"
                  variant="default"
                  size="sm"
                  onClick={() => {
                    if (title.trim() === '') return;

                    handleUpdateFolder({
                      folder_id:
                        (selectedFolderId as string) || (folderId as string),
                      folder_name: title,
                      folder_type: 'chat_room',
                    });
                  }}
                  loading={updateFolderLoading}
                  disabled={
                    title === prevTitle ||
                    updateFolderLoading ||
                    title.trim() === ''
                  }
                >
                  Save
                </Button>
              </div>
            </div>
          }
        />
      )}

      <AlertDialog open={deleteFolderOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Delete {ellipseText(title, 25)} Collection
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn('', theme !== 'light' && 'text-text-paragraph')}
            >
              This action cannot be undone. This will permanently delete this
              collection from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-delete-button-collection"
              variant="outline"
              disabled={deleteFolderLoading}
              onClick={() => setDeleteFolderOpen(false)}
              className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
            >
              Cancel
            </Button>
            <Button
              id="continue-button-collection"
              loading={deleteFolderLoading}
              disabled={deleteFolderLoading}
              variant="default"
              onClick={() => {
                handleDeleteFolder((selectedFolderId as string) || '');
              }}
              // loading={deleteAgentIsloading}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CollectionSidebar;
