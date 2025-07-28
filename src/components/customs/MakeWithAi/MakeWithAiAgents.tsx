/* eslint-disable no-underscore-dangle */
import MakeWithAiAgentSkeleton from '@/components/customs/Skeletons/MakeWithAiAgentSkeleton';
import { Button } from '@/components/ui';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { makeWithAiService } from '@/dataServices/buboy/makewithai';
import { useHandleMakeWithAIQuery } from '@/hooks/useHandleMakeWithAIQuery';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IMakeWithAIAgent } from '@/lib/typings/IMakeWithAI';
import { cn } from '@/lib/utils';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Agent, useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { FaAngleDown } from 'react-icons/fa';
import { MdKeyboardArrowDown } from 'react-icons/md';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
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
  const { getAgentsDao } = makeWithAiService();
  const { handleQuery } = useHandleMakeWithAIQuery();

  const [openAccordionId, setOpenAccordionId] = useState<string>('');
  const [currentCategoryName, setCurrentCategoryName] = useState('');

  const [agentsData, setAgentsData] = useState<IMakeWithAIAgent[]>([]);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState<boolean>(false);
  const [, setCategoryPages] = useState<{ [key: string]: number }>({});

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

  const { mutateAsync: getAgentsMutation, isLoading: getAgentsIsLoading } =
    useMutation(getAgentsDao);

  const fetchAgentsData = async (categoryName: string, page = 1) => {
    const finalCategoryName =
      sort === 'agent-name-desc' || searchQuery ? '' : categoryName;
    try {
      const payload = {
        type: isVideo ? 'video' : 'documents',
        ...(searchQuery && { search: searchQuery }),
        limit: 5,
        ...(finalCategoryName && { category_name: finalCategoryName }),
        page,
        sort: sort || 'agent-name-asc',
      };

      const response = await getAgentsMutation(payload);

      if (response) {
        if (
          categoryName !== '' &&
          sort !== 'agent-name-desc' &&
          searchQuery === ''
        ) {
          setAgentsData((prev) => {
            // Find the index of the category that matches the categoryName
            const index = prev.findIndex(
              (data) => data.category_name.trim() === categoryName.trim(),
            );

            // If the category exists in the existing data
            if (index !== -1) {
              // Update the existing data at the found index
              const updatedData = [...prev];
              updatedData[index] = {
                ...updatedData[index],
                agents: [
                  ...updatedData[index].agents,
                  ...(response.data as unknown as IAgent[]),
                ],
                count: updatedData[index].count + response.data.length,
              };

              return updatedData;
            }

            // If the category does not exist, return the previous state unchanged
            return prev;
          });
        } else {
          const newAgentsData = response.data.map((categoryData) => ({
            agents: categoryData.agents,
            category_name: categoryData.category_name,
            total: categoryData.total,
            count: categoryData.count,
          }));
          setAgentsData(newAgentsData);
        }

        setCategoryPages((prev) => ({
          ...prev,
          [categoryName]: page,
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetchingNextPage(false);
    }
  };

  const handleNextPage = (categoryName: string) => {
    setIsFetchingNextPage(true);
    setCategoryPages((prev) => {
      const nextPage = (prev[categoryName] || 1) + 1;
      fetchAgentsData(categoryName, nextPage);
      return { ...prev, [categoryName]: nextPage };
    });
  };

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

  const filteredFavoriteAgents = useMemo(() => {
    return favoriteAgents;
  }, [favoriteAgents, searchQuery, sort]);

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
    setOpenAccordionId((prevId) => (prevId === agent._id ? '' : agent._id)); // Toggle open state
  };

  useEffect(() => {
    setPrompts(inputs);
    setInputValues(inputs.map(() => ''));
  }, [inputs]);

  useEffect(() => {
    if (!isFetchingNextPage) {
      fetchAgentsData(currentCategoryName, 1);
    }
  }, [searchQuery, sort, currentCategoryName]);

  useEffect(() => {
    if (getAgentsIsLoading) {
      setIsAgentsLoading(true);
    } else {
      setIsAgentsLoading(false);
    }
  }, [getAgentsIsLoading]);

  if (isFavorite && !getAgentsIsLoading) {
    return (
      <div>
        {agentsData.map((category) => (
          <Accordion type="single" defaultValue="item-1" collapsible>
            <AccordionItem className="!border-0" value="item-1">
              <AccordionTrigger className="justify-start gap-2 px-0 pt-0 font-semibold">
                <FaAngleDown />
                {category?.category_name}
              </AccordionTrigger>
              <AccordionContent className="flex flex-col gap-[10px] pl-4 pr-2.5">
                <AnimatePresence>
                  {category?.agents.filter((agent: IAgent) =>
                    filteredFavoriteAgents.some(
                      (favAgent: Agent) => favAgent.label === agent?.agent_name,
                    ),
                  ).length > 0 ? (
                    <>
                      {category?.agents
                        .filter((agent: IAgent) =>
                          filteredFavoriteAgents.some(
                            (favAgent: Agent) =>
                              favAgent.label === agent?.agent_name,
                          ),
                        )
                        .map((agent: IAgent) => (
                          <Accordion
                            type="single"
                            collapsible
                            key={agent?._id}
                            value={openAccordionId!}
                          >
                            <AccordionItem
                              className="!border-0"
                              value={agent._id}
                            >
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

                      {isFetchingNextPage &&
                        Array.from({ length: 1 }).map((_, idx) => {
                          return (
                            <div
                              key={`myAgentFolder-skeleton-key-${Math.random() + idx} `}
                              className="w-full"
                              style={{ height: `2.5rem` }}
                            >
                              <Skeleton className="h-full w-full rounded-md" />
                            </div>
                          );
                        })}
                    </>
                  ) : (
                    <div>No {category?.category_name} agents found.</div>
                  )}
                </AnimatePresence>
                {category?.count !== category?.total &&
                  category?.total! > 5 &&
                  category?.agents.filter((agent: IAgent) =>
                    filteredFavoriteAgents.some(
                      (favAgent: Agent) => favAgent.label === agent?.agent_name,
                    ),
                  ).length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Button
                        id="makewithai-show-more-button"
                        onClick={() => {
                          setCurrentCategoryName(category.category_name);
                          handleNextPage(category.category_name);
                        }}
                        variant="ghost"
                        disabled={isFetchingNextPage}
                        className={cn('px-1.5 transition-all duration-500')}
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
        ))}
      </div>
    );
  }

  if (getAgentsIsLoading && !isFetchingNextPage) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => {
          return (
            <div
              key={`myAgentFolder-skeleton-key-${Math.random() + idx} `}
              className="w-full"
            >
              <MakeWithAiAgentSkeleton />
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div>
      {agentsData.map((category) => (
        <Accordion
          type="single"
          defaultValue="item-1"
          collapsible
          key={category.category_name}
        >
          <AccordionItem className="!border-0" value="item-1">
            <AccordionTrigger className="justify-start gap-2 px-0 pt-0 font-semibold">
              <FaAngleDown />

              {category.category_name}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-[10px] pl-4 pr-2.5">
              <AnimatePresence>
                {category?.agents?.length > 0 ? (
                  <>
                    {category?.agents.map((agent: IAgent) => (
                      <Accordion
                        type="single"
                        collapsible
                        key={agent?._id!}
                        value={openAccordionId!}
                        // onChange={(id) => setOpenAccordionId(id)}
                      >
                        <AccordionItem
                          className="!border-0"
                          value={agent?._id!}
                        >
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

                    {isFetchingNextPage &&
                      Array.from({ length: 1 }).map((_, idx) => {
                        return (
                          <div
                            key={`myAgentFolder-skeleton-key-${Math.random() + idx} `}
                            className="w-full"
                            style={{ height: `2.5rem` }}
                          >
                            <Skeleton className="h-full w-full rounded-md" />
                          </div>
                        );
                      })}
                  </>
                ) : (
                  <div>No {category?.category_name} agents found.</div>
                )}
              </AnimatePresence>
              {category?.count !== category?.total && category?.total! > 5 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5 }}
                >
                  <Button
                    id="makewithai-show-more-button"
                    onClick={() => {
                      setCurrentCategoryName(category.category_name);
                      handleNextPage(category.category_name);
                    }}
                    variant="ghost"
                    disabled={isFetchingNextPage}
                    className={cn('px-1.5 transition-all duration-500')}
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
      ))}
    </div>
  );
};

export default MakeWithAiAgents;
