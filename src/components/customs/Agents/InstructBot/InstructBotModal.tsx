/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useChatHooks from '@/hooks/useChatHooks';
import {
  extractServerErrorMessage,
  generateInstructbotPayload,
} from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useEffect, useMemo, useRef } from 'react';
import { useMutation } from 'react-query';
import AgentModule from '../AgentModule';
import Heading from '../../Typography/Heading';
import { Flex } from '../../Wrappers';
import InstructBotObjectives from './InstructBotObjectives';
import InstructOutput from './InstructOutput';

interface Props {
  agent: IAgent;
}

const InstructBotModal = ({ agent }: Props) => {
  // const [prompts, setPrompts] = useState<any[]>();
  const abortControllerRef = useRef<AbortController>();
  const { handleBuboyChat, handlePromptStats } = useChatHooks();
  const { chat, setChat, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'setBuboyResponse',
  ]);
  const { getAgents } = userAgentService();
  const { user } = useAuthStore();
  const { threadId, setThreadId } = useAgentListStore([
    'threadId',
    'setThreadId',
  ]);
  const { inputValues, setInputValues, prompts, setPrompts, selectedOption } =
    useInstructBotStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();
  // const [activeTab, setActiveTab] = useState<string>('generate');

  const { createChatThread } = chatThreadService();
  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);

  // const [inputValues, setInputValues] = useState<string[]>([]);
  // const [selectOpt, setSelectOpt] = useState('');
  // const [selectedTools, setSelectedTools] = useState<Array<string | null>>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const createChatThreadResponse = await createChatThreadMutation({
          agent_id: agent._id,
        });

        const chatThreadId = createChatThreadResponse._id;
        setThreadId(chatThreadId);
      } catch (error) {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message,
        });
      }
    };

    fetchData();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [agent._id]);

  const { isLoading: agentsLoading, data: agents } = getAgents({
    initialPayload: {
      _id: agent._id,
    },
    enabled: !!agent._id,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  // const refetchCommercialUrl = async () => {
  //   await queryClient.invalidateQueries('agents_user_all');
  // };

  // useEffect(() => {
  //   if (!agentsLoading && !agentsError && agents) {
  //     refetchCommercialUrl();
  //   }
  // }, [agentsLoading, agentsError, agents]);

  const inputs = useMemo(() => {
    if (Array.isArray(agent?.prompt_variables)) {
      // Check if prompt_variables is an array
      const combinedKeyValuePair = agent.prompt_variables.map((item) => ({
        key: item.display_name,
        value: item.value,
        mode: item.mode,
        tool: item.tools,
      }));
      return combinedKeyValuePair;
    }
    return [];
  }, [agent?.prompt_variables]);

  const handleGenerate = () => {
    const finalPrompt: string = agent?.prompt! || '';

    if (!finalPrompt) return;

    const modifiedPrompt = generateInstructbotPayload({
      editableContentPrompts: finalPrompt,
      prompts,
      selectedOption,
      fileAttachment,
    });

    const payloads = {
      message: modifiedPrompt.instruction,
      chat_thread_id: threadId,
      agent_id: agent?._id!,
      user_id: user?._id!,
      prompt_variables: modifiedPrompt.promptVariables || [],
      fileAttachment,
      s3url,
    };

    abortControllerRef.current?.abort(); // Cancel any previous request
    abortControllerRef.current = new AbortController();

    setBuboyResponse('');
    setChat({ ...chat, instruchPanelActive: 'result', buboyBotIsTyping: true });
    handleBuboyChat(payloads, abortControllerRef.current?.signal);
    handlePromptStats(agent._id!);
  };

  useEffect(() => {
    // set prompts and input values whenever inputs change
    setPrompts(inputs);
    setInputValues(inputs.map(() => ''));
  }, [inputs]);

  return (
    <Flex className="w-full h-[calc(100vh-190px)]">
      <Flex className="justify-start w-full h-full p-1 bg-background-main rounded-lg">
        <Flex className="w-full h-full border rounded-md border-stroke-card">
          <div className="w-[400px] h-full">
            <div className="flex-1 h-auto p-4 border-b border-stroke-card">
              <Heading className="font-semibold break-all truncate" level={4}>
                {agent?.agent_name}
              </Heading>
              {/* <p className="text-xs break-words line-clamp-3">
                {agent?.agent_description || ''}
              </p> */}
            </div>
            <div className="h-fit max-h-[calc(100vh-375px)] py-3 overflow-auto scrollbar ">
              <div className="pl-4 pr-2 ">
                <InstructBotObjectives objectiveInput={inputs || []} />
              </div>
              {/* <Flex className="relative flex-col gap-5 px-4 pb-6 mt-4">
                {prompts?.map((input: any, index) => {
                  return (
                    <div
                      key={input.key}
                      className="flex flex-col gap-2 max-h-[200px] w-full"
                    >
                      <div className="flex justify-between w-full gap-1">
                        <Label
                          htmlFor="prompt"
                          className="flex items-center w-full pb-1"
                        >
                          {input.key}
                        </Label>
                        <div className="flex items-end justify-end w-fit">
                          <Select
                            onValueChange={(value) => {
                              const newSelectedTools = [...selectedTools];
                              newSelectedTools[index] = value;
                              setSelectedTools(newSelectedTools);

                              const updatedSelectedTools = newSelectedTools.map(
                                (tool, i) => (i === index ? tool : null),
                              );
                              setSelectedTools(updatedSelectedTools);
                            }}
                          >
                            <SelectTrigger className="w-auto min-w-[120px] border-none p-0 h-5 shadow-none focus:ring-transparent">
                              <Wrench2 className="w-4 h-4 mr-1" />
                              <SelectValue
                                placeholder={selectedTools[index] || 'Tools'}
                              >
                                {selectedTools[index]
                                  ? selectedTools[index] === 'any'
                                    ? 'Web Search'
                                    : (selectedTools[index]
                                        ?.charAt(0)
                                        ?.toUpperCase() ?? '') +
                                      (selectedTools[index]?.slice(1) ?? '')
                                  : 'Tools'}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="arxiv">Arxiv</SelectItem>
                              <SelectItem value="reddit">Reddit</SelectItem>
                              <SelectItem value="tiktok">Tiktok</SelectItem>
                              <SelectItem value="youtube">Youtube</SelectItem>
                              <SelectItem value="any">Web Search</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {input.mode === 'shortAnswer' && (
                        <Input
                          id={`instruct-bot-prompts-${index}`}
                          onChange={(e) => {
                            const { value } = e.target;
                            setPrompts((prev) => {
                              const modifiedPrompts = prev?.map((obj, idx) => {
                                if (idx === index) {
                                  return { ...obj, value: e.target.value };
                                }
                                return obj;
                              });
                              return modifiedPrompts;
                            });
                            setInputValues((prevValues) => {
                              const updatedValues = [...prevValues];
                              updatedValues[index] = value;
                              return updatedValues;
                            });
                          }}
                          placeholder="Enter response"
                          className="truncate"
                          maxLength={90}
                          isAgent
                          inputs={inputValues[index]?.length || 0}
                        />
                      )}
                      {input.mode === 'longAnswer' && (
                        <Textarea
                          id={`instruct-bot-prompts-${index}`}
                          onChange={(e) => {
                            const { value } = e.target;
                            setPrompts((prev) => {
                              const modifiedPrompts = prev?.map((obj, idx) => {
                                if (idx === index) {
                                  return { ...obj, value: e.target.value };
                                }
                                return obj;
                              });
                              return modifiedPrompts;
                            });
                            setInputValues((prevValues) => {
                              const updatedValues = [...prevValues];
                              updatedValues[index] = value;
                              return updatedValues;
                            });
                          }}
                          className="h-[150px] scrollbar resize-none"
                          placeholder="Enter Response"
                        />
                      )}
                      {input.mode === 'multipleChoice' && (
                        <RadioGroup
                          onValueChange={(e) => {
                            setSelectOpt(e);
                            setInputValues((prevValues) => {
                              const updatedValues = [...prevValues];
                              updatedValues[index] = e;
                              return updatedValues;
                            });
                          }}
                        >
                          {input.value.map(
                            (option: any, optionIndex: number) => (
                              <div
                                key={optionIndex}
                                className="flex items-center w-full"
                              >
                                <RadioGroupItem value={option.value_name} />
                                <div className="w-full mr-2">
                                  <Input
                                    id={`input-${index}`}
                                    className="w-full px-2 py-2 text-sm border-none rounded-md shadow-none pointer-events-none focus-visible:ring-transparent focus-visible:placeholder:text-secondary-500 focus-visible:placeholder:font-semibold placeholder:text-gray-600 "
                                    value={option.value_name as string}
                                    // onChange={(event) =>
                                    //   handleInputChange(event, option.id)
                                    // }
                                    contentEditable={false}
                                    maxLength={90}
                                  />
                                </div>
                              </div>
                            ),
                          )}
                        </RadioGroup>
                      )}
                    </div>
                  );
                })}
              </Flex> */}
            </div>

            <div className="fixed items-center justify-between w-full pt-3 pl-4 bottom-14">
              <Button
                size="sm"
                id="instruct-bot-generate"
                disabled={
                  inputValues.some((value) => !value) || chat.buboyBotIsTyping
                }
                onClick={handleGenerate}
                className="py-0"
              >
                Generate
              </Button>
            </div>
          </div>
          <div className="h-auto w-[400px]">
            <InstructOutput />
          </div>
          <AgentModule
            agents={agentsDataMemo}
            // refetch={refetchAgents}
            isModal
            isAgentsLoading={agentsLoading}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};

export default InstructBotModal;
