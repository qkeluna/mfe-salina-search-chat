/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import { useHandleMakeWithAIQuery } from '@/hooks/useHandleMakeWithAIQuery';
import { markDownElements } from '@/hooks/useMarkDown';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { copyText } from '@/lib/helpers/copyText';
import { displayFootNote } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import { Flex } from '../Wrappers';
import PasteNotesModal from './PasteNotesModal';

interface Props {
  chat: IChat;
  isChatHistoryRefetching: boolean;
  chatHistoryRefetch: () => void;
}

/**
 * Render the results of the AI chat interaction.
 * Handles chat history refetching and displays the chat content.
 *
 * @param {IChat} chat - The chat object containing messages and metadata.
 * @param {boolean} isChatHistoryRefetching - Indicates if the chat history is currently being refetched.
 * @param {function} chatHistoryRefetch - Function to trigger a refetch of the chat history.
 */
const Results = ({
  chat,
  isChatHistoryRefetching,
  chatHistoryRefetch,
}: Props) => {
  const parentRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const scrollToBottom = useScrollToBottom(); // Hook to scroll to the bottom of a container
  const { socket } = useWebSocket();
  const {
    chatRoomId,
    botResponse,
    messages,
    setIsGenerateClicked,
    setIsUnfavorited,
    isUnfavorited,
    currentTab,
    setBotResponse,
  } = useMakeWithAiStore();
  const { inputValues } = useInstructBotStore();
  const { handleQuery } = useHandleMakeWithAIQuery();

  const [searchParams] = useSearchParams();

  const { clearContext } = useContextClearService();
  const { theme } = useTheme();

  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);

  const fileId = searchParams.get('fileId');
  const transcribedId = searchParams.get('processId');

  const [parsedFootnotes, setParsedFootnotes] = useState<any[]>([]);

  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        handleQuery({
          fileId: fileId!,
          transcribedId: transcribedId!,
          chatHistoryRefetch,
        });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  useEffect(() => {
    // Effect to scroll to bottom when bot is typing
    if (
      !botResponse.isTyping &&
      !botResponse.isFetching &&
      parentRef &&
      parentRef.current
    ) {
      scrollToBottom(parentRef);
    }
  }, [botResponse.isTyping, scrollToBottom]);

  useEffect(() => {
    if (currentTab === 'all' && isUnfavorited) {
      setIsUnfavorited(false);
    }
  }, [currentTab]);

  useEffect(() => {
    socket.emit('join_room', chatRoomId || '');
    socket.on('footnotes', (data: string) => {
      const parseFootnotes = JSON.parse(data);
      setParsedFootnotes(parseFootnotes.sources);
    });
  }, []);

  useEffect(() => {
    if (botResponse.botJoinedTextResponse !== '') {
      setBotResponse({
        isFetching: false,
      });
    }
  }, [botResponse.botJoinedTextResponse]);

  useEffect(() => {
    return () => {
      setBotResponse({
        botJoinedTextResponse: '',
        isTyping: false,
        isFetching: false,
      });
    };
  }, []);

  if (botResponse.isFetching) {
    return (
      <div className="scrollbar mx-auto flex h-[calc(100vh-108px)] w-full max-w-[600px] flex-col gap-2 overflow-auto px-4">
        <LazyLoader parentClassName="bg-input-and-foreground-main" />
      </div>
    );
  }

  return (
    <div
      ref={parentRef}
      className="scrollbar flex h-[calc(100vh-108px)] w-full flex-col gap-2 overflow-auto px-4"
    >
      <div className={cn('mx-auto h-full w-full max-w-[600px] items-start')}>
        {botResponse.botJoinedTextResponse.length > 0 ||
        messages.length > 0 ||
        isChatHistoryRefetching ||
        (botResponse.botJoinedTextResponse !== '' && botResponse.isTyping) ? (
          <div className="flex h-full flex-col justify-start">
            <Flex className="bg-input-foreground w-full rounded-md pb-1 pl-0.5 pr-4">
              <div className="w-full truncate break-words pb-2 text-sm">
                <ReactMarkdown
                  children={displayFootNote({
                    content: botResponse.botJoinedTextResponse || messages,
                    sources: parsedFootnotes,
                  })}
                  remarkPlugins={[remarkGfm]}
                  components={markDownElements({
                    id: chat?._id,
                  })}
                />
              </div>
            </Flex>
            <div className="mb-6 flex gap-4">
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Button
                    id="regenerate-button-results"
                    className="rounded-full p-0 px-2 hover:bg-hover-main"
                    onClick={() => {
                      handleClearContext({
                        file_id: fileId!,
                        chat_room_id: chatRoomId as string,
                        user_id: user?._id,
                        message: '',
                      });
                      setIsGenerateClicked(true);
                    }}
                    variant="ghost"
                    icon={
                      <Icon.Reload
                        className={cn(
                          'h-5 w-5',
                          theme === 'light'
                            ? 'text-[#01010B]'
                            : 'text-icon-main',
                        )}
                      />
                    }
                    disabled={
                      botResponse.isTyping ||
                      isChatHistoryRefetching ||
                      isClearingContext ||
                      inputValues.some((value) => !value)
                    }
                  />
                </HoverCardTrigger>
                <HoverCardContent className="w-fit px-2 py-1" align="center">
                  <p>Regenerate</p>
                </HoverCardContent>
              </HoverCard>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <Button
                    id="copy-button-results"
                    className="rounded-full p-0 px-2 hover:bg-hover-main"
                    variant="ghost"
                    icon={
                      <Icon.CopyWithAi
                        className={cn(
                          'h-5 w-5',
                          theme === 'light'
                            ? 'text-[#01010B]'
                            : 'text-icon-main',
                        )}
                      />
                    }
                    onClick={() =>
                      copyText(parentRef?.current?.innerText || '')
                    }
                    disabled={
                      botResponse.isTyping ||
                      isChatHistoryRefetching ||
                      isClearingContext
                    }
                  />
                </HoverCardTrigger>
                <HoverCardContent className="w-fit px-2 py-1" align="center">
                  <p>Copy</p>
                </HoverCardContent>
              </HoverCard>
              <HoverCard>
                <HoverCardTrigger asChild>
                  <div>
                    <PasteNotesModal
                      content={messages || botResponse.botJoinedTextResponse}
                      refetching={isChatHistoryRefetching}
                      isClearingContext={isClearingContext}
                      iconColor={
                        theme === 'light' ? '#01010B' : 'text-icon-main'
                      }
                    />
                  </div>
                </HoverCardTrigger>
                <HoverCardContent className="w-fit px-2 py-1" align="center">
                  Paste to note
                </HoverCardContent>
              </HoverCard>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full flex-col justify-start pt-6 text-start">
            <h1 className="break-words text-[40px] font-semibold leading-[1.2]">
              What do you want to{' '}
              <span className="inline-block">do today?</span>
            </h1>
            <p className="text-sm leading-[1.8]">
              Select from the options to start creating.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Results;
