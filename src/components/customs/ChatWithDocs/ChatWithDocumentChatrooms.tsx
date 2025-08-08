/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/jsx-no-undef */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
import SortData from '@/components/customs/DropdownSort/SortData';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import Heading from '@/components/customs/Typography/Heading';
import { useChatroomProvider } from '@/components/customs/Wrappers/ChatroomProvider';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { FILES_LIMIT, SortChatroom } from '@/lib/constants';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { mainLang } from '@/lib/lang/mainLang';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { ArrowUpWideNarrow, PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import DeleteModal from '../ChatDashboard/DeleteModal';

type Props = {
  chatDrawer?: boolean;
  fileName?: string;
};

const ChatWithDocumentChatrooms = ({ chatDrawer, fileName }: Props) => {
  const {
    sort,
    setSort,
    chatRoomMemo,
    chatRoomRefetch,
    isLoadingChatroom,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    getNextPageNumber,
  } = useChatroomProvider();

  const {
    isBulkDelete,
    setOpenDeleteDialog,
    selectedChatrooms,
    setSelectedChatrooms,
    setIsBulkDelete,
  } = useChatDashboardStore();

  const { setShowDocumentChat, showAgentSidebar, activePdfID, setActiveIcon } =
    useMainStore([
      'setShowDocumentChat',
      'showAgentSidebar',
      'activePdfID',
      'setActiveIcon',
    ]);

  const navigate = useNavigate();

  const { setCurrentFileId } = useFileStore();
  const { setCurrentRoomId } = useChatroomStore();
  const { setVideoLink, setShowChatroom } = transcribeStore([
    'setVideoLink',
    'setShowChatroom',
  ]);
  const { createChatRoom } = bebotChatroomService();
  const {
    mutateAsync: createChatroomMutation,
    isLoading: isCreateChatroomLoading,
  } = useMutation(createChatRoom);

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const { pathname } = useLocation();
  const isInChat = pathname.includes('document/chat');
  const isInMakeWithAiVideo = pathname.includes('transcriptions/makewithai');
  const isInSentence = pathname.includes('transcriptions/sentence');

  const columnsCount = isInChat ? 2 : 1;
  const columnsCountChat = isInChat && !showAgentSidebar ? 3 : 2;

  const breakpoints = isInChat
    ? {
        350: 1,
        750: columnsCount,
        1240: columnsCountChat,
      }
    : {
        350: 1,
        750: 1,
        1240: 1,
      };

  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();

  const fileIdFromParams = searchParams.get('fileId');

  const createChatRoomFn = async ({ file_id }: { file_id?: string }) => {
    const payload = {
      file_id,
    };

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.data;

      setCurrentRoomId(roomId);
      setCurrentFileId(file_id!);

      if (chatDrawer) {
        setSearchParams(
          (prev) => {
            prev.set('rid', `${roomId}`);
            // prev.set('formFieldThickness', `${value}${widthUnitValue}`);
            return prev;
          },
          { replace: true },
        );

        chatRoomRefetch();
      } else {
        navigate(`${pathname}?rid=${roomId}&fileId=${file_id}`, {
          replace: true,
          state: { prevPath: pathname, prevPathName: pathname },
        });
      }

      chatRoomRefetch();

      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  return (
    <div
      className={cn(
        'scrollbar h-full w-full min-w-0 space-y-[1rem] overflow-y-auto rounded-lg bg-background-main px-6 py-4 text-text-paragraph',
        !isInChat && 'w-full space-y-[0.8rem] px-0 pt-6',
        (isInMakeWithAiVideo || isInSentence) &&
          'w-full space-y-[0.8rem] p-0 pt-2',
      )}
    >
      <div
        className={cn(
          'flex w-full min-w-0 items-center px-6',
          isInChat && 'h-[2.5rem] px-0',
        )}
      >
        {isInChat ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Heading
              className="line-clamp-1 break-before-all font-semibold"
              level={4}
            >
              {activePdfID?.file?.file_name
                ? `${activePdfID?.file?.file_name}`
                : 'File Name'}
            </Heading>

            <div className="flex items-end gap-2">
              <Button
                id="new-chat-button-chatdocument"
                variant="secondary"
                childClass="flex !gap-1"
                className="h-8 bg-button-new-chat px-4 py-1 text-xs font-semibold hover:bg-button-new-chat/80"
                size="sm"
                icon={<PlusIcon height={14} width={14} color="white" />}
                loading={isCreateChatroomLoading}
                onClick={() => {
                  createChatRoomFn({ file_id: fileIdFromParams! });
                }}
              >
                {mainLang.newChatButton}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between gap-2">
            <h3
              className="text-xl font-semibold"
              title={fileName || activePdfID?.file?.file_name}
            >
              Chats with{' '}
              {ellipseText(fileName || activePdfID?.file?.file_name, 15)}
            </h3>
            <FiX
              className="cursor-pointer"
              size={24}
              onClick={() => {
                setShowDocumentChat(false);
                setShowChatroom(false);
                setActiveIcon([]);

                if (!isInChat) {
                  window.dispatchEvent(new Event('closeChatDrawer'));
                }
              }}
            />
          </div>
        )}
      </div>

      <div
        className={cn(
          'flex w-full items-start justify-between gap-2',
          !isInChat && 'px-6',
        )}
      >
        {isBulkDelete ? (
          <div className="flex w-full items-center justify-between gap-2 rounded-md bg-hover-dropdown text-text-paragraph">
            <div className="flex items-center gap-2">
              <Button
                id="close-button-document"
                variant="ghost"
                onClick={() => {
                  setIsBulkDelete(false);
                  setSelectedChatrooms([]);
                }}
              >
                <Icon.Close className="h-3 w-4 text-text-paragraph" />
              </Button>
              <span>
                {selectedChatrooms.length} Chat
                {selectedChatrooms.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <Button
              id="delete-button-document"
              variant="ghost"
              onClick={() => setOpenDeleteDialog(true)}
              disabled={selectedChatrooms.length === 0}
            >
              <Icon.DeleteIcon className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              'flex w-full justify-between max-[615px]:flex-wrap max-[615px]:gap-3',
              !isInChat && 'items-center pb-1',
            )}
          >
            <div className="w-full">
              <Searchbar
                className={cn('max-[615px]:w-full', !isInChat && 'w-[95%]')}
              />
            </div>
            {isInChat ? (
              <div className="flex items-center justify-end gap-2">
                <Button
                  id="bulk-delete-button-document"
                  variant="outline"
                  className="border-stroke-main bg-input-field text-xs text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                  icon={<Icon.DeleteIcon className="h-3 w-3" />}
                  onClick={() => setIsBulkDelete(true)}
                >
                  Bulk Delete
                </Button>

                <SortData
                  selectTriggerClassName="font-medium min-w-0 bg-input-field text-text-paragraph border-stroke-main"
                  setSort={setSort}
                  sortItems={SortChatroom}
                />
              </div>
            ) : (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      data-testid="sort-button"
                      variant="ghost"
                      className="ml-2 flex h-6 items-center gap-1 p-1 text-xs font-medium hover:bg-hover-main hover:text-text-paragraph"
                      onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                    >
                      <ArrowUpWideNarrow className="size-5 text-icon-main" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-auto" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="agent-name-asc-item-document"
                        key="agent-name-asc"
                        textValue="agent-name-asc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'agent-name-asc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => {
                          setSort('agent-name-asc');
                          chatRoomRefetch();
                        }}
                      >
                        A - Z
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="agent-name-desc-item-document"
                        key="agent-name-desc"
                        textValue="agent-name-desc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'agent-name-desc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => {
                          setSort('agent-name-desc');
                          chatRoomRefetch();
                        }}
                      >
                        Z - A
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="date-created-desc-item-document"
                        key="date-created-desc"
                        textValue="date-created-desc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'date-created-desc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => {
                          setSort('date-created-desc');
                          chatRoomRefetch();
                        }}
                      >
                        Latest
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="date-created-asc-item-document"
                        key="date-created-asc"
                        textValue="date-created-asc"
                        className={`flex cursor-pointer items-center gap-1 ${
                          sort === 'date-created-asc' ? 'bg-hover-main' : ''
                        }`}
                        onClick={() => {
                          setSort('date-created-asc');
                          chatRoomRefetch();
                        }}
                      >
                        Oldest
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                {/* Create button */}
                <Button
                  id="add-chatroom-button-document"
                  variant="ghost"
                  className="flex h-6 items-center gap-1 p-1 text-xs font-medium hover:bg-hover-main hover:text-text-paragraph"
                  disabled={isCreateChatroomLoading}
                  loading={isCreateChatroomLoading}
                  onClick={() =>
                    createChatRoomFn({ file_id: fileIdFromParams! })
                  }
                  icon={
                    <PlusIcon
                      width={24}
                      height={24}
                      className="text-icon-main"
                    />
                  }
                />
              </>
            )}
          </div>
        )}
      </div>

      {isLoadingChatroom || (isRefetching && !isFetchingNextPage) ? (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={breakpoints}
        >
          <Masonry gutter="1rem" className="">
            {Array.from({
              length: Math.min(chatRoomMemo.length || FILES_LIMIT, FILES_LIMIT),
            }).map((_, idx) => {
              return (
                <div
                  key={`chats-skeleton-key-${Math.random() + idx} `}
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
        chatRoomMemo.length !== 0 &&
        !isLoadingChatroom && (
          <ResponsiveMasonry
            className={cn(
              'w-full',
              !isInChat && 'border-t border-stroke-card pt-2',
            )}
            columnsCountBreakPoints={breakpoints}
          >
            <Masonry gutter="1rem" className={`${!isInChat && 'px-6 py-2'}`}>
              {chatRoomMemo.map((item) => {
                return (
                  <div
                    key={`chatroom-key-inside-chat-${item._id}`}
                    onClick={() => {
                      setShowDocumentChat(true);
                    }}
                  >
                    <ItemCard
                      name={item.title!}
                      description={item.description!}
                      date_created={item.date_updated}
                      id={item._id}
                      refetchChatRooms={chatRoomRefetch}
                    />
                  </div>
                );
              })}

              {isFetchingNextPage &&
                Array.from({
                  length: getNextPageNumber,
                }).map((_, idx) => {
                  return (
                    <div
                      key={`chat-skeleton-key-next-page-${Math.random() + idx} `}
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
        )
      )}

      <DeleteModal />

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </div>
  );
};

export default ChatWithDocumentChatrooms;
