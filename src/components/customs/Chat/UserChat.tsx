/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Checkbox } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  isLoadingFeedback?: boolean;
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
  isLoadingFeedback,
}: Props) => {
  const { user, salinaToken } = useAuthStore();
  const currentRef = useRef<HTMLDivElement>(null);
  const { share } = useMainStore(['share']);
  const { setSelectedChatIds, selectedChatIds } = useChatroomStore();

  const [currentProgressFromChild, setCurrentProgressFromChild] =
    useState<number>(0);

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

  const showUserCard =
    (file && file.length === 1 && file[0].status === 'Done') ||
    currentProgressFromChild === 100 ||
    message !== '' ||
    !file;

  return (
    <div className="relative flex w-full justify-start gap-10">
      {share.isShareMode && (
        <Checkbox
          checked={selectedChatIds.includes(id)}
          className="absolute -left-10"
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
          'flex w-fit items-start gap-[10px] rounded-lg bg-single-folder px-[18px] py-4',
          !showUserCard && 'bg-transparent',
        )}
      >
        {showUserCard && (
          <Avatar className="!border-0">
            <AvatarImage src={imageUrl} alt="user" />
            <AvatarFallback>
              <Icon.ProfileAvatar className="w-8" />
            </AvatarFallback>
          </Avatar>
        )}

        <div className="flex flex-col items-start gap-1">
          <div className={cn('hidden text-left', showUserCard && 'block')}>
            {file && file.length > 1 ? (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {file.map((file) => (
                  <div className="flex w-[200px] items-center gap-2 rounded-md border bg-background-main p-2">
                    <Icon.File
                      width={30}
                      height={30}
                      className="flex-shrink-0 text-[#3090FB]"
                    />
                    <div className="w-full min-w-0">
                      <h1 className="truncate pr-2 text-[.8rem] font-semibold">
                        {file.file_name}
                      </h1>
                      <div className="flex items-center gap-1 text-xs">
                        <p className="text-[.65rem] uppercase">
                          {file.file_type}
                        </p>
                        <p>•</p>
                        <p className="text-[.65rem] uppercase">{`${bytesToMB(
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

            <div className="space-y-2" ref={currentRef}>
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
                      className="py-1 text-3xl font-semibold tracking-tight first:mt-0"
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
                    <ul className="text-default ml-5 list-disc" {...props}>
                      {children}
                    </ul>
                  ),
                  ol: ({ children, ...props }) => (
                    <ol className="text-default ml-5 list-decimal" {...props}>
                      {children}
                    </ol>
                  ),
                  blockquote: ({ children, ...props }) => (
                    <blockquote
                      className="text-default mt-6 border-l-2 border-text-paragraph/30 pl-6 italic"
                      {...props}
                    >
                      {children}
                    </blockquote>
                  ),
                  p: ({ children, ...props }) => (
                    <p
                      id={`user-message-${pairIndex}`}
                      className="text-default whitespace-pre-line break-words"
                      {...props}
                    >
                      {children}
                    </p>
                  ),
                  a: ({ children, ...props }) => (
                    <a
                      className="cursor-pointer rounded-full bg-[#e8f1ff] px-1 text-xs font-medium text-[#27286D] hover:bg-[#27286D] hover:text-white"
                      target="_blank"
                      {...props}
                    >
                      {children}
                    </a>
                  ),
                  sub: ({ children, ...props }) => (
                    <sub
                      className="cursor-pointer rounded-full bg-[#e8f1ff] px-1 text-xs font-medium text-[#27286D] hover:bg-[#27286D] hover:text-white"
                      {...props}
                    >
                      {children}
                    </sub>
                  ),
                  sup: ({ children, ...props }) => (
                    <sub
                      className="cursor-pointer rounded-full bg-[#e8f1ff] px-1 text-xs font-medium text-[#27286D] hover:bg-[#27286D] hover:text-white"
                      {...props}
                    >
                      {children}
                    </sub>
                  ),
                  table: ({ node, ...props }) => (
                    <table className="custom-table overflow-auto" {...props} />
                  ),
                  th: ({ node, ...props }) => (
                    <th className="custom-table th min-w-[100px]" {...props} />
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
                        className="scrollbar custom-code border-none bg-[#e7ebef]"
                        {...props}
                      >
                        {children}
                      </CustomCode>
                    );
                  },
                }}
              />
            </div>

            <div className="mt-4 flex items-center gap-4">
              {handleChatFeedback && handleDeleteChat && !isShare && !file && (
                <MessageActions
                  className="items-start justify-start"
                  handleDeleteChat={handleDeleteChat}
                  chatId={id}
                  innerText={currentRef?.current?.innerText}
                  isAssistant={false}
                  feedback={feedback}
                  handleChatFeedback={handleChatFeedback}
                  isLoadingFeedback={isLoadingFeedback}
                  index={pairIndex ? pairIndex - 1 : 0}
                  isBotTyping={isBotTyping}
                  isDeleting={isDeleting}
                  messagePair={messagePair}
                />
              )}

              {!isLoading && (
                <p className="text-left text-xxs text-placeholder-dark">
                  {duration > 7
                    ? DateTime.fromISO(createdDate || '')
                        .plus({ hour: 8 })
                        .toLocaleString()
                    : relativeDateCreated}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserChat;
