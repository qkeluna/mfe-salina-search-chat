/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
// import DocLoader from '@/assets/lottie-files/lottie-doc-loader.json';
import SortData from '@/components/customs/DropdownSort/SortData';
// import LottieLoader from '@/components/customs/AnimatedLoader/LottieLoader';
import AddToChatroomContent from '@/components/customs/ChatDashboard/AddToChatroomContent';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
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
import { SortChatroom } from '@/lib/constants';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { SlashIcon } from '@radix-ui/react-icons';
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
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { isValidObjectId } from '@/lib/helpers/boolHelpers';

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

  // Hooks
  const navigate = useNavigate();
  const { ref: chatroomBottomRef, inView: chatroomBottomInView } = useInView({
    threshold: 0,
  });
  const { refetchFolder } = useOutletContext<OutletContext>();
  const isDesktopView = useMediaQuery('(min-width: 770px)');

  const [searchParams] = useSearchParams();
  const searchTitle = searchParams.get('query');
  // const folderId = searchParams.get('id');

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
        // window.location.reload();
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

  if (!isCollectionValid || !isFolderExisting) {
    window.location.href = '/home';
  }

  return (
    <div className="gap-4 flex flex-col w-full">
      <div
        className={cn(
          'flex flex-col items-left justify-between gap-3',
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
                <BreadcrumbLink className="truncate max-w-[20rem] text-xl font-semibold hover:underline cursor-default bg-red-500/0 text-text-paragraph">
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
                      <span className="hover:bg-gray-200 rounded-full p-0.5 flex items-center duration-300">
                        <Icon.ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                      </span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-auto bg-input-and-foreground-main p-1 rounded-md shadow-sm"
                      align="start"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          id="edit-item-collection"
                          key="edit"
                          textValue="Edit"
                          className="cursor-pointer flex items-center gap-1"
                          onClick={() => setEditFolderOpen(true)}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          id="delete-item-collection"
                          key="delete"
                          textValue="delete"
                          className="cursor-pointer flex items-center gap-1"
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
          {/* <Link to={MAIN_ROUTES.CHAT_HOMEPAGE} className="min-w-[110px]">
            <span className="text-2xl font-medium hover:text-primary-500">
              My Chats
            </span>
          </Link>
          <span>&gt;</span>
          <Heading className="font-semibold text-black truncate" level={4}>
            {collection ? ellipseText(collection, 25) : ''}
          </Heading>
          <DropdownMenu>
            <DropdownMenuTrigger asChild className="cursor-pointer">
              <CaretDownIcon height={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-auto bg-white p-1 rounded-md shadow-sm"
              align="start"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem
                  key="edit"
                  textValue="Edit"
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => setEditFolderOpen(true)}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  key="delete"
                  textValue="delete"
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => {
                    setSelectedFolderId(folderId as string);
                    setDeleteFolderOpen(true);
                  }}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu> */}
        </div>
        <Button
          id="add-chatroom-button-collection"
          icon={<Icon.Plus className="h-4 w-4 " color="white" />}
          size="sm"
          className="font-semibold text-xs max-w-32"
          onClick={() => setAddToChatroomOpen(true)}
        >
          Add Chatroom
        </Button>
      </div>
      <div className="flex gap-2">
        <Searchbar className="max-[600px]:w-full" />
        <SortData
          selectTriggerClassName="min-w-0 font-medium w-[6.5rem] max-[490px]:w-[5rem] bg-background-main text-text-paragraph border-stroke-main"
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
          <Masonry gutter="1rem" className="">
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
                  <MyChatsSkeleton />
                </div>
              );
            })}
          </Masonry>
        </ResponsiveMasonry>
      ) : (
        <>
          {' '}
          {chatRoomItems.length === 0 && !isChatroomsLoading ? (
            <div className="flex items-center justify-center p-2 w-full text-text-paragraph">
              <span className="text-xxs">Nothing to see here</span>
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
              <Masonry gutter="1rem" className="mt-6">
                {chatRoomItems.length > 0 &&
                  chatRoomItems.map((item) => (
                    <div
                      className="w-full"
                      key={item.key}
                      style={{ verticalAlign: 'bottom' }}
                      // ref={index === chatRoomItems.length - 2 ? bottomRef : null}
                    >
                      <ItemCard
                        id={item.key}
                        name={item.name || 'New Chat'}
                        description={item.description || ''}
                        date_created={item.date_updated || ''}
                        // folderId={folderId || undefined}
                        // fileId={item.file_id}
                        attachments={item?.files}
                        isInsideFolder
                        refetchChatRooms={refetchChatrooms}
                      />
                    </div>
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
                        <MyChatsSkeleton />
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
          className="w-[50dvw] h-fit !p-0 overflow-hidden"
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
