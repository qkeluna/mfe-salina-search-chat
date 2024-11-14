/* eslint-disable import/order */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef } from 'react';
import LazyLoader from '../../AnimatedLoader/LazyLoader';
import { Flex } from '../../Wrappers';
import InstructChatCard from './InstructChatCard';

const InstructHistoryModal = () => {
  const containerRef = useRef(null);
  const {
    chat: chatDetails,
    setChat,
    setIsLoading,
    buboyResponse,
  } = useChatStore(['chat', 'setChat', 'setIsLoading', 'buboyResponse']);
  const { getMessageThread } = messageThreadService();
  const { threadId } = useAgentListStore(['threadId']);

  const {
    data: infiniteQueryData,
    isLoading: getChatHistoryDataLoading,
    // fetchNextPage: getChatHistoryNextPage,
    // hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getMessageThread({
    chat_thread_id: threadId,
    sort: 'date-created-desc',
    limit: 100,
    page: 1,
  });

  useEffect(() => {
    setIsLoading(getChatHistoryDataLoading);
  }, [getChatHistoryDataLoading, setIsLoading]);

  const getChatHistoryData = useMemo(() => {
    if (infiniteQueryData) {
      const data = infiniteQueryData.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      return data
        ?.map((chatHistory, index) => {
          return {
            ...chatHistory,
            index,
          };
        })
        .filter((chatHistory) => chatHistory.role !== 'user');
      // .sort((a, b) => {
      //   const dateComparison =
      //     new Date(b.date_created).getTime() -
      //     new Date(a.date_created).getTime();

      //   if (dateComparison === 0) {
      //     return b.index - a.index;
      //   }

      //   return dateComparison;
      // });
    }
    return [];
  }, [infiniteQueryData]);

  useEffect(() => {
    if (
      getChatHistoryData[0]?.content !== buboyResponse &&
      buboyResponse !== ''
    )
      getChatHistoryRefetch();
  }, [getChatHistoryData]);

  useEffect(() => {
    setChat({
      ...chatDetails,
      buboyChatJoinedTextResponse: getChatHistoryData[0]?.content!,
    });
  }, [getChatHistoryData]);

  return (
    <Flex
      ref={containerRef}
      className="flex-col h-[calc(100vh-273px)] break-words whitespace-pre-line w-full overflow-auto gap-4  scrollbar"
    >
      {getChatHistoryDataLoading || getChatHistoryDataRefetching ? (
        <div className="h-[10rem] bg-red-500/0 w-full">
          <LazyLoader />
        </div>
      ) : (
        getChatHistoryData.map((chat) => {
          return (
            <InstructChatCard
              key={chat._id}
              chat={chat}
              refetch={getChatHistoryRefetch}
            />
          );
        })
      )}
    </Flex>
  );
};

export default InstructHistoryModal;
