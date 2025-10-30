/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button, Input } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { Edit3, SearchIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import ItemCard from './ItemCard';

interface Props {
  collection?: string;
  handleUpdateFolder: (payload: IUpdateFolderRequestPayload) => void;
  folderId?: string;
  isUpdateFolderLoading: boolean;
}

const AddToChatroomContent = ({
  collection,
  handleUpdateFolder,
  folderId,
  isUpdateFolderLoading,
}: Props) => {
  const [sort, setSort] = useState('date-updated-desc');
  const [searchTitle, setSearchTitle] = useState<string>();
  const { getInfiniteChatrooms } = bebotChatroomService();
  const { setAddToChatroomOpen, selectedChatId } = useChatDashboardStore();
  const {
    data: chatRoomData,
    isLoading: isChatroomsLoading,
    fetchNextPage: chatroomsFetchNextPage,
    hasNextPage: chatroomsHasNextPage,
    refetch: refetchChatrooms,
    isRefetching,
    isFetchingNextPage,
  } = getInfiniteChatrooms({
    payload: { sort, title: searchTitle },
    enabled: true,
  });

  const { ref: chatroomBottomRef, inView: chatroomBottomInView } = useInView({
    threshold: 0,
  });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  const chatRoomAllItems =
    chatRoomMemo.length > 0
      ? chatRoomMemo.map((item) => {
          return {
            key: item._id,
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
          };
        })
      : [];

  const getNextPageNumber = useMemo(() => {
    const total = chatRoomData?.pages[0].metadata.total;
    const currentCount = chatRoomAllItems.length;
    const perPage = chatRoomData?.pages[0].metadata.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [chatRoomAllItems]);

  useEffect(() => {
    if (chatroomBottomInView) {
      if (chatroomsHasNextPage) {
        chatroomsFetchNextPage();
      }
    }
  }, [chatroomBottomInView, chatroomsHasNextPage]);

  useEffect(() => {
    refetchChatrooms();
  }, []);

  return (
    <div className="flex flex-col gap-3 px-8 py-6">
      <div className="flex items-center justify-start gap-2">
        <span className="truncate text-2xl font-semibold">{collection}</span>
        <Edit3 className="mt-2 hidden h-4" />
      </div>

      <div className="scrollbar h-[57dvh] overflow-x-hidden pr-[.5rem] pt-[.5rem]">
        <div className="mb-4 flex w-full items-center justify-end gap-2">
          <div className="relative w-full">
            <Input
              id="search-input-chatroom"
              type="search"
              placeholder="Search"
              className="w-full bg-message-bar-main pl-8 text-text-paragraph focus:shadow-inputFieldFocused"
              onChange={(e) => setSearchTitle(e.target.value)}
            />
            <div className="absolute left-2 top-[50%] -translate-y-1/2">
              <SearchIcon className="w-4" color="#94A3B8" />
            </div>
          </div>
          <Select onValueChange={(value) => setSort(value)}>
            <SelectTrigger
              id="sort-dropdown-component"
              icon={<Icon.SortIcon className="mr-1 h-4 w-4" />}
              className="m-0 w-min justify-start gap-1 border-none bg-card-button px-3 py-2 text-sm font-normal text-text-paragraph duration-300 hover:bg-hover-main"
              hasChevron={false}
            >
              <SelectValue className="font-normal" placeholder="Sort" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="chatroom-name-asc">A - Z</SelectItem>
              <SelectItem value="chatroom-name-desc">Z - A</SelectItem>
              <SelectItem value="date-created-desc">Latest</SelectItem>
              <SelectItem value="date-created-asc">Oldest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="">
          <ResponsiveMasonry
            className="w-full"
            columnsCountBreakPoints={{
              350: 1,
              750: 2,
            }}
          >
            <Masonry gutter="1rem" className="">
              {chatRoomAllItems.length > 0
                ? chatRoomAllItems.map((item, index) => (
                    <div
                      ref={
                        index === chatRoomAllItems.length - 1
                          ? chatroomBottomRef
                          : null
                      }
                    >
                      <ItemCard
                        fromModal
                        id={item.key}
                        // image={item.image_link!}
                        name={item.name! || 'New Chat'}
                        description={item.description || ''}
                        key={item.key}
                        date_created={item.date_updated || ''}
                        // refetch={refetchChatrooms}
                        // platform={item.platform!}
                        // process_id={item.processs_id}
                        // folderId={undefined}
                        // fileId={item.file_id}
                        // date_updated={item.date_updated || ''}
                      />
                    </div>
                  ))
                : null}

              {isFetchingNextPage &&
                Array.from({
                  length: getNextPageNumber,
                }).map((_, idx) => {
                  return (
                    <div
                      key={`myFiles-skeleton-key-${Math.random() + idx} `}
                      className="w-full"
                      style={{
                        height: `${Math.floor(Math.random() * 6) + 5}rem`,
                      }}
                    >
                      <SkeletonComponent height="100%" width="100%" />
                    </div>
                  );
                })}
            </Masonry>
          </ResponsiveMasonry>

          {(isChatroomsLoading || (isRefetching && !isFetchingNextPage)) && (
            <ResponsiveMasonry
              className="w-full"
              columnsCountBreakPoints={{
                350: 1,
                750: 2,
              }}
            >
              <Masonry gutter="1rem" className="">
                {Array.from({
                  length: Math.min(chatRoomAllItems.length || 15, 15),
                }).map((_, idx) => {
                  return (
                    <div
                      key={`myFiles-skeleton-key-${Math.random() + idx} `}
                      className="w-full"
                      style={{
                        height: `${Math.floor(Math.random() * 6) + 5}rem`,
                      }}
                    >
                      <SkeletonComponent height="100%" width="100%" />
                    </div>
                  );
                })}
              </Masonry>
            </ResponsiveMasonry>
          )}

          {/* <div
          className="flex items-center justify-center p-2 w-full col-span-2 my-5"
          ref={chatroomBottomRef}
        >
          {(searchTitle === '' && isChatroomsLoading) ||
          (searchTitle !== '' && isChatroomsLoading) ? (
            <div className="h-[24.25rem] w-[24.25rem]">
              <LottieLoader
                animationData={DocLoader}
                options={{
                  rendererSettings: {
                    preserveAspectRatio: 'xMidYMid meet',
                  },
                  height: 100,
                  width: 100,
                }}
              />
            </div>
          ) : chatRoomMemo.length === 0 || !chatroomsHasNextPage ? null : (
            <div className="h-[10rem] w-[10rem]">
              <LottieLoader
                animationData={DocLoader}
                options={{
                  rendererSettings: {
                    preserveAspectRatio: 'xMidYMid meet',
                  },
                  height: 100,
                  width: 100,
                }}
              />
            </div>
          )}
        </div> */}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-2">
        <Button
          id="cancel-button-chatroom"
          variant="outline"
          size="sm"
          className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
          onClick={() => setAddToChatroomOpen(false)}
        >
          Cancel
        </Button>
        <Button
          id="save-button-chatroom"
          variant="default"
          size="sm"
          onClick={() =>
            handleUpdateFolder({
              folder_id: (folderId as string) || '',
              chat_room_ids: selectedChatId,
              method: 'add',
              folder_type: 'chat_room',
            })
          }
          loading={isUpdateFolderLoading}
          disabled={!selectedChatId.length}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default AddToChatroomContent;
