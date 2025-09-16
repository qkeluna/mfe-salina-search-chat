/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable no-underscore-dangle */
import {
  // useUpdateModelId,
  useGetChatHistory,
} from '@/dataServices/salina';
import { useMutation } from 'react-query';
// import { parseResponse } from '@/lib/helpers/stringHelpers';
import { toast } from '@/components/ui/use-toast';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
// import { useLogStore } from '@/zustand/stores/logStore';
import useGetSuggestedReplyService from '@/dataServices/salina/getSuggestedReply';
import { useLogStore } from '@/zustand/stores/logStore';
import useStreamMessage from './useStreamMessage';

interface Payload {
  chatroomId: string;
  mode: string;
  message: string;
  fileId: string;
  transcribed_id: string;
  youtube_link?: string;
}

export const useSendMessage = () => {
  // const queryClient = useQueryClient();
  const { reset } = useAppEvents(['reset']);
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [searchParams] = useSearchParams();

  const roomIdFromParams = searchParams.get('roomId') || '';
  const fileIdFromParams = searchParams.get('fileId') || '';

  // const { vidToProcess } = useChatWithVideo();
  const {
    selectedModel,
    useImageGenerator,
    generateImage,
    selectedSearchSource,
  } = useMainStore([
    'selectedModel',
    'useImageGenerator',
    'generateImage',
    'selectedSearchSource',
  ]);

  const { logsParameter } = useLogStore();

  const { resetState } = useUploadStore();
  const { useGetSuggestedReply } = useGetSuggestedReplyService();

  const { selectedAgent } = useChatroomStore();
  const { mutateAsync: mutateGetChatHistory } = useMutation(useGetChatHistory);
  const { mutateAsync: mutateGetSuggestedReply } =
    useMutation(useGetSuggestedReply);
  // const { mutateAsync } = useMutation(useUpdateModelId);

  const { handleStreamMessage } = useStreamMessage();
  const { setBotResponse, reset: resetBotResponseValue } =
    useChatBotResponseStore();
  const { refetchChatHistory } = useChatWithVideo();
  // const { logsParameter } = useLogStore();

  const redirectToHome = () => {
    setTimeout(() => {
      navigate('/');
    }, 6000);
  };

  async function getLLMSuggestedReplies(data: any, fileId: string) {
    const { _id, content } = data;
    const payload = {
      user_id: user?._id,
      file_id: fileId,
      remaining_tokens: 10000,
      content,
      chat_id: _id,
      has_link: false,
      timezone: logsParameter?.timezone,
    };

    try {
      const response = await mutateGetSuggestedReply(payload);
      const { questions } = response.data[0];

      setBotResponse({
        suggestedReply: questions,
      });

      setBotResponse({ isDone: true, hasSuggestedReply: true });
    } catch (error) {
      console.error(error);
      resetBotResponseValue();
      // redirectToHome();
    }
  }

  async function getSuggestedReplies(chatroomId: string, fileId: string) {
    if (chatroomId === '') return;

    const payload = {
      chat_room_id: chatroomId,
      page: 1,
    };

    setBotResponse({ isTyping: false });
    try {
      const response: any = await mutateGetChatHistory(payload);
      reset();

      await getLLMSuggestedReplies(response?.data[0], fileId);

      refetchChatHistory();
      resetState();
      // queryClient.invalidateQueries({ queryKey: ['salina_chat_history'] });
    } catch (error) {
      console.error(error);
      resetBotResponseValue();
      redirectToHome();
    }
  }

  const handleOnDoneProgress = () => {
    refetchChatHistory();
    getSuggestedReplies(roomIdFromParams, fileIdFromParams);
    setBotResponse({
      hasSuggestedReply: false,
    });
  };

  const handleOnError = () => {
    resetBotResponseValue();
    toast({
      variant: 'destructive',
      title: chatWithVideo.stream.error.title,
      description: chatWithVideo.stream.error.description,
    });
    // redirectToHome();
  };

  const handleOnProgress = (joinedText: string) => {
    const replaceSuccess = joinedText
      .replace(/\n\n/g, '\n')
      .replace(/\n/g, '\n\n')
      .replace(/"data": \[(.*?)\][\s\S]*/g, '')
      .replace(/"data":.*/g, '')
      .replace(/{\n"tags":.*/g, '')
      .replace(
        /So, you see, we're always passing the buck. And don't realize that the past is caused by the present as the wake of a ship. Flows back from the prowl Now the.*/g,
        '',
      )
      .replace(/.*"image_url":\s*"([^"]+)".*/, '$1');
    // .replace(`"image_url":`, '');

    if (generateImage) {
      refetchChatHistory();
      getSuggestedReplies(roomIdFromParams, fileIdFromParams);
      reset();
      setBotResponse({
        isFetching: false,
        hasSuggestedReply: false,
      });

      return;
    }

    setBotResponse({
      chatJoinedTextResponse: replaceSuccess,
      isTyping: true,
      isDone: false,
      isFetching: false,
    });

    if (joinedText.match(/"data":.*/g) !== null) {
      handleOnDoneProgress();
      // chatBotHistory();
    }
  };

  const sendMessage = async ({
    chatroomId,
    mode,
    message = '',
    fileId,
    transcribed_id,
    youtube_link,
  }: Payload) => {
    const payload = {
      chat_room_id: chatroomId,
      user_id: user?._id,
      mode,
      message,
      remaining_tokens: 100000,
      platform: 'salina',
      model: selectedModel,
      file_id: fileId,
      transcribed_id,
      use_image_generator: useImageGenerator || generateImage || undefined,
      selected_focus: selectedSearchSource
        ? selectedSearchSource.key
        : undefined,
      is_ai_search: selectedSearchSource ? true : undefined,
      agent_name: selectedAgent,
      youtube_link,
      // timezone: logsParameter?.timezone,
    };

    handleStreamMessage(payload, {
      onProgress: handleOnProgress,
      onDoneProgress: handleOnDoneProgress,
      onError: handleOnError,
      isFormData: true,
      streamUrl: `${BEBOT.LLM.UNIFIED_QUERY}`,
    });

    setBotResponse({
      isDone: false,
      isTyping: true,
      isFetching: true,
    });
  };

  return { sendMessage, getSuggestedReplies };
};
