/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
// import { mainStore } from '@/zustand/stores/mainStore';
// import { useFileStore } from '@/zustand/stores/fileStore';
import useDebounceHandler from '@/hooks/useDebounceHandler';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import SingleChatForModal from './SingleChatForModal';

type Props = {
  fileId: string;
  processId: string;
  fileType: string;
};

const ViewChatsModal = ({ fileId, processId, fileType }: Props) => {
  const navigate = useNavigate();
  const { getInfiniteChatrooms } = bebotChatroomService();
  const {
    closeModal,
    setShowPdfViewer,
    setShowActivitySidebar,
    setShowFilesSidebar,
  } = useMainStore([
    'setShowPdfViewer',
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'closeModal',
  ]);
  const { setCurrentRoomId } = useChatroomStore();
  const { setCurrentFileId } = useFileStore();

  const { setVideoLink } = transcribeStore(['setVideoLink']);

  const [filterChat, setFilterChat] = useState('');

  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

  const createChatRoomFn = async ({
    process_id,
    file_id,
  }: {
    process_id?: string;
    file_id?: string;
  }) => {
    let payload: any;

    if (process_id) {
      payload = {
        transcription_id: process_id,
      };
    } else {
      payload = {
        file_id,
      };
    }

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.chat_room_id;

      closeModal();
      setCurrentRoomId(roomId);
      setCurrentFileId(fileId!);

      if (videoFiles.includes(fileType)) {
        setShowPdfViewer(false);
        setShowFilesSidebar(false);
        setShowActivitySidebar(true);
        navigate(`${MAIN_ROUTES.CHAT}?rid=${roomId}&file=${file_id}`);
      } else {
        navigate(
          `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${file_id}&rid=${roomId}`,
          {
            replace: true,
            // state: { prevPath: pathname, prevPathName: pathname },
          }
        );
      }

      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };

  const {
    data: chatRoomData,
    isLoading: isChatroomsLoading,
    fetchNextPage: chatroomsFetchNextPage,
    hasNextPage: chatroomsHasNextPage,
    refetch: isRefetchingChatrooms,
  } = getInfiniteChatrooms({
    payload: { file_id: fileId, title: filterChat!, limit: 10 },
    enabled: true,
  });

  const { ref: bottomRef, inView: bottomInview } = useInView({
    threshold: 0,
  });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  //   { sort, title: searchTitle }
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setFilterChat(value);
  };

  const debounceHandler = useDebounceHandler({ handleInputChange });

  useEffect(() => {
    if (chatroomsHasNextPage && bottomInview && !isRefetchingChatrooms) {
      chatroomsFetchNextPage();
    }
  }, [bottomInview]);

  return (
    <div>
      <h1 className="text-[1.5rem] font-semibold mb-3">Chats</h1>
      <div className="pr-4">
        <Input
          id="search-chat-input-viewchats"
          className=""
          onChange={debounceHandler}
          type="text"
          placeholder="Search Chat"
        />

        <Button
          id="create-chatroom-button-modal"
          variant="secondary"
          className={cn(
            'mt-4 disabled:opacity-1 bg-button-new-chat',
            isCreatingChatroom && 'pointer-events-none'
          )}
          loading={isCreatingChatroom}
          // disabled
          icon={<PlusIcon height={14} width={14} color="white" />}
          onClick={() => {
            createChatRoomFn({ file_id: fileId, process_id: processId });
          }}
        >
          New Chat
        </Button>
      </div>

      {isChatroomsLoading && (
        <div className="min-h-[5rem] flex justify-center items-center">
          <AnimatedLoader className="!me-0 text-text-paragraph" />
        </div>
      )}

      {!isChatroomsLoading && chatRoomMemo.length === 0 && (
        <div className="min-h-[5rem] flex justify-center items-center">
          No Chats Available
        </div>
      )}

      <div className="scrollbar max-h-[21rem] min-h-[5rem] mt-4 space-y-2 pr-4">
        {chatRoomMemo.map((chatRoom, index) => {
          return (
            <div
              className={cn('', isCreatingChatroom && 'pointer-events-none')}
              key={`my-files-view-chatrooms-${chatRoom._id}`}
              ref={index === chatRoomMemo.length - 1 ? bottomRef : null}
            >
              <SingleChatForModal
                chatRoomId={chatRoom._id}
                fileId={
                  typeof chatRoom.file_id === 'string'
                    ? chatRoom.file_id!
                    : chatRoom.file_id?.[0]?.file_id!
                }
                // processId={chatRoom.transcription_id!}
                // fileType={chatRoom?.files?.[0]?.file_type}
                name={chatRoom.title!}
                description={chatRoom.description!}
                dateCreated={chatRoom.date_created}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ViewChatsModal;
