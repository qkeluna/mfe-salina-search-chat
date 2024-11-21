/* eslint-disable no-nested-ternary */
/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
import { homePageService } from '@/dataServices/buboy/homepage';
import { agentsData as reconstructData } from '@/lib/helpers/reconstructObject';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useEffect, useMemo, useRef, useState } from 'react';
// import useChatHooks from '@/hooks/useChatHooks';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
// import HorizontalScrollContainer from '../HorizontalScroll/HorizontalScrollContainer';
import PopularAgentCardSkeleton from '../Skeletons/PopularAgentCardSkeleton';
import PopularAgentCard from './PopularAgentCard';

export interface Agent extends IAgent {
  key: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  missions: number;
  likes: number;
  onClick?: () => void;
}

interface Props {
  sort: 'top_all_time' | 'rising' | 'hot_agents' | undefined;
}

const PopularAgents = ({ sort }: Props) => {
  // const { handleSelectAgent } = useChatHooks();
  const { getInfiniteAgents } = homePageService();
  const { setAgentDetails } = useChatStore(['setAgentDetails']);
  const { setSelectedAgent } = useAgentListStore(['setSelectedAgent']);

  const containerRef = useRef<HTMLDivElement>(null);
  const [numAgents, setNumAgents] = useState(6);
  const {
    data: homepageAgents,
    isLoading,
    refetch,
  } = getInfiniteAgents(
    {
      limit: 10,
      agent_sort: sort,
    },
    true,
  );

  const agentsDataMemo = useMemo(() => {
    if (homepageAgents) {
      return homepageAgents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [homepageAgents]);

  const calculateNumAgents = () => {
    if (containerRef.current) {
      // calculate the the number of agents to show based on the container width
      const containerWidth = containerRef.current.offsetWidth;
      const cardMinWidth = 340; // Min width of each card
      const numCols = Math.floor(containerWidth / cardMinWidth);
      const numRows = 2; // Desired number of rows
      setNumAgents(numCols * numRows);
    }
  };

  useEffect(() => {
    calculateNumAgents();
    window.addEventListener('resize', calculateNumAgents);
    return () => {
      window.removeEventListener('resize', calculateNumAgents);
    };
  }, []);

  const agentsData: any = reconstructData(agentsDataMemo);

  const agentsToShow = useMemo(
    () => agentsData.slice(0, numAgents),
    [agentsData],
  );

  return (
    <div
      id={sort}
      ref={containerRef}
      className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4 mb-3 transition-transform"
    >
      {isLoading ? (
        Array.from({ length: numAgents }, (_, index) => (
          <PopularAgentCardSkeleton key={`skeleton-${index}`} />
        ))
      ) : agentsData.length > 0 ? (
        agentsToShow.map((item: Agent) => (
          <PopularAgentCard
            key={item.key}
            items={item}
            onClick={() => {
              // handleSelectAgent();
              setAgentDetails(item);
              setSelectedAgent(item);
            }}
            refetch={refetch}
          />
        ))
      ) : (
        <div className="flex items-center justify-center w-full">
          <span className="text-xs">No agents available</span>
        </div>
      )}
    </div>
  );
};

export default PopularAgents;
