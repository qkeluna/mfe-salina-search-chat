/* eslint-disable import/order */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { Close, DeleteOutlined } from '@/assets/icons';
import CheckboxDeselect from '@/assets/icons/CheckboxDeselect';
import CheckboxUnchecked from '@/assets/icons/CheckboxUnchecked';
import Move from '@/assets/icons/Move';
import SortData from '@/components/customs/DropdownSort/SortData';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
import MoveToCollectionModal from '@/components/customs/ChatDashboard/MoveToCollectionModal';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import Heading from '@/components/customs/Typography/Heading';
import { Button } from '@/components/ui';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { SortChatroom } from '@/lib/constants';
import '@/styles/scrollbar.css';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useOutletContext, useSearchParams } from 'react-router-dom';

interface OutletContext {
  refetchFolder: () => void;
}

// Chat Dashboard
const ChatDashboard = () => {
  const [searchParams] = useSearchParams(); // Get search parameters from the URL
  const { refetchFolder } = useOutletContext<OutletContext>(); // Get refetch function from outlet context

  const titleQuery = searchParams.get('query');

  // State and functions from chat dashboard store
  const {
    isBulkDelete,
    setIsBulkDelete,
    selectedChatrooms,
    setSelectedChatrooms,
    setSelectedChatId,
    setOpenDeleteDialog,
    // openDeleteDialog,
    setRefetch,
  } = useChatDashboardStore();

  const { setModalConfig } = useMainStore(['setModalConfig']);

  // InView hook for infinite scroll
  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const [sort, setSort] = useState('date-updated-desc');

  // Infinite chatrooms query
  const { getInfiniteChatrooms } = bebotChatroomService();

  // Infinite chatrooms query
  const {
    data: chatRoomData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch,
    isRefetching,
    isFetchingNextPage,
  } = getInfiniteChatrooms({
    payload: { sort, title: titleQuery!, limit: 25, page: 1 },
    enabled: true,
  });

  // Memoized chatrooms
  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  // Chatroom items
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

  // const getNextPageNumber = useMemo(() => {
  //   const total = chatRoomData?.pages[0].meta.pagination.total;
  //   const currentCount = chatRoomItems.length;
  //   const perPage = chatRoomData?.pages[0].meta.pagination.per_page;

  //   if (!total || !currentCount || !perPage) return 0;

  //   if (total - currentCount > perPage) return perPage;

  //   return total - currentCount;
  // }, [chatRoomItems]);

  useEffect(() => {
    setRefetch(refetch);
  }, []);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  return (
    <div className="w-full min-w-0 space-y-[1rem]">
      <div className="flex items-center h-[2.5rem]">
        <Heading className="font-semibold text-black " level={4}>
          My Chats
        </Heading>
      </div>
      <div className="flex items-start justify-between w-full gap-2">
        {isBulkDelete ? (
          <div className="bg-hover-dropdown flex items-center justify-between gap-2 rounded-md w-full text-text-paragraph">
            <div className="flex items-center gap-2">
              <Button
                id="bulk-delete-button-chatdashboard"
                variant="ghost"
                className="hover:bg-transparent"
                onClick={() => {
                  setIsBulkDelete(false);
                  setSelectedChatrooms([]);
                }}
              >
                <Close className="h-3 w-4 text-text-paragraph" />
              </Button>
              <span className="font-medium">
                {selectedChatrooms.length} Chat
                {selectedChatrooms.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <div className="flex items-center h-full mr-2">
              <Button
                id="checkbox-button-chatdashboard"
                variant="ghost"
                className="px-2.5 hover:bg-hover-main"
                onClick={() => {
                  setIsBulkDelete(false);
                  setSelectedChatrooms([]);
                }}
                disabled={selectedChatrooms.length === 0}
              >
                <CheckboxDeselect className="size-4 text-text-paragraph" />
              </Button>
              <Button
                id="move-button-chatdashboard"
                variant="ghost"
                className="px-2 hover:bg-hover-main"
                onClick={(e) => {
                  e.stopPropagation();

                  setSelectedChatId(selectedChatrooms);

                  setModalConfig({
                    modalOpen: true,
                    modalChildren: (
                      <MoveToCollectionModal
                        // isInsideFolder={isInsideFolder}
                        refetchSideFolders={refetchFolder}
                        refetchChatroom={refetch}
                      />
                    ),
                    modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8 overflow',
                  });
                }}
                disabled={selectedChatrooms.length === 0}
              >
                <Move className="size-5 text-text-paragraph" />
              </Button>
              <Button
                id="delete-button-chatdashboard"
                variant="ghost"
                className="px-2 hover:bg-hover-main"
                onClick={() => setOpenDeleteDialog(true)}
                disabled={selectedChatrooms.length === 0}
              >
                <DeleteOutlined className="size-5 text-text-paragraph" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-between w-full max-[615px]:flex-wrap max-[615px]:gap-3">
            <div className="w-full flex gap-2">
              {/* <Input
                  type="search"
                  placeholder="Search"
                  className="pl-10 w-[min(320px,100%)] mb-6 bg-white"
                  onChange={(e) => setSearchTitle(e.target.value)}
                />
                <div className="absolute top-[30%] left-2 -translate-y-1/2">
                  <SearchThinIcon className="w-[1.5rem] aspect-square text-black/50" />
                </div> */}
              <Searchbar className="max-[600px]:w-full" />
              <SortData
                selectTriggerClassName="font-normal min-w-0 bg-background-main text-text-paragraph border-stroke-main"
                setSort={setSort}
                sortItems={SortChatroom}
              />
            </div>
            <div className="flex items-center justify-end gap-1">
              <Button
                id="select-button-chatdashboard"
                variant="outline"
                className="bg-background-main text-text-paragraph border-stroke-main text-sm px-3 py-2 hover:bg-hover-main hover:text-text-paragraph"
                icon={<CheckboxUnchecked className="size-4" />}
                onClick={() => setIsBulkDelete(true)}
              >
                Select
              </Button>
            </div>
          </div>
        )}
      </div>
      {/* 350: 1, 750: 3, 1080: 4, 1980: 5, */}
      {isLoading || (isRefetching && !isFetchingNextPage) ? (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 2,
            1080: 3,
          }}
        >
          <Masonry gutter="1rem" className="mt-6">
            {Array.from({
              length: 20,
            }).map((_, idx) => {
              return (
                <div
                  key={`chats-skeleton-key-${Math.random() + idx} `}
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
        chatRoomItems.length !== 0 &&
        !isLoading && (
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
                      // folderId={undefined}
                      // fileId={item.file_id}
                      attachments={item?.files}
                      refetchChatRooms={refetch}
                    />
                  </div>
                ))}

              {isFetchingNextPage &&
                Array.from({
                  length: 5,
                }).map((_, idx) => {
                  return (
                    <div
                      key={`chat-skeleton-key-next-page-${
                        Math.random() + idx
                      } `}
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
        )
      )}

      {!isLoading && chatRoomItems.length === 0 && (
        <div className="flex items-center justify-center p-2 w-full">
          <EmptyDashboard />
        </div>
      )}
      {!isRefetching && (
        <div ref={bottomRef} className="invisible">
          refetch at bottom my chats
        </div>
      )}
    </div>
  );
};

export default ChatDashboard;
