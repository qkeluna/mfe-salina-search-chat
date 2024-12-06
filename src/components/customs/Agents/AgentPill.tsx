/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */

import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { HoverCard, HoverCardTrigger } from '@/components/ui/hover-card';
import { useTheme } from '@/providers/ThemeProvider';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useSendMessage } from '@/hooks/useSendMessage';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { IAgentFolderDetails } from '@/lib/typings/IAgentFolder';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { cn } from '@/lib/utils';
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
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { useAuthStore } from '@/zustand/stores/authStore';
import SubHeading from '../Typography/SubHeading';

type Props = {
  onClick?: () => void;
  agent: IAgent | IAgentFolderDetails;
  // setSelectedAgent: React.Dispatch<React.SetStateAction<IAgent | undefined>>;
  // showDrawer: () => void;
  inFolder?: boolean;
};

const AgentPill = ({
  onClick,
  agent, // setSelectedAgent,
  inFolder,
}: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { uploadToApp } = useUploadStore();
  const [searchParams] = useSearchParams();
  const videoRoomId = searchParams.get('roomId');
  const fileIdFromParams = searchParams.get('fileId');
  const [isProcessing, setIsProcessing] = useState(false);

  const location = useLocation();
  const { pathname } = location;
  const isInChatWithVideo = pathname === '/video/chat';
  // const isInChat = pathname === '/chat';

  const { getSuggestedReplies } = useSendMessage();
  const { setBotResponse } = useChatBotResponseStore();
  const { salinaToken } = useAuthStore();

  const { currentFileId } = useFileStore();
  const { currentRoomId, currentChatId, selectedAgent } = useChatroomStore();

  const { selectAgent } = chatHistoryService();
  const { chat, isDoneFetching, isBotTyping } = useChatStore([
    'chat',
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
          // setShowAgentSidebar(false);
          if (isInChatWithVideo) {
            await getSuggestedReplies(videoRoomId!, fileIdFromParams!);
            queryClient.invalidateQueries(['salina_chat_history']);
          }

          if (chat && chat.refetch) {
            chat.refetch();
          }
        },
        onError: (error: any) => {
          setBotResponse({ isDone: true });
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
      // setSelectedAgent(agent.agent_name);
    }
  };

  const handleEdit = () => {
    const agentType =
      agent.agent_type === 'instruct_bot' ? 'instruct-bot' : 'chat-bot';

    navigate(
      `/agents/${agentType}?agent=${agent._id}&thread=${agent.chat_thread_id}`,
    );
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
            `group hover:bg-hover-main bg-background-main cursor-pointer rounded-full border border-solid border-stroke-card py-2 px-4 text-xs font-semibold m-1 text-[#0E1629] ${
              agent.agent_name === selectedAgent && 'bg-[#e6eff5]'
            }`,
            theme !== 'light' &&
              'text-text-paragraph hover:text-text-paragraph',
            theme !== 'light' &&
              agent.agent_name === selectedAgent &&
              'bg-home-card',
          )}
          onClick={() => {
            if (isInChatWithVideo) {
              setBotResponse({ isDone: false });
            }
            // if (isInChat) {
            //   setIsDoneFetching(false);
            // }
            // setSelectedAgent(agent.agent_name);
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <div className="flex items-center gap-2" onClick={handleOnClick}>
              <Avatar className="h-5 w-5 group-hover:hidden">
                <AvatarImage
                  src={getImageUrl(
                    agent.avatar as string,
                    salinaToken.access_token,
                  )}
                />
                <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                  {getInitials(agent.agent_name)}
                </AvatarFallback>
              </Avatar>
              <LucideEdit3
                className={cn(
                  'hidden opacity-0 h-5 w-5 scale-75 group-hover:opacity-100 group-hover:inline-block transition-opacity m-0 p-0',
                )}
                height={14}
                onClick={handleEdit}
              />
              {/* <div className="truncate max-w-[150px] flex gap-2 break-all"> */}
              <div className="flex gap-2">
                {ellipseText(agent.agent_name, inFolder ? 15 : 20)}
                {/* {agent.agent_name} */}
                {agent.default_agent && <StarFilledIcon color="#F0AD00" />}
              </div>
            </div>
          </div>
        </Button>
      </HoverCardTrigger>
      <HoverCardContent
        className="z-50 w-[168px] p-2 bg-black bg-opacity-80 flex flex-col items-start justify-start gap-2 text-white rounded-sm shadow-md"
        align="start"
      >
        <SubHeading level={6} className="font-bold truncate w-full">
          {agent.agent_name}
        </SubHeading>
        <span className="text-xxs font-medium">{agent.agent_description}</span>
        <div className="flex items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-1">
            <Rocket width={12} height={12} />
            <span className="font-medium text-xxs">
              {abbreviateNumber(agent.agent_share_count)} missions
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ThumbsUp width={12} height={12} />
            <span className="font-medium text-xxs">
              {abbreviateNumber(agent.agent_likes_count)} likes
            </span>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export default AgentPill;
