import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAddNotesToChatRequestPayload,
  IAddNotesToChatResponsePayload,
  IChatRoomAutoGenerateResponsePayload,
  IChatRoomRequestPayload,
  IChatRoomResponsePayload,
  IChatroomAutoGenerateRequestPayload,
  ICreateChatRoomRequestPayload,
  ICreateChatRoomResponsePayload,
  IDeleteChatRoomRequestPayload,
  IDeleteChatRoomResponsePayload,
  IUpdateChatRoomRequestPayload,
  IUpdateChatRoomResponsePayload,
} from '@/lib/typings/IBebotChatroom';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const bebotChatroomService = () => {
  const getChatRoomDao = async (payload?: IChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.ROOMS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getChatRoom = ({
    payload,
    enabled,
    retry = 3,
    refetchOnWindowFocus = true,
  }: {
    payload: IChatRoomRequestPayload;
    enabled: boolean;
    retry?: number;
    refetchOnWindowFocus?: boolean;
  }) => {
    return useQuery<IChatRoomResponsePayload, Error>(
      ['chatrooms', payload],
      () => getChatRoomDao(payload),
      { enabled, staleTime: Infinity, retry, refetchOnWindowFocus },
    );
  };

  // payload: IChatRoomRequestPayload,
  // enabled: boolean,
  // queryKeyName: string = 'infinite_chatrooms',
  // staleTime: number = Infinity,

  const getInfiniteChatrooms = ({
    payload,
    enabled,
    queryKeyName = 'infinite_chatrooms',
    staleTime = Infinity,
  }: {
    payload: IChatRoomRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IChatRoomResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getChatRoomDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IChatRoomResponsePayload) => {
          const nextPage = (lastPage?.meta?.pagination?.current_page || 0) + 1;
          return nextPage <= lastPage?.meta?.pagination?.total_pages
            ? nextPage
            : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  const createChatRoom = async (payload: ICreateChatRoomRequestPayload) => {
    const formData = new FormData();
    const transformedPayload = transformPayload(payload);

    formData.append('token', transformedPayload);

    const response = await POST<ICreateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.CREATE,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  };

  const updateChatRoom = async (payload: IUpdateChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.UPDATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const deleteChatRoom = async (payload: IDeleteChatRoomRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await DELETE<IDeleteChatRoomResponsePayload, any>({
      url: BEBOT.CHATROOM.DELETE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const autoGenerateChatroomName = async (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IChatRoomAutoGenerateResponsePayload>({
      url: BEBOT.CHATROOM.AUTO_GENERATE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const addNotesToChatroom = async (payload: IAddNotesToChatRequestPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<IAddNotesToChatResponsePayload>({
      url: BEBOT.CHATROOM.ADD_REFERENCE,
      data: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  return {
    getChatRoom,
    createChatRoom,
    updateChatRoom,
    getInfiniteChatrooms,
    deleteChatRoom,
    autoGenerateChatroomName,
    addNotesToChatroom,
  };
};
