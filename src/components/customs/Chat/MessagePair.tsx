/* eslint-disable react/no-array-index-key */
import {
  ActivityItem,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import React, { useEffect, useState } from 'react';
import ActivitySidebar from '../Sidebar/ActivitySidebar/ActivitySidebar';
import AgentSelected from './AgentSelected';
import BotChat from './BotChat';
import ContextCleared from './ContextCleared';
import UserChat from './UserChat';

interface MessagePairProps {
  userMessages: MessageType[];
  assistantMessages: MessageType[];
  index: number;
  isLastPair: boolean;
  timelineData: ActivityItem[];
  handleDeleteChat: (payload: IDeleteChatRequestPayload) => void;
  handleChatFeedback: (payload: IChatFeedbackRequestPayload) => void;
  isBotTyping: boolean;
  isDeleting: boolean;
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
  messagePair: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
  messages?: MessageType[];
  query?: string;
  fileParams?: boolean;
  isRequestPending?: boolean;
  chatHistory?: any[]; // Add chat history for document block extraction
  isChatHistoryLoading?: boolean;
  isFetchingChatHistory?: boolean;
  onDocumentClick?: (documentId: string) => void; // Add document click handler
  selectedDocumentId?: string | null; // Add selected document ID
  onCloseDocumentSidebar?: () => void; // Add prop to close document sidebar
}

const MessagePair = ({
  userMessages,
  assistantMessages,
  index,
  isLastPair,
  timelineData,
  handleDeleteChat,
  handleChatFeedback,
  isBotTyping,
  isDeleting,
  handleQuery,
  setMessages,
  isLoadingFeedback,
  botResponse,
  initialFootnotes,
  chatRef,
  messagePair,
  messages,
  query,
  fileParams,
  isRequestPending,
  chatHistory,
  isChatHistoryLoading,
  isFetchingChatHistory,
  onDocumentClick,
  selectedDocumentId,
  onCloseDocumentSidebar,
}: MessagePairProps) => {
  const { activeIcon } = useMainStore(['activeIcon']);
  const { uploadToApp } = useUploadStore();
  const { highlightedMessagePairIndex } = useChatroomStore();
  const isLastMessage = isLastPair;
  const isHighlighted = highlightedMessagePairIndex === index;

  const [initialQuery, setInitialQuery] = useState<string>(''); // state to store query from shared session storage

  const renderUserMessages = () => {
    return userMessages.map((userMessage, userIndex) => {
      const file = userMessage.file?.map((fileItem, fileIndex) => ({
        ...fileItem,
        file_id: userMessage.file_id?.[fileIndex],
      }));

      const isLastMessageUser = userIndex === userMessages.length - 1;

      // skip rendering the last if first has file
      // the message will be combined with the file in the UserChat component
      const shouldSkipLast =
        userMessages.length > 1 &&
        isLastMessageUser &&
        (userMessages[0]?.file?.length ?? 0) > 0;

      if (shouldSkipLast) return null;

      let combinedMessage = userMessage.message;

      // if multiple messages, combine last's message into first
      if (userMessages.length > 1 && userIndex === 0) {
        combinedMessage = userMessages[userMessages.length - 1].message;
      }

      // if fileParams and query, override first's message with query
      // this is to handle the case when the user sends a query with file attachment from MFE Home
      if (userIndex === 0) {
        const isFileUploadComplete =
          file && file.length === 1 && file[0].status === 'Done';

        if (initialQuery && !isFileUploadComplete) {
          combinedMessage = initialQuery;
        } else if (fileParams && query && !initialQuery) {
          combinedMessage = query;
        }
      }

      return (
        <UserChat
          key={`${userMessage.id}-${userIndex}`}
          message={combinedMessage}
          file={file}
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
          isLoadingFeedback={isLoadingFeedback || isFetchingChatHistory}
        />
      );
    });
  };

  useEffect(() => {
    if (fileParams && query && !initialQuery) {
      setInitialQuery(query);
    }
  }, [fileParams, query, initialQuery]);

  // remove the initial query when file upload is complete
  // this will be included in the history
  useEffect(() => {
    if (initialQuery && userMessages.length > 0) {
      const firstUserMessage = userMessages[0];
      const { file } = firstUserMessage;
      const isFileUploadComplete =
        file && file.length === 1 && file[0].status === 'Done';

      if (isFileUploadComplete) {
        setInitialQuery('');
      }
    }
  }, [initialQuery, userMessages]);

  return (
    <div
      key={`pair-${userMessages[0].id}`}
      className="relative flex h-full w-full snap-y snap-mandatory items-stretch"
    >
      <div
        className={cn(
          'h-full w-full flex-grow',
          isLastMessage &&
            uploadToApp.UploadedFiles.length === 0 &&
            'pb-[5rem]',
        )}
      >
        <div className="flex h-full w-full flex-col-reverse items-center justify-start">
          <div
            className={cn(
              'flex w-full max-w-[600px] flex-col-reverse p-2 py-8 transition-all duration-1000 max-[1100px]:px-4',
              isHighlighted &&
                'bg-[rgba(255,52,52,0.03)] shadow-[0_4px_20px_rgba(255,52,52,0.25)]',
            )}
          >
            <div className="w-full">
              {/* User Messages */}
              {renderUserMessages()}

              {/* Activity Tracker */}
              {userMessages.length > 0 && (
                <ActivitySidebar
                  isLastMessage={isLastMessage}
                  file={userMessages[userMessages.length - 1].file?.map(
                    (fileItem, fileIndex) => ({
                      ...fileItem,
                      file_id:
                        userMessages[userMessages.length - 1].file_id?.[
                          fileIndex
                        ],
                    }),
                  )}
                  isRequestPending={isRequestPending}
                  inChatHistory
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
              )}

              {/* Assistant Messages */}
              {assistantMessages.map((assistantMessage, assistantIndex) => (
                <div key={assistantMessage.id}>
                  <BotChat
                    userChat={userMessages[userMessages.length - 1].message}
                    id={assistantMessage.id}
                    worknoteId={assistantMessage.worknote_id}
                    message={assistantMessage.message || ''}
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
                    isChatHistoryLoading={isChatHistoryLoading}
                    isFetchingChatHistory={isFetchingChatHistory}
                    chatHistory={chatHistory}
                    onDocumentClick={onDocumentClick}
                    selectedDocumentId={selectedDocumentId}
                    onCloseDocumentSidebar={onCloseDocumentSidebar}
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
      </div>

      {/* Activity Sidebar */}
      {activeIcon.includes('activity-tracker') && (
        <div
          className={cn(
            'w-fit flex-shrink-0 bg-home-card',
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
