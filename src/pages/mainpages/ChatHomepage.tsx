/* eslint-disable import/order */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import CollectionSidebar from '@/components/customs/ChatDashboard/CollectionSidebar';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { PlusIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { Outlet } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';

// Chat Dashboard
const ChatHomepage = () => {
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null); // Ref for delete button
  const { toast } = useToast();

  // State and functions from chat dashboard store
  const {
    createModalOpen,
    setCreateModalOpen,
    openDeleteDialog,
    setOpenDeleteDialog,
    selectedChatrooms,
    refetch,
    setSelectedChatrooms,
    setIsBulkDelete,
    isBulkDelete,
  } = useChatDashboardStore();

  const { deleteChatRoom } = bebotChatroomService();
  const {
    mutateAsync: deleteChatroomMutation,
    isLoading: isDeleteChatroomLoading,
  } = useMutation(deleteChatRoom);

  const { theme } = useTheme();

  const [collectionName, setCollectionName] = useState('');
  const [collectionDesc, setCollectionDesc] = useState('');

  const { addFolder, getInfiniteFolders } = useFolderService();

  const { mutateAsync: addFolderMutation, isLoading: addFolderLoading } =
    useMutation(addFolder);

  // Infinite folders query
  const {
    data: foldersData,
    isLoading: foldersLoading,
    fetchNextPage: fetchNextFolders,
    hasNextPage: hasNextFolders,
    refetch: refetchFolder,
  } = getInfiniteFolders(
    { folder_type: 'chat_room', sort: 'date-created-desc' },
    true,
  );

  // Handle delete chat room
  const handleDeleteChatRoom = () => {
    const chatRoomIds = selectedChatrooms.join(',');
    deleteChatroomMutation(
      { chat_room_ids: chatRoomIds },
      {
        onSuccess: (response) => {
          if (refetch) {
            refetch();
            refetchFolder();
          }
          setSelectedChatrooms([]);
          setIsBulkDelete(false);
          setOpenDeleteDialog(false);
          toast({
            variant: 'success',
            title: toastLang.success,
            description: response.message || 'Chatroom has been deleted',
          });
        },
        onError: (error: any) => {
          setOpenDeleteDialog(false);
          console.error(error);
        },
      },
    );
  };

  // Handle add folder
  const handleAddFolder = () => {
    addFolderMutation(
      {
        folder_name: collectionName,
        description: collectionDesc,
        folder_type: 'chat_room',
      },
      {
        onSuccess: (response) => {
          setCreateModalOpen(false);
          refetchFolder();
          setCollectionName('');
          setCollectionDesc('');
          toast({
            variant: 'success',
            title: toastLang.success,
            description: response.message || 'Collection has been created',
          });
        },
        onError: (error: any) => {
          setCreateModalOpen(false);
          console.error(error);
        },
      },
    );
  };

  // Focus delete button when delete dialog is open
  useEffect(() => {
    setTimeout(() => {
      if (deleteButtonRef.current) {
        deleteButtonRef.current.focus();
      }
    }, 0);
  }, [openDeleteDialog]);

  return (
    <div
      className={cn(
        'grid min-[965px]:grid-cols-[3.5fr_18rem] w-full scrollbar h-[92dvh] overflow-y-auto bg-input-and-foreground-main',
      )}
    >
      <div className="py-4 px-6 bg-red-500/0 w-full">
        <Outlet context={{ refetchFolder }} />
      </div>
      <div className="bg-red-300/0 min-[965px]:border-l space-y-4 border-stroke-card px-5 pt-5 min-w-0 mb-5 w-full min-[965px]:mb-0 order-first min-[965px]:order-last">
        {foldersLoading ? (
          <div className="flex flex-col space-y-4 w-full">
            <Skeleton className="w-[80%] h-8 rounded-md" />
            <Skeleton className="w-[60%] h-8 rounded-md" />
          </div>
        ) : (
          <>
            <Heading className="font-semibold mb-1" level={4}>
              My Collections
            </Heading>
            <Button
              id="create-collection-button-chathome"
              variant="outline"
              className="bg-background-main py-1 px-4 text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
              icon={
                <PlusIcon
                  height={14}
                  width={14}
                  className="text-text-paragraph"
                />
              }
              onClick={() => setCreateModalOpen(true)}
            >
              Create Collection
            </Button>
          </>
        )}

        {/* COntent */}
        <CollectionSidebar
          foldersData={foldersData}
          foldersLoading={foldersLoading}
          fetchNextPage={fetchNextFolders}
          hasNextPage={hasNextFolders}
          refetch={refetchFolder}
        />
      </div>
      {createModalOpen && (
        <Modal
          open={createModalOpen}
          className="w-[35dvw] h-fit !p-0"
          onClose={() => setCreateModalOpen(false)}
          children={
            <div className="flex flex-col py-6 px-8 gap-2">
              <Heading level={4} className="font-semibold">
                Create collection
              </Heading>
              <Input
                id="collection-input-chathome"
                value={collectionName}
                placeholder="Collection name"
                className="w-full text-sm"
                onChange={(e) => setCollectionName(e.target.value)}
              />
              <Textarea
                id="query-area-chathome"
                rows={5}
                value={collectionDesc}
                placeholder="Description (optional)"
                className="resize-none hidden"
                onChange={(e) => setCollectionDesc(e.target.value)}
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  id="cancel-button-chathome"
                  variant="outline"
                  size="sm"
                  disabled={isDeleteChatroomLoading}
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  id="create-button-chathome"
                  variant="default"
                  size="sm"
                  onClick={() => handleAddFolder()}
                  loading={addFolderLoading}
                  disabled={collectionName === '' || addFolderLoading}
                >
                  Create
                </Button>
              </div>
            </div>
          }
        />
      )}
      <AlertDialog open={openDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Delete Chat
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn('', theme !== 'light' && 'text-text-paragraph')}
            >
              This action cannot be undone. This will permanently delete this
              conversation from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-alert-button-chathome"
              variant="outline"
              disabled={isDeleteChatroomLoading}
              onClick={() => {
                if (!isBulkDelete) {
                  setSelectedChatrooms([]);
                }
                setOpenDeleteDialog(false);
              }}
            >
              Cancel
            </Button>
            <Button
              id="continue-delete-button-chathome"
              ref={deleteButtonRef}
              disabled={isDeleteChatroomLoading}
              loading={isDeleteChatroomLoading}
              variant="default"
              onClick={() => {
                if (selectedChatrooms.length) {
                  handleDeleteChatRoom();
                }
              }}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ChatHomepage;
