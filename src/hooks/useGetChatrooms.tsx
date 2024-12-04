import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

const useGetChatrooms = () => {
  const { pathname } = useLocation();
  const isInMakeWithAIChat = pathname.includes('/transcriptions/makewithai');
  const [searchParams] = useSearchParams();

  const searchQueryFromParams = searchParams.get('query');

  const fileIdFromParams = searchParams.get('fileId');

  const { getInfiniteChatrooms } = bebotChatroomService();

  const [sort, setSort] = useState('date-updated-desc');

  const {
    data: chatRoomData,
    isLoading: isLoadingChatroom,
    fetchNextPage,
    hasNextPage,
    refetch: chatRoomRefetch,
    isError: isErrorChatHistory,
    isRefetching,
    isFetchingNextPage,
  } = getInfiniteChatrooms({
    payload: {
      title: searchQueryFromParams || '',
      sort,
      file_id: fileIdFromParams || '',
      limit: isInMakeWithAIChat ? 9 : 3,
      page: 1,
    },
    enabled: !!fileIdFromParams,
  });

  const chatRoomMemo = useMemo(() => {
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  const getNextPageNumber = useMemo(() => {
    const currentPage = chatRoomData?.pages[0].meta.pagination.current_page;
    const totalPages = chatRoomData?.pages[0].meta.pagination.total_pages;

    if (!currentPage || !totalPages) return 0;

    if (currentPage < totalPages) return currentPage + 1;

    return currentPage;
  }, [chatRoomData]);

  return {
    chatRoomData,
    refetch: chatRoomRefetch,
    isErrorChatHistory,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isLoadingChatroom,
    getNextPageNumber,
    chatRoomMemo,
    setSort,
    sort,
    isRefetching,
  };
};

export default useGetChatrooms;
