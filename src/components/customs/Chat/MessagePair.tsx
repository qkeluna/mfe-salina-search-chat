/* eslint-disable react/no-array-index-key */
import React from 'react';
import { cn } from '@/lib/utils';
import {
  ActivityItem,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import UserChat from './UserChat';
import BotChat from './BotChat';
import AgentSelected from './AgentSelected';
import ContextCleared from './ContextCleared';
import ActivitySidebar from '../Sidebar/ActivitySidebar/ActivitySidebar';

interface MessagePairProps {
  userMessages: MessageType[];
  assistantMessages: MessageType[];
  index: number;
  isLastPair: boolean;
  showActivitySidebar: boolean;
  timelineData: ActivityItem[];
  progressData:
    | {
        success: boolean;
        server_response: string;
        data: {
          progress: number;
          status: string;
          message: string;
        };
      }
    | undefined;
  errorMsg: string;
  handleDeleteChat: (payload: IDeleteChatRequestPayload) => void;
  handleChatFeedback: (payload: IChatFeedbackRequestPayload) => void;
  isBotTyping: boolean;
  isDeleting: boolean;
  refetch: boolean;
  handleQuery: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  isLoadingFeedback: boolean;
  botResponse: string;
  initialFootnotes: any[];
  chatRef: React.RefObject<HTMLDivElement>;
  chatRoomData: any;
  messagePair: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
  messages?: MessageType[];
  query?: string;
  fileParams?: boolean;
  isRequestPending?: boolean;
}

const MessagePair = ({
  userMessages,
  assistantMessages,
  index,
  isLastPair,
  showActivitySidebar,
  timelineData,
  progressData,
  errorMsg,
  handleDeleteChat,
  handleChatFeedback,
  isBotTyping,
  isDeleting,
  refetch,
  handleQuery,
  setMessages,
  isLoadingFeedback,
  botResponse,
  initialFootnotes,
  chatRef,
  chatRoomData,
  messagePair,
  messages,
  query,
  fileParams,
  isRequestPending,
}: MessagePairProps) => {
  const isLastMessage = isLastPair;

  return (
    <div
      key={`pair-${userMessages[0].id}`}
      className={cn(
        'flex items-stretch relative w-full snap-mandatory border-t border-stroke-card snap-y h-full',
        index === 0 && !isLastMessage && 'pb-4 border-t-0',
        index > 0 && !isLastMessage && 'py-4',
        index === 0 && isLastMessage && 'py-0',
        index !== 0 && isLastMessage && 'py-0 pt-4',
      )}
    >
      <div
        className={cn(
          'flex-grow w-full',
          isLastMessage && 'pb-[11rem]',
          chatRoomData &&
            chatRoomData?.data[0].files &&
            chatRoomData?.data[0]?.files?.length > 0 &&
            isLastMessage &&
            'pb-[14rem]',
        )}
      >
        <div className="w-full">
          <div className="flex-col max-w-[600px] mx-auto pt-10 max-[1100px]:px-4">
            {/* User Messages */}
            {userMessages.map((userMessage, userIndex) => (
              <UserChat
                message={userMessage.message}
                key={`${userMessage.id}-${userIndex}`}
                // file={userMessage.file}
                file={userMessage.file?.map((fileItem, fileIndex) => ({
                  ...fileItem,
                  file_id: userMessage.file_id?.[fileIndex], // assuming the arrays have the same length
                }))}
                fileStatus={progressData?.data.status}
                fileProgress={progressData?.data.progress}
                refetch={refetch}
                fileProgressMessage={errorMsg}
                id={userMessage.id}
                handleDeleteChat={handleDeleteChat}
                feedback={userMessage.feedback}
                handleChatFeedback={handleChatFeedback}
                createdDate={userMessage.createdDate}
                isLoading={isBotTyping}
                pairIndex={index + 1}
                isBotTyping={isBotTyping}
                isDeleting={isDeleting}
                messagePair={messagePair}
              />
            ))}

            {query && fileParams && (
              <UserChat
                message={query}
                id={userMessages[userMessages.length - 1].id}
                key={`query-${userMessages[userMessages.length - 1].id}`}
                isLoading={isBotTyping}
                handleChatFeedback={handleChatFeedback}
                handleDeleteChat={handleDeleteChat}
                isFileAttachmentQuery
              />
            )}

            {/* Assistant Messages */}
            {assistantMessages.map((assistantMessage, assistantIndex) => (
              <div key={assistantMessage.id}>
                <BotChat
                  userChat={userMessages[userMessages.length - 1].message}
                  id={assistantMessage.id}
                  assistantIndex={assistantIndex}
                  message={(assistantMessage.message || '').replace(/~/g, '')}
                  suggestedReplies={assistantMessage.suggestion}
                  handleQuery={handleQuery}
                  setMessages={setMessages}
                  handleDeleteChat={handleDeleteChat}
                  feedback={assistantMessage.feedback}
                  handleChatFeedback={handleChatFeedback}
                  imageUrl={assistantMessage.imageUrl || ''}
                  imageErrorMsg={assistantMessage.imageErrorMsg || ''}
                  isBotTyping={isBotTyping}
                  scrapedLinks={
                    assistantMessage.scrapedLinks &&
                    assistantMessage.scrapedLinks.length > 0
                      ? assistantMessage.scrapedLinks
                      : undefined
                  }
                  createdDate={assistantMessage.createdDate}
                  chatRef={chatRef}
                  index={index + assistantIndex + 1}
                  platform={assistantMessage.platform}
                  files={assistantMessage.file || []}
                  isSummary={assistantMessage.isSummary}
                  sourceContent={assistantMessage.sources}
                  isLoadingFeedback={isLoadingFeedback}
                  isLastMessage={
                    isLastMessage &&
                    assistantIndex === assistantMessages.length - 1
                  }
                  botResponse={botResponse}
                  initialFootnotes={initialFootnotes}
                  isDeleting={isDeleting}
                  messagePair={messagePair}
                  isRequestPending={isRequestPending}
                />

                {/* Agent Selected and Context Cleared */}
                {assistantMessage.isAgentSelected &&
                  assistantMessage.agentName &&
                  assistantMessage.agentName.length > 0 && (
                    <AgentSelected
                      agentName={
                        assistantMessage.agentName as Array<string | string[]>
                      }
                    />
                  )}
                {assistantMessage.isContextCleared && <ContextCleared />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Sidebar */}
      {showActivitySidebar && (
        <div
          className={cn(
            'flex-shrink-0 w-fit bg-home-card',
            isLastMessage && 'min-h-[calc(100vh-61px)]',
          )}
        >
          <ActivitySidebar
            timelineData={timelineData}
            sources={
              assistantMessages[0]?.scrapedLinks &&
              assistantMessages[0]?.scrapedLinks.length > 0
                ? assistantMessages[0].scrapedLinks
                : undefined
            }
            activities={assistantMessages[0]?.metadata?.activities}
            isPrevious={!isLastMessage}
            messages={messages}
          />
        </div>
      )}
    </div>
  );
};

export default MessagePair;
