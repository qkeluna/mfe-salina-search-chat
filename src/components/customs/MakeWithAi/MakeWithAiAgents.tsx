/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { toast } from '@/components/ui/use-toast';
import { makeWithAiService } from '@/dataServices/buboy/makewithai';
import { useHandleMakeWithAIQuery } from '@/hooks/useHandleMakeWithAIQuery';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IMakeWithAIAgent } from '@/lib/typings/IMakeWithAI';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Agent, useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FaAngleDown } from 'react-icons/fa';
import { MdKeyboardArrowDown } from 'react-icons/md';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import MakeWithAiAgentSkeleton from '../Skeletons/MakeWithAiAgentSkeleton';
import CustomAICard from './CustomAICard';
import InstructBotObjectives from './InstructBotObjectives';

interface Props {
  sort: string;
  chatHistoryRefetch: () => void;
  isFavorite?: boolean;
}

/**
 * Render the MakeWithAiAgents component to display AI agents based on the provided sorting and favorite status.
 *
 * @param {string} sort - The sorting criteria for the agents.
 * @param {function} chatHistoryRefetch - Function to refetch chat history.
 * @param {boolean} [isFavorite] - Optional flag to indicate if only favorite agents should be displayed.
 */
const MakeWithAiAgents = ({ sort, chatHistoryRefetch, isFavorite }: Props) => {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { getAgents, getAgentsDao } = makeWithAiService();
  const { handleQuery } = useHandleMakeWithAIQuery();

  const [openAccordionId, setOpenAccordionId] = useState<string>('');
  const [agentsData, setAgentsData] = useState<IMakeWithAIAgent[]>([]);
  const [categoryPages, setCategoryPages] = useState<{ [key: string]: number }>(
    {},
  );
  const [loadingCategories, setLoadingCategories] = useState<Set<string>>(
    new Set(),
  );

  const isVideo =
    pathname.includes('transcriptions') || pathname.includes('transcription');
  const searchQuery = searchParams.get('ai-query')?.toLowerCase() || '';
  const transcribedId = searchParams.get('processId');
  const fileId = searchParams.get('fileId');

  const {
    selectedAgent,
    favoriteAgents,
    botResponse,
    setIsGenerateClicked,
    setSelectedAgent,
    setMode,
    setIsCardClicked,
    setIsAgentsLoading,
  } = useMakeWithAiStore();
  const { inputValues, setInputValues, setPrompts } = useInstructBotStore();
  const {
    setShowPdfViewer,
    setShowDocumentChat,
    setShowMakeWithAiContent,
    setActiveIcon,
  } = useMainStore([
    'setShowPdfViewer',
    'setShowDocumentChat',
    'setShowMakeWithAiContent',
    'setActiveIcon',
  ]);

  // Main API payload for initial load
  const mainApiPayload = useMemo(
    () => ({
      type: isVideo ? 'video' : 'documents',
      limit: isFavorite ? 20 : 5,
      sort: sort || 'agent-name-asc',
      ...(searchQuery && { search: searchQuery }),
    }),
    [isVideo, searchQuery, sort, isFavorite],
  );

  // Main infinite query for initial load and tab switching
  const {
    data: agentsQueryData,
    isLoading: getAgentsIsLoading,
    error,
  } = getAgents({
    payload: mainApiPayload,
    enabled: true,
  });

  // Mutation for category-specific pagination
  const { mutateAsync: getAgentsMutation } = useMutation(getAgentsDao);

  // Transform main query data and merge with category-specific data
  const mainAgentsData = useMemo(() => {
    if (!agentsQueryData?.pages) return [];

    const allAgents: IMakeWithAIAgent[] = [];
    agentsQueryData.pages.forEach((page) => {
      if (page?.data) {
        allAgents.push(...page.data);
      }
    });

    return allAgents;
  }, [agentsQueryData]);

  // Category-specific load more handler
  const handleLoadMore = useCallback(
    async (categoryName: string) => {
      setLoadingCategories((prev) => new Set(prev).add(categoryName));

      try {
        const currentPage = categoryPages[categoryName] || 1;
        const nextPage = currentPage + 1;

        const payload = {
          type: isVideo ? 'video' : 'documents',
          limit: 5,
          page: nextPage,
          sort: sort || 'agent-name-asc',
          category_name: categoryName,
          ...(searchQuery && { search: searchQuery }),
        };

        const response = await getAgentsMutation(payload);

        if (response?.data && Array.isArray(response.data)) {
          setAgentsData((prevData) => {
            const updatedData = prevData.map((category) => {
              if (category.category_name === categoryName) {
                const updatedCategory = {
                  ...category,
                  agents: [...category.agents, ...response.data] as IAgent[],
                  count: category.count + response.data.length,
                };
                return updatedCategory;
              }

              return category;
            });

            return [...updatedData];
          });

          setCategoryPages((prev) => ({
            ...prev,
            [categoryName]: nextPage,
          }));
        }
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: err.response?.data.message || errorLang.tryAgain,
          duration: 3000,
        });
      } finally {
        setLoadingCategories((prev) => {
          const newSet = new Set(prev);
          newSet.delete(categoryName);
          return newSet;
        });
      }
    },
    [categoryPages, isVideo, searchQuery, sort, getAgentsMutation],
  );

  // Filter agents based on favorites when isFavorite is true
  const displayAgents = useMemo(() => {
    if (!isFavorite) return agentsData;

    return agentsData
      .map((category) => ({
        ...category,
        agents: category.agents.filter((agent: IAgent) =>
          favoriteAgents.some(
            (favAgent: Agent) => favAgent.label === agent?.agent_name,
          ),
        ),
      }))
      .filter((category) => category.agents.length > 0);
  }, [agentsData, isFavorite, favoriteAgents]);

  const inputs = useMemo(() => {
    if (Array.isArray(selectedAgent?.prompt_variables)) {
      return selectedAgent.prompt_variables.map((item: any) => ({
        key: item.display_name,
        value: item.value,
        mode: item.mode,
        tool: item.tools,
      }));
    }
    return [];
  }, [selectedAgent]);

  const getMappedPromptVariables = (agent: IAgent) => {
    if (Array.isArray(agent?.prompt_variables)) {
      return agent.prompt_variables.map((item: any) => ({
        key: item.display_name,
        value: item.value,
        mode: item.mode,
        tool: item.tools,
      }));
    }
    return [];
  };

  const variants = {
    hidden: { opacity: 0, x: -100 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: 'spring', damping: 30, stiffness: 300 },
    },
    exit: {
      opacity: 0,
      x: 100,
      transition: { type: 'spring', damping: 30, stiffness: 300 },
    },
  };

  const handleCardClick = (agent: IAgent) => {
    setSelectedAgent(agent);
    setMode(agent._id);
    setIsCardClicked(true);
    setOpenAccordionId((prevId) => (prevId === agent._id ? '' : agent._id));
  };

  // Initialize agents data when main data loads
  useEffect(() => {
    if (mainAgentsData.length > 0) {
      setAgentsData(mainAgentsData);
    }
  }, [mainAgentsData]);

  // Reset state when search or sort changes
  useEffect(() => {
    setCategoryPages({});
    setLoadingCategories(new Set());
    setAgentsData(mainAgentsData);
  }, [searchQuery, sort, mainAgentsData]);

  // Update loading state
  useEffect(() => {
    setIsAgentsLoading(getAgentsIsLoading);
  }, [getAgentsIsLoading, setIsAgentsLoading]);

  // Update prompts when inputs change
  useEffect(() => {
    setPrompts(inputs);
    setInputValues(inputs.map(() => ''));
  }, [inputs, setPrompts, setInputValues]);

  // Loading state
  if (getAgentsIsLoading && displayAgents.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, idx) => {
          return (
            <div
              key={`myAgentFolder-skeleton-key-${Math.random() + idx}`}
              className="w-full"
            >
              <MakeWithAiAgentSkeleton
                duration={Math.floor(Math.random() * 10) + 1}
              />
            </div>
          );
        })}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="mb-4 text-red-500">Failed to load agents</p>
        <Button
          onClick={() => window.location.reload()}
          variant="outline"
          size="sm"
        >
          Retry
        </Button>
      </div>
    );
  }

  // Empty state for Favorite agents
  if (displayAgents.length === 0 && isFavorite) {
    return <EmptyDashboard className="-mt-5" />;
  }

  return (
    <div>
      {displayAgents.map((category) => {
        const isCategoryLoading = loadingCategories.has(category.category_name);

        return (
          <Accordion
            type="single"
            defaultValue="item-1"
            collapsible
            key={category.category_name}
          >
            <AccordionItem className="!border-0" value="item-1">
              <AccordionTrigger className="justify-start gap-2 px-0 pt-0 font-semibold">
                <FaAngleDown />

                {category?.category_name || 'All'}
              </AccordionTrigger>
              <AccordionContent className="flex flex-col gap-[10px] pl-4 pr-2.5">
                <AnimatePresence>
                  {category?.agents.map((agent: IAgent) => (
                    <Accordion
                      type="single"
                      collapsible
                      key={agent?._id}
                      value={openAccordionId || ''}
                    >
                      <AccordionItem className="!border-0" value={agent._id}>
                        <AccordionTrigger className="p-0">
                          <motion.div
                            key={agent?._id}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={variants}
                            className="w-full"
                          >
                            <CustomAICard
                              key={agent?._id}
                              description={agent?.agent_description}
                              title={agent?.agent_name}
                              value={agent?.agent_name}
                              avatar={agent?.avatar!}
                              onClick={() => handleCardClick(agent)}
                            />
                          </motion.div>
                        </AccordionTrigger>

                        <AccordionContent className="mt-4 flex flex-col gap-y-4 pl-4 pr-2.5">
                          <InstructBotObjectives
                            objectiveInput={
                              getMappedPromptVariables(agent) || []
                            }
                          />
                          <Button
                            variant="secondary"
                            size="sm"
                            className="w-[78px]"
                            disabled={
                              inputValues.some((value) => !value) ||
                              botResponse.isTyping
                            }
                            onClick={() => {
                              setShowPdfViewer(false);
                              setActiveIcon([]);
                              setShowDocumentChat(false);
                              setShowMakeWithAiContent(true);
                              handleQuery({
                                fileId: fileId!,
                                transcribedId: transcribedId!,
                                chatHistoryRefetch,
                              });
                              setIsGenerateClicked(true);
                            }}
                          >
                            Generate
                          </Button>
                          <hr className="border-stroke-card" />
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  ))}

                  {isCategoryLoading && (
                    <div
                      key={`myAgentFolder-skeleton-key-${Math.random()}`}
                      className="w-full"
                    >
                      <MakeWithAiAgentSkeleton />
                    </div>
                  )}
                </AnimatePresence>

                {/* Category-specific Show More Button */}
                {!isFavorite &&
                  category?.count < category?.total &&
                  category?.total > 5 &&
                  !isCategoryLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Button
                        id="makewithai-show-more-button"
                        onClick={() => handleLoadMore(category.category_name)}
                        variant="ghost"
                        disabled={isCategoryLoading}
                        className="px-1.5 transition-all duration-500"
                      >
                        <span className="flex items-center gap-1">
                          Show more
                          <MdKeyboardArrowDown size={15} />
                        </span>
                      </Button>
                    </motion.div>
                  )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        );
      })}
    </div>
  );
};

export default MakeWithAiAgents;
