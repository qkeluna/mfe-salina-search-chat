import { IChatroomSchema } from '@/lib/typings/IBebotFolder';
import React, { createContext, useContext, useMemo } from 'react';

type ChatroomContextType = {
  chatRoomMemo: IChatroomSchema[];
  chatRoomRefetch: () => void;
  fetchNextPage: () => void;
  hasNextPage: boolean | undefined;
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  isLoadingChatroom: boolean;
  getNextPageNumber: number;
};

const ChatroomContext = createContext<ChatroomContextType | null>(null);

const ChatroomProvider = ({
  children,
  chatRoomMemo,
  sort,
  setSort,
  isLoadingChatroom,
  chatRoomRefetch,
  fetchNextPage,
  hasNextPage,
  isRefetching,
  isFetchingNextPage,
  getNextPageNumber,
}: React.PropsWithChildren & ChatroomContextType) => {
  const contextValue = useMemo(
    () => ({
      chatRoomMemo,
      chatRoomRefetch,
      sort,
      setSort,
      isLoadingChatroom,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      isRefetching,
      getNextPageNumber,
    }),
    [chatRoomMemo],
  );

  return (
    <ChatroomContext.Provider value={contextValue}>
      {children}
    </ChatroomContext.Provider>
  );
};

export default ChatroomProvider;

export const useChatroomProvider = () => {
  const context = useContext(ChatroomContext);
  if (!context) {
    throw new Error('useSessionsContext must be used inside SessionProvider');
  }
  return context;
};
