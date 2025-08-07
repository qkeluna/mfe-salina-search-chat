/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
// eslint-disable-next-line import/extensions
import { useEffect, useState } from 'react';
import { FaRegStar, FaStar } from 'react-icons/fa';

interface CustomAICardProps {
  title?: string;
  description?: string;
  value?: string;
  avatar?: string;
  category?: string;
  onClick?: () => void;
}

const CustomAICard = ({
  title,
  description,
  value,
  onClick,
  avatar,
  category,
}: CustomAICardProps) => {
  const {
    selectedAgent,
    favoriteAgents,
    setFavoriteAgents,
    setIsUnfavorited,
    currentTab,
  } = useMakeWithAiStore();
  const isFavorite = favoriteAgents.some((agent: any) => agent.key === title);
  const [favorite, setFavorite] = useState<boolean>(isFavorite);

  const { salinaToken } = useAuthStore.getState();

  const titleId = title?.trim().toLowerCase().replace(/\s+/g, '-');

  const toggleFavorite = () => {
    setFavorite(!favorite);

    const agentData = {
      key: title,
      label: title,
      description,
      value,
      agent_category: category,
    };

    if (!favorite) {
      setFavoriteAgents(agentData);
    } else {
      setFavoriteAgents(agentData);
    }

    if (favorite === true && currentTab !== 'all') {
      setIsUnfavorited(true);
    }
  };

  useEffect(() => {
    setFavorite(isFavorite);
  }, [isFavorite]);

  return (
    <div
      id={`${titleId}-card`}
      className={cn(
        'flex w-full cursor-pointer items-center gap-4 rounded-md border border-stroke-card p-3 duration-300 hover:bg-hover-main',
        selectedAgent?.agent_name === title && 'rounded-md bg-hover-card',
      )}
      onClick={onClick}
    >
      <Avatar className="mt-1 size-4 self-start">
        <AvatarImage
          src={getImageUrl(avatar || '', salinaToken.access_token)}
          alt="avatar"
        />
        <AvatarFallback className="flex w-full items-center justify-center border border-black/30 bg-white">
          <Icon.AgentDefaultIcon className="size-6" />
        </AvatarFallback>
      </Avatar>
      <div className="flex w-full flex-col justify-between gap-1">
        <div className="flex flex-1 items-center justify-between">
          <p className="line-clamp-1 text-start text-base font-semibold">
            {title || 'Default Title'}
          </p>
          {favorite ? (
            <FaStar
              id={`${titleId}-favorite-icon`}
              className="size-4 cursor-pointer text-yellow-300"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
            />
          ) : (
            <FaRegStar
              id={`${titleId}-favorite-icon`}
              className="size-4 cursor-pointer text-gray-500"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
            />
          )}
        </div>
        <HoverCard>
          <HoverCardTrigger asChild>
            <p className="line-clamp-3 text-start text-xxs leading-[1.6]">
              {description ||
                'Generate concise summaries of text by analyzing key elements, topics, and structure'}
            </p>
          </HoverCardTrigger>
          <HoverCardContent
            className="px-2 py-1 text-start"
            side="right"
            align="center"
          >
            {description ||
              'Generate concise summaries of text by analyzing key elements, topics, and structure'}
          </HoverCardContent>
        </HoverCard>
      </div>
    </div>
  );
};

export default CustomAICard;
