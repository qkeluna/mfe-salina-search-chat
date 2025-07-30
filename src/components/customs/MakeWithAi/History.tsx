/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-underscore-dangle */
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { useRef } from 'react';
import { Flex } from '../Wrappers';
import HistoryChatCard from './HistoryChatCard';

interface Props {
  chat: IChat;
  isChatHistoryLoading: boolean;
  chatHistoryRefetch: () => void;
}

/**
 * Render the chat history, displaying a loading indicator or the chat card based on the loading state.
 *
 * @param {IChat} chat - The chat object containing messages and metadata.
 * @param {boolean} isChatHistoryLoading - Indicates if the chat history is currently loading.
 * @param {function} chatHistoryRefetch - Function to trigger a refetch of the chat history.
 */
const History = ({ chat, isChatHistoryLoading, chatHistoryRefetch }: Props) => {
  const containerRef = useRef(null);

  return (
    <Flex
      ref={containerRef}
      className="h-[calc(100vh-108px)] break-words pl-4 pr-3"
    >
      {isChatHistoryLoading ? (
        <div className="w-full bg-red-500/0">
          <LazyLoader />
        </div>
      ) : (
        <HistoryChatCard chat={chat} refetch={chatHistoryRefetch} />
      )}
    </Flex>
  );
};

export default History;
