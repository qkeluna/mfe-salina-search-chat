/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import defaultAvatar from '@/assets/defaultAvatar.png';
import { DownloadOutlinedThin, ProfileAvatar } from '@/assets/icons';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CONFIG } from '@/config/config';
import { markDownElements } from '@/hooks/useMarkDown';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { FileItem, IChat } from '@/lib/typings/IBebotChatHistory';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { Icon } from '@iconify/react';
import { EyeIcon } from 'lucide-react';
import { useRef } from 'react';
import { Img } from 'react-image';
import ReactMarkdown from 'react-markdown';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import remarkGfm from 'remark-gfm';
import ChatActions from './ChatActions';
import FileCard from '../../Chat/FileCard';
import LazyLoader from '../../AnimatedLoader/LazyLoader';

interface Props {
  chat?: IChat;
  message?: string;
  custom?: {
    name: any;
    position: string;
    avatar?: string;
    file?: File;
    blink?: boolean;
  };
  refetch?: () => void;
  welcomeMessage?: boolean;
}

const ChatCard = ({
  message,
  chat,
  custom,
  refetch,
  welcomeMessage,
}: Props) => {
  const currentRef = useRef<HTMLDivElement>(null);
  const isUser = chat?.role === 'user' || custom?.position === 'right';

  const { chat: chatDetails } = useChatStore(['chat']);
  // const { fileList, setFileList } = useFileStore();
  const { user } = useAuthStore();
  const { pathname } = useLocation();
  const sharedMessages = pathname.includes('/messages');

  const file = chat?.files?.[0];
  const selectedFile: FileItem = {
    ...file,
    file_name: custom?.file ? custom.file.name! : file?.file_name!,
    file_size: custom?.file ? custom.file.size! : file?.file_size!,
    file_type: custom?.file ? custom.file.type! : file?.file_type!,
  };

  const cardName = custom?.name
    ? custom.name
    : isUser
      ? ellipseText(user?.username || '', 20)
      : chat?.agent?.agent_name || 'Assistant';

  const handleDownload = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = chat?._id!; // You can set a default file name if not provided
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      id={`message-${chat?._id}`}
      key={`chat-${chat?._id}`}
      className={`${
        isUser
          ? 'items-end self-end max-w-[500px]'
          : 'items-start self-start max-w-[600px] mt-8'
      } flex w-fit  flex-col max-md:max-w-[300px]`}
    >
      <div
        className={`${
          isUser ? ' justify-end' : ' justify-start'
        } flex items-center gap-2 p-2`}
        title="test"
      >
        {!isUser && (
          <Avatar className="w-8 h-8">
            <span className="inner-shadow-avatar">
              <AvatarImage
                src={custom?.avatar ? custom?.avatar : defaultAvatar}
              />
            </span>
            <AvatarFallback className="flex items-center justify-center w-full bg-white border border-black/30">
              <Icon icon="svg-spinners:3-dots-fade" />
            </AvatarFallback>
          </Avatar>
        )}
        <div className="text-text-paragraph text-sm font-medium max-w-[300px] truncate">
          {cardName}
        </div>
        {isUser && (
          <Avatar className="!border-0 w-10 h-10">
            <AvatarImage
              src={`${CONFIG.API_URL}${user?.profile_image}` || ''}
              alt="user"
            />
            <AvatarFallback>
              <ProfileAvatar className="w-8" />
            </AvatarFallback>
          </Avatar>
        )}
      </div>
      <div className="flex items-center w-full gap-2">
        <div
          className={cn(
            'flex w-full max-w-[560px] flex-col gap-4 rounded-md p-4',
            isUser
              ? file
                ? 'items-end self-end bg-transparent ml-10'
                : 'items-end self-end bg-user-chat ml-10'
              : 'items-start self-start mr-10',
          )}
        >
          {message === '' && !isUser && (
            <div className="w-[30vw]">
              <LazyLoader />
            </div>
          )}
          {(message || chat?.image_url || file) && (
            <div
              ref={currentRef}
              className="w-full break-words truncate whitespace-normal"
            >
              <ReactMarkdown
                children={message as string}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  id: chat?._id,
                  classCondition: isUser,
                })}
              />
              {chat?.image_url ? (
                <>
                  <div
                    className="relative cursor-pointer group w-fit"
                    // onClick={() => {
                    //   // setImageModalOpen(true);
                    //   // setPreviewImageUrl(imageUrl as string);
                    // }}
                  >
                    <Img
                      src={chat?.image_url as string}
                      decode={false}
                      loader={
                        <div className="h-[300px] w-[300px] flex items-center justify-center border border-solid border-gray-500" />
                      }
                      unloader={<img src="error.jpg" alt="Error" />}
                      height={300}
                      width={300}
                      className="mb-4 group-hover:brightness-75"
                    />
                    <div className="h-[300px] w-[300px] flex items-center justify-center absolute top-0 gap-2 opacity-0 group-hover:opacity-100">
                      <EyeIcon className="text-xs text-white" />
                      <span className="text-xs text-white">Preview</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-4">
                    {/* <Button
                      variant="outline"
                      // onClick={() => {
                      //   setUseImageGenerator(true);
                      //   if (setMessages && handleQuery) {
                      //     setMessages((prev) => [
                      //       ...prev,
                      //       {
                      //         id: prev.length.toString(),
                      //         message: userChat || '',
                      //         type: 'user',
                      //         feedback: null,
                      //       },
                      //     ]);
                      //     handleQuery(
                      //       '',
                      //       currentRoomId as string,
                      //       true,
                      //       undefined,
                      //       userChat,
                      //     );
                      //   }
                      // }}
                    >
                      <SyncOutlined className="text-base text-black" />
                    </Button> */}
                    <Button
                      id="download-button-chatcard"
                      variant="outline"
                      onClick={() => handleDownload(chat.image_url || '')}
                    >
                      <DownloadOutlinedThin className="text-base text-black" />
                    </Button>
                  </div>
                </>
              ) : null}

              {file && isUser && (
                <FileCard file={selectedFile} refetch={false} />
              )}
              {!chatDetails.botIsTyping && !sharedMessages && (
                <ChatActions
                  chatId={chat?._id!}
                  innerText={currentRef?.current?.innerText}
                  refetch={refetch}
                  welcomeMessage={welcomeMessage}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatCard;
