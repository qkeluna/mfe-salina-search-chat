/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/jsx-no-undef */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/providers/ThemeProvider';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { FILES_LIMIT, SortChatroom } from '@/lib/constants';
import { mainLang } from '@/lib/lang/mainLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import SortData from '@/components/customs/DropdownSort/SortData';
import ItemCard from '@/components/customs/ChatDashboard/ItemCard';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import Heading from '@/components/customs/Typography/Heading';
import { useChatroomProvider } from '@/components/customs/Wrappers/ChatroomProvider';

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
    openDeleteDialog,
    setOpenDeleteDialog,
    selectedChatrooms,
    refetch,
    setSelectedChatrooms,
    setIsBulkDelete,
  } = useChatDashboardStore();

  const { setShowDocumentChat, showAgentSidebar, activePdfID } = useMainStore([
    'setShowDocumentChat',
    'showAgentSidebar',
    'activePdfID',
  ]);

  const navigate = useNavigate();

  const { setCurrentFileId } = useFileStore();
  const { setCurrentRoomId } = useChatroomStore();
  const { setVideoLink, setShowChatroom } = transcribeStore([
    'setVideoLink',
    'setShowChatroom',
  ]);
  const { createChatRoom, deleteChatRoom } = bebotChatroomService();
  const {
    mutateAsync: createChatroomMutation,
    isLoading: isCreateChatroomLoading,
  } = useMutation(createChatRoom);
  const {
    mutateAsync: deleteChatroomMutation,
    isLoading: isDeleteChatroomLoading,
  } = useMutation(deleteChatRoom);

  const { theme } = useTheme();

  const deleteButtonRef = useRef<HTMLButtonElement | null>(null);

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

  const handleDeleteChatRoom = () => {
    const chatRoomIds = selectedChatrooms.join(',');
    deleteChatroomMutation(
      { chat_room_ids: chatRoomIds },
      {
        onSuccess: (response) => {
          if (refetch) {
            refetch();
          }
          setSelectedChatrooms([]);
          setIsBulkDelete(false);
          setOpenDeleteDialog(false);
          toast({
            variant: 'success',
            title: toastLang.success,
            description: response.message || 'Chatroom has been deleted',
          });
        },
        onError: (error: any) => {
          setOpenDeleteDialog(false);
          console.error(error);
        },
      },
    );
  };

  useEffect(() => {
    setTimeout(() => {
      if (deleteButtonRef.current) {
        deleteButtonRef.current.focus();
      }
    }, 0);
  }, [openDeleteDialog]);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  return (
    <div
      className={cn(
        'w-full space-y-[1rem] px-6 py-4 h-[92dvh] overflow-y-auto scrollbar min-w-0 text-text-paragraph',
        !isInChat && 'w-[350px] p-0 pt-2 space-y-[0.8rem]',
        (isInMakeWithAiVideo || isInSentence) &&
          'w-full p-0 pt-2 space-y-[0.8rem]',
      )}
    >
      <div
        className={cn(
          'flex items-center min-w-0 w-full px-3',
          isInChat && 'h-[2.5rem] px-0',
        )}
      >
        {isInChat ? (
          <div className="flex items-center justify-between gap-2 w-full">
            <Heading
              className="font-semibold line-clamp-1 break-before-all "
              level={4}
            >
              {activePdfID?.file?.file_name
                ? `${activePdfID?.file?.file_name}.${activePdfID?.file?.file_type}`
                : 'File Name'}
            </Heading>

            <div className="flex items-end gap-2">
              <Button
                id="new-chat-button-chatdocument"
                variant="secondary"
                childClass="flex !gap-1"
                className="py-1 px-4 h-8 font-semibold text-xs bg-button-new-chat hover:bg-button-new-chat/80"
                size="sm"
                icon={<PlusIcon height={14} width={14} color="white" />}
                onClick={() => {
                  createChatRoomFn({ file_id: fileIdFromParams! });
                }}
              >
                {mainLang.newChatButton}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="font-semibold text-sm">
              Chats with {fileName || activePdfID?.file?.file_name}
            </p>
            <FiX
              className="cursor-pointer"
              size={24}
              onClick={() => {
                setShowDocumentChat(false);
                setShowChatroom(false);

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
          'flex items-start justify-between w-full gap-2',
          !isInChat && 'px-3',
        )}
      >
        {isBulkDelete ? (
          <div className="bg-hover-dropdown flex items-center justify-between gap-2 rounded-md w-full text-text-paragraph">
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
              'flex justify-between w-full max-[615px]:flex-wrap max-[615px]:gap-3',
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
                  className="bg-background-main hover:bg-hover-main text-xs text-text-paragraph hover:text-text-paragraph border-stroke-main"
                  icon={<Icon.DeleteIcon className="h-3 w-3" />}
                  onClick={() => setIsBulkDelete(true)}
                >
                  Bulk Delete
                </Button>

                <SortData
                  selectTriggerClassName="font-medium min-w-0 bg-background-main text-text-paragraph border-stroke-main"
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
                      className="text-xs font-medium h-6 p-1 flex items-center gap-1 ml-2 hover:bg-hover-main hover:text-text-paragraph"
                      onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                    >
                      <Icon.SortIcon className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-auto" align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="agent-name-asc-item-document"
                        key="agent-name-asc"
                        textValue="agent-name-asc"
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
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
                        className={`cursor-pointer flex items-center gap-1 ${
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
                  className="text-xs font-medium h-6 p-1 flex items-center gap-1 hover:bg-hover-main hover:text-text-paragraph"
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
                  <MyChatsSkeleton />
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
            <Masonry gutter="1rem" className={`${!isInChat && 'px-3 py-2'}`}>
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
                      <MyChatsSkeleton />
                    </div>
                  );
                })}
            </Masonry>
          </ResponsiveMasonry>
        )
      )}

      <AlertDialog open={openDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              Delete Chat
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn('', theme !== 'light' && 'text-text-paragraph')}
            >
              This action cannot be undone. This will permanently delete this
              conversation from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-alert-button-chathome"
              variant="outline"
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-delete-button-chatdocument"
              ref={deleteButtonRef}
              disabled={isDeleteChatroomLoading}
              loading={isDeleteChatroomLoading}
              variant="default"
              onClick={() => {
                if (selectedChatrooms.length) {
                  handleDeleteChatRoom();
                }
              }}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </div>
  );
};

export default ChatWithDocumentChatrooms;
