/* eslint-disable no-underscore-dangle */
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { IAgent } from '../typings/IAgentHomepage';
import { getInitials } from './getInitials';

export const agentsData = (data: IAgent[]) => {
  return data.map((agent) => {
    return {
      ...agent,
      key: agent._id,
      icon: (
        <Avatar>
          <AvatarImage src={agent.avatar as string} height={36} width={36} />
          <AvatarFallback className="flex items-center justify-center bg-white w-full">
            {getInitials(agent.agent_name)}
          </AvatarFallback>
        </Avatar>
      ),
      title: agent.agent_name,
      description: agent.agent_description,
      missions: agent.agent_share_count,
      likes: agent.agent_likes_count,
    };
  }) as Array<any>;
};
