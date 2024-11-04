/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Button } from '@/components/ui';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { MinusCircledIcon, PlusCircledIcon } from '@radix-ui/react-icons';
import { Rocket, ThumbsUp } from 'lucide-react';
// import { useState } from 'react';
import defaultAvatar from '@/assets/defaultAvatar.png';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { agentServices } from '@/dataServices/buboy/agentServices';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IAddAgentRequestPayload } from '@/lib/typings/IAgentShare';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { LuUser2 } from 'react-icons/lu';
import { useMutation } from 'react-query';
import BotModal from '../Agents/BotModal';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import { Flex } from '../Wrappers';

interface Items extends IAgent {
  icon: React.ReactNode;
  title: string;
  description: string;
  missions: number;
  likes: number;
}

interface Props {
  onClick?: () => void;
  className?: string;
  items: Items;
  refetch?: () => void;
}

const PopularAgentCard = ({ onClick, className, items, refetch }: Props) => {
  // const [isAgentClicked, setIsAgentClicked] = useState(false);
  // const [, setIsAgentClicked] = useState(false);
  // const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { handleClickView } = useChatHooks();
  const { addAgent, getAgentsList } = agentServices();
  const { chat, setChat, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'setBuboyResponse',
  ]);

  const [isCheckingList, setIsCheckingList] = useState(false);
  const [inMyAgents, setInMyAgents] = useState<boolean | undefined>(undefined);

  const { mutateAsync: addAgentMutation } = useMutation(addAgent);

  const checkAgentsList = async () => {
    try {
      const response = await getAgentsList({
        agent_id: items._id,
        user_id: user._id,
      });

      setInMyAgents(response.is_added);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCheckingList(false);
    }
  };

  const handleAddAgentToList = async (payload: IAddAgentRequestPayload) => {
    try {
      setIsCheckingList(true);
      await addAgentMutation(payload);
      const action = payload.method === 'add' ? 'added' : 'removed';
      toast({
        variant: 'success',
        title: 'Success',
        description: `Agent ${action} successfully!`,
      });

      checkAgentsList();

      if (payload.method === 'remove' && !inMyAgents) {
        if (refetch) {
          refetch();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAgentClicked = () => {
    if (onClick) {
      onClick();

      setModalConfig({
        modalChildren: <BotModal />,
        modalClass: 'w-auto p-8 mx-10 overflow-hidden',
        modalOpen: true,
      });

      setBuboyResponse('');
      setChat({ ...chat, instruchPanelActive: 'result' });
      // <Modal
      //   open
      //   className="w-fit overflow h-fit"
      //   onClose={() => setOpenModal(false)}
      //   children={<BotModal />}
      // />;
    }
    // setIsAgentClicked(true);
    handleClickView(items._id);
  };

  return (
    <div
      className={`w-auto ${className} hover:shadow-xl duration-500 border border-stroke-card bg-card-main hover:bg-hover-card rounded-md p-4 cursor-pointer flex flex-col `}
      key={items.title.toLowerCase()}
    >
      <Flex variant="betweenCentered">
        <div className="">
          <Avatar className="h-10 w-10 ">
            <span className="inner-shadow-avatar">
              <AvatarImage src={items.avatar || defaultAvatar} />
            </span>
            <AvatarFallback className="flex items-center justify-center bg-background-main w-full border border-black/30">
              <Icon icon="svg-spinners:3-dots-fade" />
            </AvatarFallback>
          </Avatar>
        </div>

        {inMyAgents || items.shared_with?.includes(user._id) ? (
          <Button
            id="remove-agent-button-popular"
            variant="ghost"
            size="icon"
            className={`flex items-center justify-center rounded-full duration-500 hover:bg-gray-400 bg-gray-200 ${
              user._id === items.user_id && 'hidden'
            }`}
            onClick={() =>
              handleAddAgentToList({
                agent_id: [items._id],
                method: 'remove',
              })
            }
            disabled={isCheckingList}
          >
            <MinusCircledIcon className="w-[24px]  h-[24px] text-red-500" />
          </Button>
        ) : (
          <Button
            id="add-agent-button-popular"
            variant="ghost"
            size="icon"
            className={`flex items-center justify-center rounded-full duration-500 hover:bg-gray-400 bg-gray-200 ${
              (user._id === items.user_id && 'hidden') ||
              (items.shared_with?.includes(user._id) && 'hidden')
            }`}
            onClick={() =>
              handleAddAgentToList({
                agent_id: [items._id],
                method: 'add',
              })
            }
            disabled={isCheckingList}
          >
            <HoverCard>
              <HoverCardTrigger>
                <PlusCircledIcon className="w-[24px]  h-[24px] text-black" />
              </HoverCardTrigger>
              <HoverCardContent className="w-fit h-fit px-2 py-1 text-xs font-normal">
                Add to list
              </HoverCardContent>
            </HoverCard>
          </Button>
        )}
      </Flex>
      <div
        className="flex flex-col bg-red-500/0 items-start justify-start pt-2 gap-2 h-full w-full"
        onClick={handleAgentClicked}
      >
        <Heading level={6} className="font-semibold w-full">
          <p title={items.title} className="truncate w-auto">
            {items.title}
          </p>
        </Heading>
        <SubHeading
          // title={items.description}
          className="font-normal line-clamp-2 break-words text-xs bg-red-500/0 w-full h-full pb-1"
        >
          {/* {ellipseText(items.description, 100)} */}
          <HoverCard>
            <HoverCardTrigger>
              <p className="">{items.description}</p>
            </HoverCardTrigger>
            <HoverCardContent
              align="start"
              className="max-w-96 h-fit px-2 py-1 text-xs font-normal"
            >
              {items.description}
            </HoverCardContent>
          </HoverCard>
        </SubHeading>

        <div className="flex items-center gap-1 justify-between w-full h-full bg-red-500/0">
          <Flex className="gap-3 w-full truncate">
            <div className="flex items-end gap-1">
              <Rocket width={15} height={15} className="text-text-paragraph" />
              <span className="font-medium flex leading-none text-xs text-text-paragraph">
                {abbreviateNumber(items.agent_total_mission)}
              </span>
            </div>
            <div className="flex items-end gap-1">
              <ThumbsUp
                width={15}
                height={15}
                className="text-text-paragraph"
              />
              <span className="font-medium text-xs leading-none text-text-paragraph">
                {abbreviateNumber(items.agent_total_likes)}
              </span>
            </div>
            <div className="flex items-end gap-1 pl-3 max-2xl:pl-0">
              <HoverCard>
                <HoverCardTrigger>
                  <LuUser2
                    size={15}
                    className="flex-shrink-0 text-text-paragraph"
                  />
                </HoverCardTrigger>
                <HoverCardContent className="w-fit h-fit px-2 py-1 text-xs font-normal">
                  {ellipseText(items.created_by, 40)}
                </HoverCardContent>
              </HoverCard>

              <span className="font-medium text-xs leading-none text-text-paragraph">
                {ellipseText(items.created_by, 20)}
              </span>
            </div>
          </Flex>

          <div
            className={`${
              items.agent_type === 'chat_bot'
                ? 'bg-[#F1E6FC] border-[#7D29D1] text-[#7D29D1]'
                : 'text-[#1462EC] border-[#1462EC] bg-[#E6ECFC]'
            } border-[2px] p-2 py-0 rounded-md capitalize text-sm font-semibold`}
          >
            {items.agent_type.split('_')?.[0]}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopularAgentCard;
