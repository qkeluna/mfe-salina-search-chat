/* eslint-disable import/order */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import CollectionSidebar from '@/components/customs/ChatDashboard/CollectionSidebar';
import DeleteModal from '@/components/customs/ChatDashboard/DeleteModal';
import { SkeletonComponent } from '@/components/customs/Skeletons/SkeletonComponent';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { Button, Input } from '@/components/ui';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { Outlet } from 'react-router-dom';

// Chat Dashboard
const ChatHomepage = () => {
  const { toast } = useToast();

  // State and functions from chat dashboard store
  const { createModalOpen, setCreateModalOpen } = useChatDashboardStore();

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

  return (
    <div
      className={cn(
        'scrollbar grid h-full w-full overflow-y-auto min-[965px]:grid-cols-[3.5fr_18rem]',
      )}
    >
      <div className="w-full bg-red-500/0 px-6 py-4">
        <Outlet context={{ refetchFolder }} />
      </div>
      <div className="order-first mb-5 w-full min-w-0 space-y-4 border-stroke-main bg-red-300/0 px-5 pt-5 min-[965px]:order-last min-[965px]:mb-0 min-[965px]:border-l">
        {foldersLoading ? (
          <div className="flex w-full flex-col space-y-4">
            <SkeletonComponent height={32} width="80%" />
            <SkeletonComponent height={32} width="60%" />
          </div>
        ) : (
          <>
            <Heading className="mb-1 font-semibold text-text-heading" level={4}>
              My Collections
            </Heading>
            <Button
              id="create-collection-button-chathome"
              variant="outline"
              className="border-none bg-card-button px-4 py-1 text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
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
          className="h-fit w-[35dvw] !p-0"
          onClose={() => setCreateModalOpen(false)}
          children={
            <div className="flex flex-col gap-2 p-5">
              <Heading level={4} className="font-semibold">
                Create Collection
              </Heading>
              <Input
                id="collection-input-chathome"
                value={collectionName}
                placeholder="Collection name"
                className="w-full bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
                onChange={(e) => setCollectionName(e.target.value)}
              />
              <Textarea
                id="query-area-chathome"
                rows={5}
                value={collectionDesc}
                placeholder="Description (optional)"
                className="hidden resize-none"
                onChange={(e) => setCollectionDesc(e.target.value)}
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  id="cancel-button-chathome"
                  variant="outline"
                  size="sm"
                  disabled={addFolderLoading}
                  className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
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
                  className="border-none"
                >
                  Create Project
                </Button>
              </div>
            </div>
          }
        />
      )}

      <DeleteModal />
    </div>
  );
};

export default ChatHomepage;
