/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Checkbox } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getUserAvatar } from '@/lib/helpers/getUserAvatar';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import {
  FileItem,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { DateTime } from 'luxon';
import { useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CustomCode from '../CustomElements/CustomCode';
import FileCard from './FileCard';
import MessageActions from './MessageActions';

interface Props {
  message: string;
  file?: FileItem[];
  isBotTyping?: boolean;
  id: string;
  handleDeleteChat?: (payload: IDeleteChatRequestPayload) => void;
  feedback?: boolean | null;
  handleChatFeedback?: (payload: IChatFeedbackRequestPayload) => void;
  isShare?: boolean;
  createdDate?: string;
  isLoading: boolean;
  isMultiple?: boolean;
  multipleFiles?: any;
  pairIndex?: number;
  isDeleting?: boolean;
  inTranscriptChat?: boolean;
  messagePair?: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
  isFileAttachmentQuery?: boolean;
}

const UserChat = ({
  message,
  file,
  handleDeleteChat,
  feedback,
  handleChatFeedback,
  isShare,
  id,
  createdDate,
  isLoading,
  pairIndex,
  isBotTyping,
  isDeleting,
  messagePair,
  isFileAttachmentQuery,
}: Props) => {
  const { user, salinaToken } = useAuthStore();
  const currentRef = useRef<HTMLDivElement>(null);
  const { share } = useMainStore(['share']);
  const { setSelectedChatIds, selectedChatIds } = useChatroomStore();

  const [currentProgressFromChild, setCurrentProgressFromChild] =
    useState<number>(0);

  // const visible = useRef<null | boolean>(null);

  // const { pathname } = useLocation();
  // const makewithairoute = pathname.includes('makewithai');
  // const makewithaidocs = pathname.includes('document');
  // const isInDocument = pathname.includes('document/chat');

  const imageUrl = useMemo(() => {
    return getUserAvatar(user.profile_image, salinaToken.access_token);
  }, [user.profile_image, salinaToken.access_token]);

  const relativeDateCreated = formatTimeAgoCompact(createdDate || '');

  const duration = DateTime.now().diff(
    DateTime.fromFormat(createdDate || '', 'yyyy-MM-dd HH:mm:ss').plus({
      hour: 8,
    }),
    'days',
  ).days;

  const isConsecutive = messagePair?.some((pair) => {
    const messageIndex = pair.user.findIndex((msg) => msg.id === id);
    return messageIndex > 0;
  });

  const showUserCard =
    (file && file.length === 1 && file[0].status === 'Done') ||
    currentProgressFromChild === 100 ||
    !file;

  return (
    <div
      className={cn(
        'flex items-center gap-10',
        share.isShareMode ? 'justify-between' : 'justify-end',
        showUserCard && 'mb-4',
      )}
    >
      {share.isShareMode && (
        <Checkbox
          checked={selectedChatIds.includes(id)}
          className="mt-2"
          disabled={isDeleting}
          onCheckedChange={(checked) => {
            if (checked) {
              if (selectedChatIds) {
                setSelectedChatIds([...selectedChatIds, id]);
              } else {
                setSelectedChatIds([id]);
              }
            } else if (selectedChatIds && !checked) {
              const filteredArray = selectedChatIds.filter(
                (item) => item !== id,
              );
              setSelectedChatIds(filteredArray);
            } else {
              setSelectedChatIds([]);
            }
          }}
        />
      )}

      <div
        className={cn(
          'flex flex-col items-end gap-2 w-full',
          // isInDocument && 'w-full min-[1190px]:w-[24rem]',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2',
            (isFileAttachmentQuery || isConsecutive) && 'hidden',
          )}
        >
          <span className="text-text-paragraph text-[0.938rem] leading-7 font-medium ">
            {ellipseText(user?.username || '', 20)}
          </span>
          <Avatar className="!border-0">
            <AvatarImage src={imageUrl} alt="user" />
            <AvatarFallback>
              <Icon.ProfileAvatar className="w-8" />
            </AvatarFallback>
          </Avatar>
        </div>
        <div
          className={cn(
            'flex flex-col items-end gap-1 w-full',
            showUserCard && 'mb-4',
          )}
        >
          <div
            className={cn(
              'bg-single-folder min-w-full w-full text-left px-4 hidden py-2 rounded-lg text-[0.938rem] leading-7 text-text-paragraph mb-2',
              showUserCard && 'block',
              // (isProgressVisible === false || !file) && 'block',
              // (!isProgressVisible || isProgressVisible === null) && 'hidden',
              // file && 'bg-transparent px-0 py-0 mb-0',
              // makewithairoute &&
              //   !makewithaidocs &&
              //   'min-w-0 w-full relative xl:max-w-[320px] max-w-[260px]',
            )}
          >
            <div ref={currentRef}>
              <ReactMarkdown
                children={message}
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children, ...props }) => (
                    <h1
                      className="text-4xl font-extrabold tracking-tight lg:text-5xl"
                      {...props}
                    >
                      {children}
                    </h1>
                  ),
                  h2: ({ children, ...props }) => (
                    <h2
                      className="pb-2 text-3xl font-semibold tracking-tight first:mt-0"
                      {...props}
                    >
                      {children}
                    </h2>
                  ),
                  h3: ({ children, ...props }) => (
                    <h3
                      className="text-2xl font-semibold tracking-tight"
                      {...props}
                    >
                      {children}
                    </h3>
                  ),
                  h4: ({ children, ...props }) => (
                    <h4
                      className="text-xl font-semibold tracking-tight"
                      {...props}
                    >
                      {children}
                    </h4>
                  ),
                  h5: ({ children, ...props }) => (
                    <h5
                      className="text-lg font-semibold tracking-tight text-text-paragraph"
                      {...props}
                    >
                      {children}
                    </h5>
                  ),
                  h6: ({ children, ...props }) => (
                    <h6
                      className="text-base font-semibold tracking-tight text-text-paragraph"
                      {...props}
                    >
                      {children}
                    </h6>
                  ),
                  ul: ({ children, ...props }) => (
                    <ul className="mt-1 mb-2 ml-5 list-disc" {...props}>
                      {children}
                    </ul>
                  ),
                  ol: ({ children, ...props }) => (
                    <ul className="mt-1 mb-2 ml-5 list-decimal" {...props}>
                      {children}
                    </ul>
                  ),
                  blockquote: ({ children, ...props }) => (
                    <blockquote
                      className="pl-6 mt-6 italic border-l-2"
                      {...props}
                    >
                      {children}
                    </blockquote>
                  ),
                  p: ({ children, ...props }) => (
                    <p
                      id={`user-message-${pairIndex}`}
                      className="my-1 whitespace-pre-line break-words text-[0.938rem] leading-7"
                      {...props}
                    >
                      {children}
                    </p>
                  ),
                  a: ({ children, ...props }) => (
                    <a
                      className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
                      target="_blank"
                      {...props}
                    >
                      {children}
                    </a>
                  ),
                  sub: ({ children, ...props }) => (
                    <sub
                      className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
                      {...props}
                    >
                      {children}
                    </sub>
                  ),
                  sup: ({ children, ...props }) => (
                    <sub
                      className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
                      {...props}
                    >
                      {children}
                    </sub>
                  ),
                  table: ({ node, ...props }) => (
                    <table className="overflow-auto custom-table" {...props} />
                  ),
                  th: ({ node, ...props }) => (
                    <th className="custom-table min-w-[100px] th" {...props} />
                  ),
                  td: ({ node, ...props }) => (
                    <td className="custom-table td min-w-[100px]" {...props} />
                  ),
                  code: ({ node, children, ...props }) => {
                    const isInline =
                      node &&
                      node.position &&
                      node.position.start.line === node.position.end.line;

                    return (
                      <CustomCode
                        inline={isInline}
                        chatId={id}
                        className="scrollbar border-none bg-[#e7ebef] custom-code"
                        {...props}
                      >
                        {children}
                      </CustomCode>
                    );
                  },
                }}
              />
            </div>

            {file && file.length > 1 ? (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {file.map((file) => (
                  <div className="p-2 bg-background-main border rounded-md w-[200px] flex items-center gap-2">
                    <Icon.File
                      width={30}
                      height={30}
                      className="text-[#3090FB] flex-shrink-0"
                    />
                    <div className="w-full min-w-0">
                      <h1 className="font-semibold text-[.8rem] truncate pr-2">
                        {file.file_name}
                      </h1>
                      <div className="flex items-center gap-1 text-xs">
                        <p className="uppercase text-[.65rem]">
                          {file.file_type}
                        </p>
                        <p>•</p>
                        <p className="uppercase text-[.65rem]">{`${bytesToMB(
                          file.file_size,
                        )}MB`}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              file && (
                <FileCard
                  file={file[0]}
                  activityCard
                  // callback function to get the progress from children to parent
                  fileStatus={({ progress: progressChild }) => {
                    setCurrentProgressFromChild(progressChild ?? 0);
                  }}
                />
              )
            )}

            {!isLoading && (
              <span className="mr-2 text-right text-xxs text-placeholder-dark">
                {duration > 7
                  ? DateTime.fromISO(createdDate || '')
                      .plus({ hour: 8 })
                      .toLocaleString()
                  : relativeDateCreated}
              </span>
            )}

            {handleChatFeedback && handleDeleteChat && !isShare && !file && (
              <MessageActions
                className="items-start justify-start hidden"
                handleDeleteChat={handleDeleteChat}
                chatId={id}
                innerText={currentRef?.current?.innerText}
                isAssistant={false}
                feedback={feedback}
                handleChatFeedback={handleChatFeedback}
                index={pairIndex ? pairIndex - 1 : 0}
                isBotTyping={isBotTyping}
                isDeleting={isDeleting}
                messagePair={messagePair}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserChat;
