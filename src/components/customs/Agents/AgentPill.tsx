/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */

import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { HoverCard, HoverCardTrigger } from '@/components/ui/hover-card';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useSendMessage } from '@/hooks/useSendMessage';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { getInitials } from '@/lib/helpers/getInitials';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { IAgentFolderDetails } from '@/lib/typings/IAgentFolder';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { HoverCardContent } from '@radix-ui/react-hover-card';
import { StarFilledIcon } from '@radix-ui/react-icons';
import { LucideEdit3, Rocket, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import SubHeading from '../Typography/SubHeading';

type Props = {
  onClick?: () => void;
  agent: IAgent | IAgentFolderDetails;
  inFolder?: boolean;
};

const AgentPill = ({ onClick, agent, inFolder }: Props) => {
  const queryClient = useQueryClient();
  const { uploadToApp } = useUploadStore();
  const [searchParams] = useSearchParams();
  const videoRoomId = searchParams.get('roomId');
  const fileIdFromParams = searchParams.get('fileId');
  const [isProcessing, setIsProcessing] = useState(false);

  const location = useLocation();
  const { pathname } = location;
  const isInChatWithVideo = pathname === '/video/chat';

  const { getSuggestedReplies } = useSendMessage();
  const { setBotResponse } = useChatBotResponseStore();
  const { salinaToken } = useAuthStore();

  const { currentFileId } = useFileStore();
  const { currentRoomId, currentChatId, selectedAgent } = useChatroomStore();

  const { selectAgent } = chatHistoryService();
  const { isDoneFetching, isBotTyping } = useChatStore([
    'isDoneFetching',
    'isBotTyping',
  ]);
  const { theme } = useTheme();

  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);

  const handleSelectAgent = (
    chatId: string,
    agent_name: string,
    file_id?: string[],
  ) => {
    setIsProcessing(true);

    selectAgentMutation(
      {
        chat_id: chatId,
        agent_name,
        chat_room_id: (videoRoomId as string) || (currentRoomId as string),
        file_id:
          file_id && file_id.length > 0
            ? file_id.filter((id) => id !== '')
            : [],
      },
      {
        onSuccess: async () => {
          if (isInChatWithVideo) {
            await getSuggestedReplies(videoRoomId!, fileIdFromParams!);
            queryClient.invalidateQueries(['salina_chat_history']);
          }

          await queryClient.invalidateQueries(['chat_history']);
          setIsProcessing(false);
        },
        onError: (error: any) => {
          setBotResponse({ isDone: true });
          setIsProcessing(false);
          console.error(error);
        },
      },
    );
  };

  const handleOnClick = () => {
    if (isProcessing) return;

    setIsProcessing(true);

    if (onClick) {
      onClick();
      setIsProcessing(false);
    } else {
      handleSelectAgent(
        currentChatId,
        agent.agent_name,
        currentFileId ? [currentFileId] : undefined,
      );
    }
  };

  const handleEdit = () => {
    const agentType =
      agent.agent_type === 'instruct_bot' ? 'instruct-bot' : 'chat-bot';

    window.location.href = `my-agents/agents/${agentType}?agent=${agent._id}`;
  };

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button
          id={`agent-button-${agent._id}`}
          disabled={
            agent.agent_name === selectedAgent ||
            !isDoneFetching ||
            isBotTyping ||
            (uploadToApp.UploadedFiles &&
              uploadToApp.UploadedFiles.length !== 0)
          }
          variant="outline"
          key={agent._id}
          className={cn(
            `group m-1 cursor-pointer rounded-full border-none bg-home-card px-4 py-2 text-xs font-medium text-text-paragraph hover:bg-hover-icon ${
              agent.agent_name === selectedAgent && 'bg-[#e6eff5]'
            }`,
            theme !== 'light' &&
              'text-text-paragraph hover:text-text-paragraph',
            theme !== 'light' &&
              agent.agent_name === selectedAgent &&
              'bg-home-card',
            isProcessing && 'cursor-not-allowed',
          )}
          onClick={() => {
            if (isInChatWithVideo) {
              setBotResponse({ isDone: false });
            }
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <div className="flex items-center gap-2" onClick={handleOnClick}>
              <Avatar
                className={cn(
                  'h-5 w-5 group-hover:hidden',
                  agent.default_agent && 'group-hover:block',
                  isProcessing && 'group-hover:hidden',
                )}
              >
                <AvatarImage
                  src={getImageUrl(
                    agent.avatar as string,
                    salinaToken.access_token,
                  )}
                />
                <AvatarFallback className="flex w-full items-center justify-center border border-stroke-card bg-white">
                  {getInitials(agent.agent_name).slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <LucideEdit3
                className={cn(
                  'm-0 hidden h-5 w-5 scale-75 p-0 opacity-0 transition-opacity group-hover:inline-block group-hover:opacity-100',
                  (agent.default_agent || isProcessing) && 'group-hover:hidden',
                )}
                onClick={handleEdit}
              />
              {isProcessing && (
                <AnimatedLoader
                  className="mr-1 text-text-paragraph"
                  height={14}
                  width={14}
                />
              )}
              <div className="flex gap-2">
                {ellipseText(agent.agent_name, inFolder ? 15 : 20)}
                {agent.default_agent && <StarFilledIcon color="#F0AD00" />}
              </div>
            </div>
          </div>
        </Button>
      </HoverCardTrigger>
      <HoverCardContent
        className="z-50 flex w-[168px] flex-col items-start justify-start gap-2 rounded-sm bg-black bg-opacity-80 p-2 text-white shadow-md"
        align="start"
      >
        <SubHeading level={6} className="w-full truncate font-bold text-white">
          {agent.agent_name}
        </SubHeading>
        <span className="text-xxs font-medium">{agent.agent_description}</span>
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Rocket width={12} height={12} />
            <span className="text-xxs font-medium">
              {abbreviateNumber(agent.agent_share_count)} missions
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ThumbsUp width={12} height={12} />
            <span className="text-xxs font-medium">
              {abbreviateNumber(agent.agent_likes_count)} likes
            </span>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export default AgentPill;
