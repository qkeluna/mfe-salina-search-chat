import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import ChatWithDocumentChatrooms from './ChatWithDocumentChatrooms';

const ChatWithDocsRooms = () => {
  const { pathname } = useLocation();
  const isInChat = pathname.includes('/document/chat');
  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  return (
    <div className="w-full rounded-lg p-0">
      {isInChat && !chatroomIdFromParams ? (
        <ChatWithDocumentChatrooms />
      ) : (
        <Outlet />
      )}
    </div>
  );
};

export default ChatWithDocsRooms;
