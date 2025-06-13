/* eslint-disable import/order */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import CollectionSidebar from '@/components/customs/ChatDashboard/CollectionSidebar';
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
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { Outlet } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import DeleteModal from '@/components/customs/ChatDashboard/DeleteModal';

// Chat Dashboard
const ChatHomepage = () => {
  const { toast } = useToast();

  // State and functions from chat dashboard store
  const {
    createModalOpen,
    setCreateModalOpen,
  } = useChatDashboardStore();

  const [collectionName, setCollectionName] = useState('');
  const [collectionDesc, setCollectionDesc] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    setTimeout(() => {
      if (createModalOpen && inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  }, [createModalOpen]);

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
            <div className="flex flex-col p-5 gap-2">
              <Heading level={4} className="font-semibold">
                Create Collection
              </Heading>
              <Input
                id="collection-input-chathome"
                ref={inputRef}
                value={collectionName}
                placeholder="Collection name"
                className="w-full text-sm"
                onChange={(e) => setCollectionName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddFolder();
                  }
                }}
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
                  disabled={addFolderLoading}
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

      <DeleteModal />
    </div>
  );
};

export default ChatHomepage;
