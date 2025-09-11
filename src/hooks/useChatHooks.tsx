/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { agentServices } from '@/dataServices/buboy/agentServices';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import useGetSuggestedReplyService from '@/dataServices/salina/getSuggestedReply';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IMessageDeletePayload,
  IMessageUpdatePayload,
} from '@/lib/typings/IAgentChatThread';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IAgentStatsRequestPayload } from '@/lib/typings/IAgentShare';
import {
  IChatFeedbackRequestPayload,
  IChatMinimapRequestPayload,
  IChatMinimapShareRequestPayload,
  IDeleteChatRequestPayload,
  ISelectAgentRequestPayload,
  ISelectAgentResponsePayload,
} from '@/lib/typings/IBebotChatHistory';
import {
  ICreateChatRoomRequestPayload,
  ICreateChatRoomResponsePayload,
} from '@/lib/typings/IBebotChatroom';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import useStreamMessage, { NewStreamMessagePayloads } from './useStreamMessage';

const useChatHooks = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();

  const { updateMessage, deleteMessage } = messageThreadService();
  const { deleteChat, chatFeedback, getChatMinimap, getChatMinimapShareChat } =
    chatHistoryService();
  const { useGetSuggestedReply } = useGetSuggestedReplyService();
  const { createChatRoom } = bebotChatroomService();
  const { selectAgent } = chatHistoryService();
  const { createChatThread } = chatThreadService();
  const { agentStatsView, agentStatsShare, agentStatsPrompt } = agentServices();

  const { mutateAsync: mutateGetSuggestedReply } =
    useMutation(useGetSuggestedReply);
  const { mutateAsync: mutateUpdateBuboyChat } = useMutation(updateMessage);
  const { mutateAsync: mutateDeleteBuboyChat } = useMutation(deleteMessage);
  const { mutateAsync: deleteChatMutation } = useMutation(deleteChat);
  const { mutateAsync: chatFeedbackMutation } = useMutation(chatFeedback);
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);
  const { mutateAsync: agentStatsViewMutation } = useMutation(agentStatsView);
  const { mutateAsync: agentStatsShareMutation } = useMutation(agentStatsShare);
  const { mutateAsync: agentStatsPromptMutation } =
    useMutation(agentStatsPrompt);
  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);
  const { mutateAsync: getChatMinimapMutation } = useMutation(getChatMinimap);
  const { mutateAsync: getChatMinimapShareChatMutation } = useMutation(
    getChatMinimapShareChat,
  );

  const { fileList, setFileList } = useFileStore();
  const { user } = useAuthStore();
  const { chat, setChat, payloads, setPayloads } = useChatStore([
    'chat',
    'setChat',
    'payloads',
    'setPayloads',
  ]);
  const { setThreadId, setCurrentThreadId } = useAgentListStore([
    'setThreadId',
    'setCurrentThreadId',
  ]);
  const { setIsShareLoading } = useAgentListStore(['setIsShareLoading']);
  const { handleStreamMessageNew } = useStreamMessage();

  const handleUpdateSelectedAgent = (
    payload: ISelectAgentRequestPayload,
    onSuccess?: (response: ISelectAgentResponsePayload) => void,
  ) => {
    selectAgentMutation(payload, {
      onSuccess: (response: ISelectAgentResponsePayload) => {
        if (onSuccess) onSuccess(response);
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleCreateChatRoom = (
    payload: ICreateChatRoomRequestPayload,
    onSuccess?: (response: ICreateChatRoomResponsePayload) => void,
  ) => {
    createChatroomMutation(payload, {
      // console.log(response);
      onSuccess: (response) => {
        if (onSuccess) {
          onSuccess(response);
        }
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleSelectAgent = ({
    agent,
    chat_thread_id,
    folderName,
  }: {
    agent: IAgent;
    chat_thread_id: string;
    folderName?: string;
  }) => {
    const agentType = agent?.agent_type?.replace('_', '');

    const redirectOnSuccess = () => {
      // setChat({
      //   ...chat,
      //   instructChatActive: false,
      //   instruchPanelActive: 'history',
      // });
      setPayloads({ ...payloads, chatThreadId: chat_thread_id });
      setThreadId(chat_thread_id);
      setCurrentThreadId(chat_thread_id);
      navigate(
        `/agents/chat?agent=${agentType}&chatThreadId=${chat_thread_id}&agentId=${agent._id}`,
        {
          state: {
            prevPath: folderName ? pathname : '',
            prevPathName: folderName,
          },
        },
      );
    };

    // const selectAgentOnSuccess = (
    //   response: IChatThreadCreateRequestPayload,
    // ) => {
    //   const payload: ISelectAgentRequestPayload = {
    //     agent_name: agent.agent_name,
    //     // chat_room_id: response.chat_room_id,
    //   };

    //   handleUpdateSelectedAgent(payload, () => redirectOnSuccess(response));
    // };

    const onSuccess = () => {
      switch (agentType) {
        case 'instructbot':
          redirectOnSuccess();
          break;
        case 'chatbot':
          redirectOnSuccess();
          break;

        default:
          break;
      }
    };

    onSuccess();
  };

  const handleSelectAgents = (agent: IAgent, isLearn?: boolean) => {
    const agentType = agent?.agent_type?.replace('_', '');

    const redirectOnSuccess = (response: ICreateChatRoomResponsePayload) => {
      setChat({ ...chat, instructChatActive: false });
      navigate(
        `/chat/agent?agent=${agentType}&chatRoomId=${response.data}&agentId=${agent._id}`,
      );
    };

    const handleOnLearnFunction = (
      response: ICreateChatRoomResponsePayload,
    ) => {
      return response;
    };

    const selectAgentOnSuccess = (response: ICreateChatRoomResponsePayload) => {
      const payload: ISelectAgentRequestPayload = {
        agent_name: agent.agent_name,
        chat_room_id: response.data,
      };

      handleUpdateSelectedAgent(payload, () =>
        isLearn ? handleOnLearnFunction(response) : redirectOnSuccess(response),
      );
    };

    const onSuccess = (response: ICreateChatRoomResponsePayload) => {
      // console.log({ onSuccess: response });
      switch (agentType) {
        case 'instructbot':
          redirectOnSuccess(response);
          break;
        case 'chatbot':
          selectAgentOnSuccess(response);
          break;

        default:
          break;
      }
    };

    handleCreateChatRoom({ is_ai_search: false }, onSuccess);
  };

  const handleGetChatMinimap = async (
    payload: IChatMinimapRequestPayload,
    onSuccess?: (response: any) => void,
    onError?: (error: any) => void,
  ) => {
    try {
      const response = await getChatMinimapMutation(payload);
      if (onSuccess) onSuccess(response);
      return response;
    } catch (error) {
      if (onError) {
        onError(error);
      } else {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description:
            (error as any).response?.data.message || errorLang.tryAgain,
        });
      }
      throw error;
    }
  };

  const handleGetChatMinimapShareChat = async (
    payload: IChatMinimapShareRequestPayload,
    onSuccess?: (response: any) => void,
    onError?: (error: any) => void,
  ) => {
    try {
      const response = await getChatMinimapShareChatMutation(payload);
      if (onSuccess) onSuccess(response);
      return response;
    } catch (error) {
      if (onError) {
        onError(error);
      } else {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description:
            (error as any).response?.data.message || errorLang.tryAgain,
        });
      }
      throw error;
    }
  };

  const handleDeleteChat = (payload: IDeleteChatRequestPayload) => {
    deleteChatMutation(payload, {
      onSuccess: () => {
        if (chat.refetch) chat.refetch();
        queryClient.invalidateQueries(['chat_history']);
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleChatFeedback = (payload: IChatFeedbackRequestPayload) => {
    chatFeedbackMutation(payload, {
      onSuccess: () => {
        if (chat.refetch) chat.refetch();
        queryClient.invalidateQueries(['chat_history']);
      },

      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleSuggestReply = async (
    payload: {
      chat_id: string;
      content: string;
      remaining_tokens: number;
      user_id?: string;
    },
    refetch?: () => void,
  ) => {
    try {
      const response = await mutateGetSuggestedReply(payload);
      if (response.success && chat.refetch) chat.refetch();
      if (response.success && refetch) refetch();
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendMessage = (payload: {
    message: string;
    is_ai_search?: boolean;
    selected_focus?: string | undefined;
    isGenerateImage?: boolean;
    initialAction?: () => void;
  }) => {
    if (!payload.message) return;
    const newPayloads: NewStreamMessagePayloads = {
      chat_room_id: payloads.chatRoomId!,
      message: payload.message,
      is_ai_search: payload.is_ai_search,
      selected_focus: payload.is_ai_search ? payload.selected_focus : undefined,
      model: chat.activeBot?.model,
      mode: payloads.mode,
      remaining_tokens: payloads.remaining_tokens,
      platform: payloads.platform,
      agent_name: chat.latestChat?.agent_name[0] || chat.latestChat?.agent_name,
      isGenerateImage: payload.isGenerateImage,
      user_id: user._id,
    };

    if (payload.initialAction) payload.initialAction();

    setPayloads({ ...payloads, message: payload.message });
    setChat({ ...chat, botIsTyping: true });

    const handleReset = () => {
      if (chat.refetch) chat.refetch();
    };

    const handleError = () => {
      if (fileList.length > 0) setFileList([]);
      setPayloads({ ...payloads, message: '' });
      setChat({ ...chat, chatJoinedTextResponse: '', botIsTyping: false });
    };

    const doneProgress = () => {
      handleReset();
    };

    handleStreamMessageNew(newPayloads, {
      onProgress: (joinedText: string) => {
        setChat({
          ...chat,
          chatJoinedTextResponse: joinedText,
          botIsTyping: true,
        });
      },
      onDoneProgress: doneProgress,
      onError: handleError,
    });
  };

  const handleBuboyMessageFormat = (title: string, input: string) => {
    return `${title}&nbsp;<span id="parent-span-0" class="py-1 px-2 border border-[#27286D] rounded-full inline-flex items-center gap-2 cursor-pointer" contenteditable="false">${input}</span>&nbsp;`;
  };

  const handleBuboyChat = (
    payload: {
      message: string;
      chat_thread_id: string;
      agent_id: string;
      user_id: string;
      prompt_variables?: Array<{
        [key: string]: { value: any; tool: string | null };
      }>;
      fileAttachment: File[];
      s3url: any;
    },
    abortSignal?: AbortSignal,
  ) => {
    setChat({
      ...chat,
      buboyChatJoinedTextResponse: '',
      buboyBotIsTyping: true,
      instruchPanelActive: 'result',
    });

    handleStreamMessageNew(
      { ...payload, access_token: user.token },
      {
        onProgress: (joinedText: string) => {
          // console.log(joinedText);
          setChat({
            ...chat,
            instruchPanelActive: 'result',
            buboyChatJoinedTextResponse: joinedText,
            buboyBotIsTyping: true,
          });
          // console.log(JSON.stringify(joinedText, null, 2));
        },
        onDoneProgress: () => {
          // if (chat.refetchBuboy) chat.refetchBuboy();
          setChat({
            ...chat,
            instruchPanelActive: 'result',
            buboyBotIsTyping: false,
          });
        },
        onError: () => {
          // eslint-disable-next-line no-console

          setChat({
            ...chat,
            buboyBotIsTyping: false,
          });
        },
        streamUrl: BUBOY.AGENTS.LLM.CHAT,
      },
      abortSignal,
    );
  };

  const handleBuboyUpdateChat = async (
    payload: IMessageUpdatePayload,
    onSuccess?: (response: any) => void,
  ) => {
    try {
      const response = await mutateUpdateBuboyChat(payload);

      if (chat.refetchBuboy) chat.refetchBuboy();
      if (onSuccess) onSuccess(response);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  };

  const handleBuboyDeleteChat = async (
    payload: IMessageDeletePayload,
    onSuccess?: (response: any) => void,
    refetch?: () => void,
  ) => {
    try {
      const response = await mutateDeleteBuboyChat(payload);
      queryClient.invalidateQueries(['message_thread']);
      if (chat.refetchBuboy) chat.refetchBuboy();
      if (onSuccess) onSuccess(response);
      if (refetch) refetch();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
      throw error;
    }
  };

  const handleClickView = async (agentId: string) => {
    try {
      const payload: IAgentStatsRequestPayload = {
        agent_id: agentId,
      };

      await agentStatsViewMutation(payload);
    } catch (error) {
      console.error(error);
    }
  };

  const handleShareStats = async (agentId: string) => {
    setIsShareLoading(true);
    try {
      const payload: IAgentStatsRequestPayload = {
        agent_id: agentId,
      };

      await agentStatsShareMutation(payload);
      setIsShareLoading(false);
      // if (response.success) {
      //   console.log('Shared');
      // }
    } catch (error) {
      console.error(error);
    }
  };

  const handlePromptStats = async (agentId: string) => {
    try {
      const payload: IAgentStatsRequestPayload = {
        agent_id: agentId,
      };

      await agentStatsPromptMutation(payload);

      // if (response.success) {
      //   console.log('Prompt');
      // }
    } catch (error) {
      console.error(error);
    }
  };

  const handleFetchAgentData = async ({ agent }: { agent: IAgent }) => {
    try {
      const createChatThreadResponse = await createChatThreadMutation({
        agent_id: agent?._id,
      });

      const cid = createChatThreadResponse._id;

      handleSelectAgent({ agent, chat_thread_id: cid });
      setThreadId(cid);
      setCurrentThreadId(cid);
    } catch (error) {
      console.error(error);
    }
  };

  return {
    handleCreateChatRoom,
    handleSelectAgent,
    handleSelectAgents,
    handleUpdateSelectedAgent,
    handleGetChatMinimap,
    handleGetChatMinimapShareChat,
    handleDeleteChat,
    handleChatFeedback,
    handleSuggestReply,
    handleSendMessage,
    handleBuboyMessageFormat,
    handleBuboyChat,
    handleBuboyUpdateChat,
    handleBuboyDeleteChat,
    handleClickView,
    handleShareStats,
    handlePromptStats,
    handleFetchAgentData,
  };
};

export default useChatHooks;
