/* eslint-disable import/order */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import ShuffleLoadAnimation from '@/components/customs/AnimatedLoader/ShuffleLoadAnimation';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
import MoveToCollectionModal from '@/components/customs/ChatDashboard/MoveToCollectionModal';
import SortData from '@/components/customs/DropdownSort/SortData';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import EmptySearch from '@/components/customs/EmptySearch/EmptySearch';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import ChatDashboardSkeleton from '@/components/customs/Skeletons/ChatDashboardSkeleton';
import Heading from '@/components/customs/Typography/Heading';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { SortChatroom } from '@/lib/constants';
import { computeDelay } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import '@/styles/scrollbar.css';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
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
  const { theme } = useTheme();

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
      <div className="flex h-[2.5rem] items-center">
        <Heading className="font-semibold text-text-heading" level={4}>
          My Chats
        </Heading>
      </div>
      <div className="flex w-full items-start justify-between gap-2">
        {isBulkDelete ? (
          <div className="flex w-full items-center justify-between gap-2 rounded-md bg-collection-card text-text-paragraph">
            <div className="flex w-full items-center gap-2">
              <TooltipWrapper
                side="bottom"
                content="Close"
                parentContentClassname="bg-collection-card"
              >
                <Button
                  id="bulk-delete-button-chatdashboard"
                  variant="ghost"
                  className="w-fit hover:bg-transparent"
                  onClick={() => {
                    setIsBulkDelete(false);
                    setSelectedChatrooms([]);
                  }}
                >
                  <Icon.Close className="size-4 text-text-paragraph" />
                </Button>
              </TooltipWrapper>
              <span className="text-sm font-medium capitalize">
                {selectedChatrooms.length} Chat
                {selectedChatrooms.length > 1 ? 's' : ''} selected
              </span>
            </div>

            <div className="mr-2 flex h-full items-center">
              <TooltipWrapper
                side="bottom"
                content={
                  selectedChatrooms.length === chatRoomItems.length &&
                  chatRoomItems.length > 0
                    ? 'Deselect all'
                    : 'Select all'
                }
                parentContentClassname="bg-collection-card"
              >
                <Button
                  variant="ghost"
                  className="px-2 hover:bg-transparent"
                  disabled={chatRoomItems.length === 0}
                  onClick={(e) => {
                    e.stopPropagation();

                    setSelectedChatrooms(
                      selectedChatrooms.length === chatRoomItems.length
                        ? []
                        : chatRoomItems.map((item) => item.key),
                    );
                  }}
                >
                  {selectedChatrooms.length === chatRoomItems.length &&
                  chatRoomItems.length > 0 ? (
                    <Icon.CheckboxChecked
                      className="size-4 text-text-paragraph"
                      checkColor={theme === 'light' ? 'white' : 'black'}
                    />
                  ) : (
                    <Icon.CheckboxUnchecked className="size-4 text-text-paragraph" />
                  )}
                </Button>
              </TooltipWrapper>

              <TooltipWrapper
                side="bottom"
                content="Move to collection"
                parentContentClassname="bg-collection-card"
              >
                <Button
                  id="move-button-chatdashboard"
                  variant="ghost"
                  className="px-2 hover:bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation();

                    setSelectedChatId(selectedChatrooms);

                    setModalConfig({
                      modalOpen: true,
                      modalChildren: (
                        <MoveToCollectionModal
                          refetchSideFolders={refetchFolder}
                          refetchChatroom={refetch}
                        />
                      ),
                      modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8 overflow',
                    });
                  }}
                  disabled={selectedChatrooms.length === 0}
                >
                  <Icon.Move className="size-4 text-text-paragraph" />
                </Button>
              </TooltipWrapper>

              <TooltipWrapper
                side="bottom"
                content="Delete"
                parentContentClassname="bg-collection-card"
              >
                <Button
                  id="delete-button-chatdashboard"
                  variant="ghost"
                  className="px-2 hover:bg-transparent"
                  onClick={() => setOpenDeleteDialog(true)}
                  disabled={selectedChatrooms.length === 0}
                >
                  <Icon.DeleteOutlined className="size-4 text-text-paragraph" />
                </Button>
              </TooltipWrapper>
            </div>
          </div>
        ) : (
          <div className="flex w-full justify-between max-[615px]:flex-wrap max-[615px]:gap-3">
            <div className="flex w-full gap-2">
              <Searchbar className="max-[600px]:w-full" />
              <SortData
                selectTriggerClassName="font-medium min-w-0 bg-card-button text-text-paragraph border-none hover:bg-hover-collection-card"
                setSort={setSort}
                sortItems={SortChatroom}
                currentSort={sort}
              />
            </div>
            <div className="flex items-center justify-end">
              <Button
                id="select-button-chatdashboard"
                variant="outline"
                className="border-none bg-card-button px-3 py-2 text-sm text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
                childClass="gap-1"
                icon={<Icon.CheckboxUnchecked className="size-4" />}
                onClick={() => setIsBulkDelete(true)}
              >
                Select
              </Button>
            </div>
          </div>
        )}
      </div>
      {isLoading || (isRefetching && !isFetchingNextPage) ? (
        <div className="flex h-[calc(100vh-200px)] w-full items-center justify-center">
          <ShuffleLoadAnimation loadingText="chats" />
        </div>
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
                chatRoomItems.map((item, idx) => (
                  <motion.div
                    layout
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
                      refetchChatRooms={refetch}
                    />
                  </motion.div>
                ))}

              {isFetchingNextPage &&
                Array.from({ length: 5 }).map((_, idx) => {
                  return (
                    <ChatDashboardSkeleton
                      key={`chats-skeleton-key-${Math.random() + idx} `}
                      count={3}
                      duration={Math.floor(Math.random() * 5) + 1}
                    />
                  );
                })}
            </Masonry>
          </ResponsiveMasonry>
        )
      )}

      {!isLoading && chatRoomItems.length === 0 && (
        <div className="flex w-full items-center justify-center p-2">
          {titleQuery ? (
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
