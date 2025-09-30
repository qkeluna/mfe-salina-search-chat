/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
// import { mainStore } from '@/zustand/stores/mainStore';
// import { useFileStore } from '@/zustand/stores/fileStore';
import useDebounceHandler from '@/hooks/useDebounceHandler';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { PlusIcon } from 'lucide-react';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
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

      const roomId = response.data;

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
          },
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
      <h2 className="mb-4 text-[20px] font-semibold leading-[32px]">Chats</h2>
      <div className="flex flex-col gap-4">
        <Input
          id="search-chat-input-viewchats"
          onChange={debounceHandler}
          type="text"
          placeholder="Search Chat"
          className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
        />

        <Button
          id="create-chatroom-button-modal"
          className="w-fit bg-accent-main px-3 py-1.5 text-sm font-medium"
          loading={isCreatingChatroom}
          disabled={isCreatingChatroom}
          icon={<PlusIcon height={14} width={14} color="white" />}
          onClick={() => {
            createChatRoomFn({ file_id: fileId, process_id: processId });
          }}
        >
          New Chat
        </Button>
      </div>

      {isChatroomsLoading && (
        <div className="flex min-h-[5rem] items-center justify-center">
          <AnimatedLoader className="!me-0 text-text-paragraph" />
        </div>
      )}

      {!isChatroomsLoading && chatRoomMemo.length === 0 && (
        <div className="flex min-h-[5rem] items-center justify-center">
          No Chats Available
        </div>
      )}

      <div className="scrollbar -ml-1 mt-4 max-h-[21rem] min-h-[5rem] space-y-2">
        {chatRoomMemo.map((chatRoom, index) => {
          return (
            <CardHoverWrapper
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
            </CardHoverWrapper>
          );
        })}
      </div>
    </div>
  );
};

export default ViewChatsModal;
