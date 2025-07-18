/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useEffect, useMemo } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import useMediaQuery from '@/hooks/useMediaQuery';
import MakeWithAIContent from './MakeWithAIContent';
import MakeWithAiSidebar from './MakeWithAiSidebar';

/**
 * Render the dashboard for the Make With AI feature.
 * Fetches chat rooms and handles chat room creation based on the provided file ID.
 */
const MakeWithAiDashboard = () => {
  const { getInfiniteChatrooms, createChatRoom } = bebotChatroomService();
  const { getChatHistory } = chatHistoryService();
  const { setChatRoomId, chatRoomId, selectedAgent } = useMakeWithAiStore();
  const [searchParams] = useSearchParams();
  const { showMakeWithAiContent, setShowMakeWithAiContent, setShowPdfViewer } =
    useMainStore([
      'showMakeWithAiContent',
      'setShowMakeWithAiContent',
      'setShowDocumentChat',
      'setShowPdfViewer',
    ]);

  const fileId = searchParams.get('fileId');

  const isDesktop = useMediaQuery('(min-width: 1200px)');

  const { mutateAsync: createChatRoomMutation } = useMutation(createChatRoom);

  const { data: chatRoomData, isLoading: isChatroomLoading } =
    getInfiniteChatrooms({
      payload: { file_id: fileId!, used_in: 'make_with_ai' },
      enabled: true,
    });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  const handleCreateChatroom = async () => {
    try {
      const response = await createChatRoomMutation({
        file_id: fileId!,
        used_in: 'make_with_ai',
      });
      setChatRoomId(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const {
    data: chatHistory,
    isLoading: getChatHistoryDataLoading,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getChatHistory({
    payload: {
      chat_room_id: chatRoomId!,
      make_with_ai_agent_id: selectedAgent?._id,
      limit: 10,
    },
    enabled: !!chatRoomId,
  }); // Fetch chat history data with given parameters

  const getChatHistoryData = useMemo(() => {
    if (chatHistory) {
      return chatHistory.pages.flatMap((queryPage: any) => queryPage.data);
    }
    return [];
  }, [chatHistory]);

  useEffect(() => {
    if (!isChatroomLoading && chatRoomMemo.length === 0) {
      handleCreateChatroom();
    } else {
      setChatRoomId(chatRoomMemo[0]?._id);
    }
  }, [chatRoomMemo, isChatroomLoading]);

  useEffect(() => {
    setShowMakeWithAiContent(true);
  }, []);

  return (
    <div
      className={cn(
        'bg-nav-main rounded-lg grid grid-cols-[300px_minmax(0px,_1fr)_0px] text-text-paragraph gap-2',
        isDesktop && 'grid-cols-[350px_minmax(0px,_1fr)_0px]',
        !showMakeWithAiContent && 'grid grid-cols-[30px_minmax(0px,_1fr)_0px]',
        isDesktop &&
          !showMakeWithAiContent &&
          'grid-cols-[30px_minmax(0px,_1fr)_0px]',
      )}
    >
      <div
        className={cn(
          'relative w-[300px] bg-background-main rounded-lg',
          !showMakeWithAiContent && 'bg-hover-icon/50',
          isDesktop && 'w-[350px]',
        )}
      >
        <MakeWithAiSidebar
          chat={getChatHistoryData[0]}
          chatHistoryRefetch={getChatHistoryRefetch}
        />

        {!showMakeWithAiContent && (
          <div
            className="absolute top-[4.5rem] left-6 cursor-pointer w-fit rounded-full bg-input-and-foreground-main border border-stroke-card hover:shadow-md p-2 z-50"
            onClick={() => {
              setShowMakeWithAiContent(true);
              setShowPdfViewer(false);
            }}
          >
            <Icon.Back className="w-4 h-4 rotate-180" />
          </div>
        )}
      </div>
      <div
        className={cn(
          'z-0 rounded-lg',
          !showMakeWithAiContent &&
            'z-10 relative bg-input-and-foreground-main',
        )}
      >
        <MakeWithAIContent
          getChatHistoryData={getChatHistoryData}
          getChatHistoryDataLoading={getChatHistoryDataLoading}
          getChatHistoryDataRefetching={getChatHistoryDataRefetching}
          getChatHistoryRefetch={getChatHistoryRefetch}
        />
      </div>
    </div>
  );
};

export default MakeWithAiDashboard;
