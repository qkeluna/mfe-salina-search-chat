/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-underscore-dangle */
import { ArrowDownHalfTriangle } from '@/assets/icons';
import Plus from '@/assets/icons/Plus';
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

interface OutletContext {
  refetchFolder: () => void;
}

const ViewCollection = () => {
  const navigate = useNavigate();
  const [sort, setSort] = useState('date-updated-desc');
  const [searchParams] = useSearchParams();

  const searchTitle = searchParams.get('query');

  const folderId = searchParams.get('id');

  const { updateFolder } = useFolderService();
  const { getInfiniteChatrooms } = bebotChatroomService();

  const { ref: chatroomBottomRef, inView: chatroomBottomInView } = useInView({
    threshold: 0,
  });

  const {
    setEditFolderOpen,
    setDeleteFolderOpen,
    setAddToChatroomOpen,
    addToChatroomOpen,
    setSelectedChatId,
    setSelectedFolderId,
  } = useChatDashboardStore();

  const { setRefetch } = useChatDashboardStore();

  const { collection } = useParams();
  const { toast } = useToast();
  const { refetchFolder } = useOutletContext<OutletContext>();

  // const folderChatrooms =
  //   (state.chatRooms as Array<z.infer<typeof chatroomSchema>>) || [];
  // const folderId = state ? state.folderId : '';

  const {
    mutateAsync: updateFolderMutation,
    isLoading: isUpdateFolderLoading,
  } = useMutation(updateFolder);

  // const {
  //   mutateAsync: deleteChatroomMutation,
  //   isLoading: isDeleteChatroomLoading,
  // } = useMutation(deleteChatRoom);

  const {
    data: chatRoomData,
    isLoading: isChatroomsLoading,
    fetchNextPage: chatroomsFetchNextPage,
    hasNextPage: chatroomsHasNextPage,
    refetch: refetchChatrooms,
    isRefetching,
    isFetchingNextPage,
  } = getInfiniteChatrooms({
    payload: { sort, title: searchTitle!, folder_id: folderId! },
    enabled: !!folderId,
    queryKeyName: 'infiniteChatrooms_inside_folder',
    staleTime: 5000,
  });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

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
    const total = chatRoomData?.pages[0].meta.pagination.total;
    const currentCount = chatRoomItems.length;
    const perPage = chatRoomData?.pages[0].meta.pagination.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [chatRoomItems]);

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

  // const handleSearchInputChange = useCallback(
  //   (e: React.ChangeEvent<HTMLInputElement>) => {
  //     setSearchTitle(e.target.value);
  //   },
  //   [],
  // );

  // const debounceSearchInputChange = useCallback(
  //   _.debounce(handleSearchInputChange, 500),
  //   [handleSearchInputChange],
  // );

  return (
    <div className="gap-4 flex flex-col w-full">
      <div className="flex flex-col md:flex-row items-left md:items-center justify-between gap-3">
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
                  {collection ? ellipseText(collection, 25) : ''}
                </BreadcrumbLink>
                <BreadcrumbLink>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      id="open-menu-button-collection"
                      asChild
                      className="cursor-pointer"
                    >
                      <span className="hover:bg-gray-200 rounded-full p-0.5 flex items-center duration-300">
                        <ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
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
                            setSelectedFolderId(folderId as string);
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
          icon={<Plus className="h-4 w-4 " color="white" />}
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
          onClose={() => setAddToChatroomOpen(false)}
          children={
            <AddToChatroomContent
              collection={collection}
              handleUpdateFolder={handleUpdateFolder}
              folderId={folderId || undefined}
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
