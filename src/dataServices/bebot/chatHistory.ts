import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IChatFeedbackRequestPayload,
  IChatFeedbackResponsePayload,
  IChatHistoryRequestPayload,
  IChatHistoryResponsePayload,
  IChatMinimapRequestPayload,
  IChatMinimapResponsePayload,
  IChatMinimapShareRequestPayload,
  IContinueChatRequestPayload,
  IContinueChatResponsePayload,
  IDeleteChatRequestPayload,
  IDeleteChatResponsePayload,
  ISelectAgentRequestPayload,
  ISelectAgentResponsePayload,
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  ISharedChatRequestPayload,
  ISharedChatResponsePayload,
  IUpdateActivityMetadataRequestPayload,
  IUpdateChatRequestPayload,
} from '@/lib/typings/IBebotChatHistory';
import { IUpdateChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

let isUpdating = false;

export const chatHistoryService = () => {
  const getChatHistoryDao = async (payload?: IChatHistoryRequestPayload) => {
    const response = await GET<IChatHistoryResponsePayload>({
      url: BEBOT.CHAT.HISTORY,
      params: payload,
    });
    return response.data;
  };

  const getChatHistory = ({
    payload,
    enabled,
    retry,
  }: {
    payload?: IChatHistoryRequestPayload;
    enabled?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<IChatHistoryResponsePayload, Error>(
      ['chat_history', payload],
      async ({ pageParam }: any) => {
        const pagePayload: IChatHistoryRequestPayload = {
          ...(payload as IChatHistoryRequestPayload),
          page: pageParam,
        };
        const response = await getChatHistoryDao(pagePayload);
        return response;
      },
      {
        enabled: enabled && !!payload,
        getNextPageParam: (lastPage: IChatHistoryResponsePayload) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        retry,
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  const getChatMinimap = async (payload: IChatMinimapRequestPayload) => {
    const response = await GET<IChatMinimapResponsePayload>({
      url: BEBOT.CHAT.MINIMAP(payload.chat_room_Id),
    });
    return response.data;
  };

  const getChatMinimapShareChat = async (
    payload: IChatMinimapShareRequestPayload,
  ) => {
    const response = await GET<IChatMinimapResponsePayload>({
      url: BEBOT.CHAT.MINIMAP_SHARECHAT(payload.share_id),
    });
    return response.data;
  };

  const deleteChat = async (payload: IDeleteChatRequestPayload) => {
    const response = await DELETE<IDeleteChatResponsePayload, any>({
      url: BEBOT.CHAT.DELETE(payload.chat_id),
    });
    return response.data;
  };

  const updateChat = async (payload: IUpdateChatRequestPayload) => {
    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHAT.UPDATE,
      data: payload,
    });
    return response.data;
  };

  const updateActivityMetadata = async (
    payload: IUpdateActivityMetadataRequestPayload,
  ) => {
    if (isUpdating) {
      return;
    }

    isUpdating = true;

    try {
      await POST<IUpdateChatRoomResponsePayload>({
        url: BEBOT.CHAT.UPDATE,
        data: payload,
      });
    } finally {
      isUpdating = false;
    }
  };

  const chatFeedback = async (payload: IChatFeedbackRequestPayload) => {
    const response = await POST<IChatFeedbackResponsePayload>({
      url: BEBOT.CHAT.FEEDBACK,
      data: payload,
    });
    return response.data;
  };

  const selectAgent = async (payload: ISelectAgentRequestPayload) => {
    const response = await POST<ISelectAgentResponsePayload>({
      url: BEBOT.CHAT.SELECT_AGENT,
      data: payload,
    });
    return response.data;
  };

  const continueChat = async (payload: IContinueChatRequestPayload) => {
    const response = await POST<IContinueChatResponsePayload>({
      url: BEBOT.CHAT.SHARE.CONTINUE,
      params: payload,
    });
    return response.data;
  };

  const shareChat = async (payload: IShareChatRequestPayload) => {
    const response = await POST<IShareChatResponsePayload>({
      url: BEBOT.CHAT.SHARE.CREATE,
      data: payload,
    });
    return response.data;
  };

  const getSharedChatDao = async (payload: ISharedChatRequestPayload) => {
    const response = await GET<ISharedChatResponsePayload>({
      url: BEBOT.CHAT.SHARE.HISTORY(payload.share_id),
      params: payload,
    });
    return response.data;
  };

  const getSharedChat = ({
    payload,
    enabled,
    retry,
  }: {
    payload: ISharedChatRequestPayload;
    enabled?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<ISharedChatResponsePayload, Error>(
      ['shared_chat_history', payload],
      async ({ pageParam }: any) => {
        const pagePayload: ISharedChatRequestPayload = {
          ...payload,
          page: pageParam || payload.page || 1,
        };
        const response = await getSharedChatDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: ISharedChatResponsePayload) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        keepPreviousData: false,
        staleTime: Infinity,
        retry,
      },
    );
  };

  type PayloadLearnBot = {
    chat_room_id: string;
    agent_id: string;
  };

  const getChatHistoryLeanBot = async (payload: PayloadLearnBot) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<any>({
      url: BEBOT.CHAT.HISTORY,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getChatHistoryLeanBot,
    getChatHistory,
    deleteChat,
    updateChat,
    updateActivityMetadata,
    chatFeedback,
    selectAgent,
    shareChat,
    getSharedChat,
    continueChat,
    getChatMinimap,
    getChatMinimapShareChat,
  };
};
