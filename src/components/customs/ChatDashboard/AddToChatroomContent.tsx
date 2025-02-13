/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
// import DocLoader from '@/assets/lottie-files/lottie-doc-loader.json';
import { Button, Input } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
// import { ellipseText } from '@/lib/helpers/ellipseText';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { Edit3, SearchIcon, SortAsc } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
// import { Skeleton } from '@/components/ui/skeleton';
// import LottieLoader from '../AnimatedLoader/LottieLoader';
import { Skeleton } from '@/components/ui/skeleton';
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
  // { sort, title: searchTitle }, true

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
    <div className="flex flex-col py-6 px-8 gap-3">
      <div className="flex items-center justify-start gap-2">
        <span className="font-semibold text-2xl truncate">{collection}</span>
        <Edit3 className="h-4 mt-2" />
      </div>

      <div className="scrollbar h-[57dvh] overflow-x-hidden pr-[.5rem] pt-[.5rem]">
        <div className="flex items-center justify-end gap-2 w-full mb-4">
          <div className="relative w-full">
            <Input
              id="search-input-chatroom"
              type="search"
              placeholder="Search"
              className="w-full bg-background-main pl-8"
              onChange={(e) => setSearchTitle(e.target.value)}
            />
            <div className="absolute top-[50%] left-2 -translate-y-1/2">
              <SearchIcon className="w-4" color="#94A3B8" />
            </div>
          </div>
          <Select onValueChange={(value) => setSort(value)}>
            <SelectTrigger className="w-auto m-0 gap-2 p-2 text-xs border-stroke-card">
              <SelectValue
                placeholder={
                  <div className="flex items-center gap-2">
                    <SortAsc height={14} width={14} /> Sort
                  </div>
                }
              />
            </SelectTrigger>
            <SelectContent className="z-[999999]">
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
                      <Skeleton className="w-full h-full rounded-md" />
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
                      <Skeleton className="w-full h-full rounded-md" />
                    </div>
                    // <div
                    //   key={`myFiles-skeleton-key-${Math.random() + idx} `}
                    //   className=" bg-red-500/0 flex flex-col"
                    // >
                    //   <div className="h-[7rem]">
                    //     <Skeleton className="w-full h-full rounded-md" />
                    //   </div>
                    //   <div className="mt-3">
                    //     <LearnComponentSkeleton
                    //       skeletonNumber={Math.floor(Math.random() * 4) + 3}
                    //       parentClassName="p-0 mt-auto space-y-3"
                    //       skeletonClassName="m-0"
                    //     />
                    //   </div>
                    // </div>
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

      <div className="flex items-center justify-end gap-2 mt-2">
        <Button
          id="cancel-button-chatroom"
          variant="outline"
          size="sm"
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
