/* eslint-disable no-underscore-dangle */
/* eslint-disable no-console */
import { agentServices } from '@/dataServices/buboy/agentServices';
import { IAgentLikesRequestPayload } from '@/lib/typings/IAgentShare';
import { Register } from '@/pages/auths';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';

import { useEffect, useState } from 'react';
import { AiFillLike, AiOutlineLike } from 'react-icons/ai';
import { useMutation } from 'react-query';

interface Props {
  agentId: string;
  userId: string;
}

const LikeButton = ({ agentId, userId }: Props) => {
  const [isLiked, setIsLiked] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { user } = useAuthStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { agentStatsLike, getAgentStatsLike } = agentServices();

  const { mutateAsync: agentStatsLikeMutation } = useMutation(agentStatsLike);

  const handleLikeClick = async () => {
    setIsLoading(true);
    try {
      if (!user.is_user_verified) {
        setModalConfig({
          modalOpen: true,
          modalChildren: <Register />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        const payload: IAgentLikesRequestPayload = {
          agent_id: agentId,
          user_id: userId,
          is_like: !isLiked,
        };
        await agentStatsLikeMutation(payload);
        setIsLiked(!isLiked);
        // console.log('isLiked', isLiked);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const response = await getAgentStatsLike({
        limit: 1,
        user_id: userId,
        agent_id: agentId,
      });

      const liked =
        response.data && response.data.length > 0
          ? response.data[0].is_like
          : false;

      // console.log({ liked });

      setIsLiked(liked);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (agentId && user.is_user_verified) {
      checkLikeStatus();
      // console.log({ isLiked });
    }
  }, [agentId]);

  return (
    <button
      id="like-button-component"
      type="button"
      onClick={handleLikeClick}
      disabled={isLoading}
      className={`${isLoading && 'opacity-40'}`}
    >
      {isLiked ? <AiFillLike size={25} /> : <AiOutlineLike size={25} />}{' '}
    </button>
  );
};

export default LikeButton;
