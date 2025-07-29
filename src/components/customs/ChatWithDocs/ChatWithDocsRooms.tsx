import { IChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import { InfiniteData } from 'react-query';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import ChatWithDocumentChatrooms from './ChatWithDocumentChatrooms';
import ChatWithDocumentHeader from './ChatWithDocumentHeader';

interface Props {
  chatRoomData: InfiniteData<IChatRoomResponsePayload> | undefined;
  chatRoomRefetch: () => void;
}

const ChatWithDocsRooms = ({ chatRoomData, chatRoomRefetch }: Props) => {
  const { pathname } = useLocation();
  const isInChat = pathname.includes('/document/chat');
  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  return (
    <div className="relative h-full w-full rounded-lg p-0">
      <div className="flex h-[37px] w-full select-none items-center justify-between rounded-t-lg border-b border-hover-main bg-background-main text-text-paragraph">
        <ChatWithDocumentHeader
          chatRoomData={chatRoomData}
          chatRoomRefetch={chatRoomRefetch}
        />
      </div>

      <div className="h-[calc(100vh-68px)]">
        {isInChat && !chatroomIdFromParams ? (
          <ChatWithDocumentChatrooms />
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default ChatWithDocsRooms;
