/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import AddToChatroomContent from '@/components/customs/ChatDashboard/AddToChatroomContent';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
import SortData from '@/components/customs/DropdownSort/SortData';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import EmptySearch from '@/components/customs/EmptySearch/EmptySearch';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import { Modal } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useFolderService } from '@/dataServices/bebot/folder';
import useMediaQuery from '@/hooks/useMediaQuery';
import { SortChatroom } from '@/lib/constants';
import { isValidObjectId } from '@/lib/helpers/boolHelpers';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { cn, computeDelay } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { PlusIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import {
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from 'react-router-dom';

interface OutletContext {
  refetchFolder: () => void;
}

const ViewCollection = () => {
  // Stores

  const {
    setEditFolderOpen,
    setDeleteFolderOpen,
    setAddToChatroomOpen,
    addToChatroomOpen,
    setSelectedChatId,
    setSelectedFolderId,
    setRefetch,
  } = useChatDashboardStore();

  const { folder, setFolder } = useFolderStore();

  // Hooks

  const navigate = useNavigate();
  const { ref: chatroomBottomRef, inView: chatroomBottomInView } = useInView({
    threshold: 0,
  });
  const { refetchFolder } = useOutletContext<OutletContext>();
  const isDesktopView = useMediaQuery('(min-width: 770px)');

  const [searchParams] = useSearchParams();
  const searchTitle = searchParams.get('query');

  const { collection } = useParams();

  // Services

  const { updateFolder, getInfiniteFolders } = useFolderService();
  const { getInfiniteChatrooms } = bebotChatroomService();

  const { toast } = useToast();

  const {
    mutateAsync: updateFolderMutation,
    isLoading: isUpdateFolderLoading,
  } = useMutation(updateFolder);

  // States

  const [sort, setSort] = useState('date-updated-desc');
  const isCollectionValid = collection
    ? isValidObjectId(collection)
    : undefined;

  const { data: foldersData } = getInfiniteFolders(
    { folder_type: 'chat_room', sort: 'date-created-desc' },
    true,
  );

  const isFolderExisting =
    isCollectionValid &&
    foldersData?.pages?.some((page) =>
      page.data.some((folder) => folder._id === collection),
    );

  const currentFolderData = useMemo(() => {
    if (foldersData && isFolderExisting) {
      return foldersData.pages
        .flatMap((queryPage) => queryPage.data)
        .find((folder) => folder._id === collection);
    }
    return null;
  }, [foldersData, collection]);

  const {
    data: chatRoomData,
    isLoading: isChatroomsLoading,
    fetchNextPage: chatroomsFetchNextPage,
    hasNextPage: chatroomsHasNextPage,
    refetch: refetchChatrooms,
    isRefetching,
    isFetchingNextPage,
  } = getInfiniteChatrooms({
    payload: { sort, title: searchTitle!, folder_id: collection! },
    enabled: isFolderExisting,
    queryKeyName: 'infiniteChatrooms_inside_folder',
    staleTime: 5000,
  });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  // Transform raw chatroom data into a standardized format for display
  // Maps API response to include key properties like ID, name, dates, file info
  const chatRoomItems =
    chatRoomMemo.length > 0
      ? chatRoomMemo.map((item) => {
          return {
            key: item._id,
            roomId: item._id,
            name: item.title,
            description: item.description,
            date_created: item.date_created,
            date_updated: item.date_updated,
            image_link: item.image,
            platform: item.platform,
            processs_id: item.transcription_id || undefined,
            file_id:
              typeof item.file_id === 'string'
                ? item.file_id
                : item.file_id?.[0]?.file_id || undefined,
            type: item?.files?.[0]?.file_type,
            files: item?.files,
          };
        })
      : [];

  const getNextPageNumber = useMemo(() => {
    const total = chatRoomData?.pages[0].metadata.total;
    const currentCount = chatRoomItems.length;
    const perPage = chatRoomData?.pages[0].metadata.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [chatRoomItems]);

  // Update folder
  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: () => {
        refetchFolder();
        refetchChatrooms();
        setAddToChatroomOpen(false);
        setEditFolderOpen(false);
        setSelectedChatId([]);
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

  useEffect(() => {
    setRefetch(refetchChatrooms);
  }, []);

  useEffect(() => {
    if (chatroomBottomInView) {
      if (chatroomsHasNextPage) {
        chatroomsFetchNextPage();
      }
    }
  }, [chatroomBottomInView, chatroomsHasNextPage]);

  useEffect(() => {
    if (currentFolderData) {
      setFolder({
        ...folder,
        folderName: currentFolderData.folder_name,
      });
    }
  }, [currentFolderData]);

  if (!isCollectionValid || !isFolderExisting) {
    window.location.href = '/home';
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div
        className={cn(
          'items-left flex flex-col justify-between gap-3',
          isDesktopView && 'flex-row items-center',
        )}
      >
        <div className="flex items-center gap-3">
          <Breadcrumb>
            <BreadcrumbList className="flex items-center gap-4">
              <BreadcrumbItem className="flex w-fit">
                <BreadcrumbLink
                  className="cursor-pointer text-xl text-textPrimary-500 hover:underline"
                  onClick={() => {
                    navigate(MAIN_ROUTES.CHAT_HOMEPAGE);
                  }}
                >
                  My Chats
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator>
                <SlashIcon className="text-textPrimary-500" />
              </BreadcrumbSeparator>
              <BreadcrumbItem className="flex gap-2">
                <BreadcrumbLink className="max-w-[20rem] cursor-default truncate bg-red-500/0 text-xl font-semibold text-text-heading hover:underline">
                  {currentFolderData
                    ? ellipseText(currentFolderData.folder_name, 25)
                    : ''}
                </BreadcrumbLink>
                <BreadcrumbLink>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      id="open-menu-button-collection"
                      asChild
                      className="cursor-pointer"
                    >
                      <span className="flex items-center rounded-full p-0.5 duration-300 hover:bg-gray-200">
                        <Icon.ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                      </span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-auto rounded-md bg-input-and-foreground-main p-1 shadow-sm"
                      align="start"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          id="edit-item-collection"
                          key="edit"
                          textValue="Edit"
                          className="flex cursor-pointer items-center gap-1"
                          onClick={() => {
                            setSelectedFolderId(collection as string);
                            setEditFolderOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          id="delete-item-collection"
                          key="delete"
                          textValue="delete"
                          className="flex cursor-pointer items-center gap-1"
                          onClick={() => {
                            setSelectedFolderId(collection as string);
                            setDeleteFolderOpen(true);
                          }}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Button
          id="add-chatroom-button-collection"
          icon={<PlusIcon height={14} width={14} className="text-white" />}
          size="sm"
          className="ml-auto mt-[2px] max-w-36 text-xs font-semibold"
          onClick={() => setAddToChatroomOpen(true)}
        >
          Add Chatroom
        </Button>
      </div>
      <div className="mt-[7px] flex gap-2">
        <Searchbar className="max-[600px]:w-full" />
        <SortData
          selectTriggerClassName="font-normal min-w-0 bg-background-main text-text-paragraph border-stroke-main"
          setSort={setSort}
          sortItems={SortChatroom}
        />
      </div>

      {isChatroomsLoading || (isRefetching && !isFetchingNextPage) ? (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 3,
            1080: 4,
            1980: 5,
          }}
        >
          <Masonry gutter="1rem" className="mt-2">
            {Array.from({
              length: Math.min(chatRoomItems.length || 15, 15),
            }).map((_, idx) => {
              return (
                <div
                  key={`chat-folder-skeleton-key-${Math.random() + idx} `}
                  className="w-full"
                  style={{
                    height: `${Math.floor(Math.random() * 6) + 5}rem`,
                  }}
                >
                  <MyChatsSkeleton delay={idx * 100} />
                </div>
              );
            })}
          </Masonry>
        </ResponsiveMasonry>
      ) : (
        <>
          {' '}
          {chatRoomItems.length === 0 && !isChatroomsLoading ? (
            <div className="flex w-full items-center justify-center p-2">
              {searchTitle ? (
                <EmptySearch
                  title="No chats found"
                  description={`We couldn't find any chats matching your search.
Try different keywords or clear your search to see all chats.`}
                  icon="chat"
                />
              ) : (
                <EmptyDashboard />
              )}
            </div>
          ) : (
            <ResponsiveMasonry
              className="w-full"
              columnsCountBreakPoints={{
                350: 1,
                750: 2,
                1080: 3,
              }}
            >
              <Masonry gutter="1rem" className="mt-2">
                {chatRoomItems.length > 0 &&
                  chatRoomItems.map((item, idx) => (
                    <motion.div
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
                      className="w-full"
                      key={item.key}
                      style={{ verticalAlign: 'bottom' }}
                    >
                      <ItemCard
                        id={item.key}
                        name={item.name || 'New Chat'}
                        description={item.description || ''}
                        date_created={item.date_updated || ''}
                        attachments={item?.files}
                        isInsideFolder
                        refetchChatRooms={refetchChatrooms}
                      />
                    </motion.div>
                  ))}

                {isFetchingNextPage &&
                  Array.from({
                    length: getNextPageNumber,
                  }).map((_, idx) => {
                    return (
                      <div
                        key={`chat-folder-skeleton-key-next-page-${
                          Math.random() + idx
                        }`}
                        className="w-full"
                        style={{
                          height: `${Math.floor(Math.random() * 6) + 5}rem`,
                        }}
                      >
                        <MyChatsSkeleton delay={idx * 100} />
                      </div>
                    );
                  })}
              </Masonry>
            </ResponsiveMasonry>
          )}
        </>
      )}
      {addToChatroomOpen && (
        <Modal
          open={addToChatroomOpen}
          className="h-fit w-[50dvw] overflow-hidden !p-0"
          onClose={() => {
            setAddToChatroomOpen(false);
            setSelectedChatId([]);
          }}
          children={
            <AddToChatroomContent
              collection={currentFolderData?.folder_name}
              handleUpdateFolder={handleUpdateFolder}
              folderId={collection || undefined}
              isUpdateFolderLoading={isUpdateFolderLoading}
            />
          }
        />
      )}

      <div ref={chatroomBottomRef} className="invisible">
        refetch at bottom my chats inside folder
      </div>
    </div>
  );
};

export default ViewCollection;
