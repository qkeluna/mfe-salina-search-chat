import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IChatThreadCreateRequestPayload,
  IChatThreadCreateResponsePayload,
  IGetChatThreadFilesRequestPayload,
  IGetChatThreadFilesResponsePayload,
  IGetGuestMessagesRequestPayload,
  IGetGuestMessagesResponsePayload,
  IGuestChatThreadCreateRequestPayload,
  IGuestChatThreadCreateResponsePayload,
  IShareAgentMessagesRequestPayload,
  IShareAgentMessagesResponsePayload,
  IShareNewChatRequestPayload,
  IShareNewChatResponsePayload,
  IUpdateChatThreadFileRequestPayload,
  IUpdateChatThreadFileResponsePayload,
} from '@/lib/typings/IAgentChatThread';
import {
  IGetChatAgentMessagePayload,
  IGetChatAgentMessageResponse,
} from '@/lib/typings/IBuboy';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { POST, GET } = useAxios();

export const chatThreadService = () => {
  const createChatThread = async (
    payload?: IChatThreadCreateRequestPayload,
  ) => {
    const transformedPayload =
      transformPayload<IChatThreadCreateRequestPayload>(payload);
    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<IChatThreadCreateResponsePayload>({
      url: BUBOY.AGENTS.CHAT_THREADS.CREATE,
      data: formData,
    });

    return response.data;
  };

  const getChatThread = async (payload?: IGetChatAgentMessagePayload) => {
    const transformedPayload =
      transformPayload<IGetChatAgentMessagePayload>(payload);
    // const formData = new FormData();
    // formData.append('token', transformedPayload);
    const response = await GET<IGetChatAgentMessageResponse>({
      url: BUBOY.AGENTS.MESSAGE.ALL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const createGuestChatThread = async (
    payload?: IGuestChatThreadCreateRequestPayload,
  ) => {
    const transformedPayload =
      transformPayload<IGuestChatThreadCreateRequestPayload>(payload);
    const formData = new FormData();
    formData.append('token', transformedPayload);
    const response = await POST<IGuestChatThreadCreateResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.SHARE_CREATE_CHAT,
      data: formData,
    });
    return response.data;
  };

  const getGuestChatThread = async (
    payload?: IGetGuestMessagesRequestPayload,
  ) => {
    const transformedPayload =
      transformPayload<IGetGuestMessagesRequestPayload>(payload);

    const response = await GET<IGetGuestMessagesResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.ALL_LOGOUT,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getGuestMessages = (
    payload?: IGetGuestMessagesRequestPayload,
    enabled?: boolean,
  ) => {
    return useInfiniteQuery<IGetGuestMessagesResponsePayload, Error>(
      ['guest_chatThread', payload],
      async ({ pageParam }: any) => {
        const pagePayload: IGetGuestMessagesRequestPayload = {
          ...(payload as IGetGuestMessagesRequestPayload),
          page: pageParam,
        };
        const response = await getGuestChatThread(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IGetGuestMessagesResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime: Infinity,
      },
    );
  };

  const shareAgentMessages = async (
    payload?: IShareAgentMessagesRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IShareAgentMessagesResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.SHARE_CREATE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const shareContinueChat = async (payload?: IShareNewChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IShareNewChatResponsePayload>({
      url: BUBOY.AGENTS.MESSAGE.CONTINUE_CHAT,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getChatThreadFilesDao = async (
    payload?: IGetChatThreadFilesRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IGetChatThreadFilesResponsePayload>({
      url: BUBOY.AGENTS.CHAT_THREADS.FILES,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getChatThreadFiles = ({
    payload,
    enabled,
    retry,
  }: {
    payload?: IGetChatThreadFilesRequestPayload;
    enabled?: boolean;
    retry?: number;
  }) => {
    return useInfiniteQuery<IGetChatThreadFilesResponsePayload, Error>(
      ['chat_thread_files', payload],
      async ({ pageParam }: any) => {
        const pagePayload: IGetChatThreadFilesRequestPayload = {
          ...(payload as IGetChatThreadFilesRequestPayload),
          page: pageParam,
        };
        const response = await getChatThreadFilesDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage) => {
          const nextPage = (lastPage?.meta?.page || 0) + 1;
          return nextPage <= lastPage?.meta?.total_pages ? nextPage : undefined;
        },
        staleTime: Infinity,
        retry,
        keepPreviousData: false,
      },
    );
  };

  const updateChatThreadFile = async (
    payload: IUpdateChatThreadFileRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IUpdateChatThreadFileResponsePayload>({
      url: BUBOY.AGENTS.CHAT_THREADS.UPDATE,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    createChatThread,
    getChatThread,
    createGuestChatThread,
    getGuestChatThread,
    getGuestMessages,
    shareAgentMessages,
    shareContinueChat,
    getChatThreadFilesDao,
    getChatThreadFiles,
    updateChatThreadFile,
  };
};
