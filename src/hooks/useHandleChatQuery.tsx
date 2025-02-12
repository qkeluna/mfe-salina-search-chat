/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { createXHRError } from '@/lib/helpers/xhrErrors';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { ActivityItem, MessageType } from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { ILogsParams } from '@/zustand/stores/logStore';
import Bugsnag from '@bugsnag/js';
import { useState } from 'react';
import { QueryClient } from 'react-query';

interface HandleChatQueryProps {
  fileList: File[];
  query: string | null;
  messages: MessageType[];
  logsParameter: ILogsParams | undefined;
  selectedModel: string;
  selectedFocus: string | undefined;
  aiSearch: string | undefined;
  selectedPlatform: string;
  queryClient: QueryClient;
  setTimelineData: (timelineData: ActivityItem[]) => void;
  setChatStoreBotTyping: (botTyping: boolean) => void;
  setFileList: (fileList: File[]) => void;
  setMessages: (value: React.SetStateAction<MessageType[]>) => void;
  chatRoomRefetch: () => void;
  chatHistoryRefresh: () => void;
  setIsDoneGeneratingActivity: (isDoneGeneratingActivity: boolean) => void;
  handleUpdateChatroom: (
    roomId: string,
    isSummarized: boolean,
    model: string,
  ) => void;
  getPDFUrl: (file_id: string) => void;
  setShowPdfViewer: (showPdfViewer: boolean) => void;
}

export const useHandleChatQuery = ({
  fileList,
  query,
  messages,
  selectedModel,
  logsParameter,
  selectedFocus,
  aiSearch,
  selectedPlatform,
  queryClient,
  setTimelineData,
  setChatStoreBotTyping,
  setFileList,
  setMessages,
  chatRoomRefetch,
  chatHistoryRefresh,
  setIsDoneGeneratingActivity,
  handleUpdateChatroom,
  getPDFUrl,
  setShowPdfViewer,
}: HandleChatQueryProps) => {
  const [isRequestPending, setIsRequestPending] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [botResponse, setBotResponse] = useState('');

  const { getNewToken } = newTokenService();
  const { socket } = useWebSocket();

  const { user, salinaToken, setSalinaToken } = useAuthStore();

  // create form data
  const createFormData = ({
    chat_room_id,
    message,
    mode,
    transcribed_id,
    file_type,
    video_source,
    file_id,
    agent_name,
    is_suggest_reply,
    isGenerateImage,
    platform,
  }: HandleQueryType) => {
    const formData = new FormData();

    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chat_room_id);
    formData.append('message', message || query || '');
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('access_token', user.token);
    formData.append('is_suggest_reply', `${is_suggest_reply}`);

    if (fileList.length > 0 && !mode) {
      formData.append('files', fileList[0]);
    }

    if (transcribed_id) {
      formData.append('transcribed_id', transcribed_id!);
    }

    if (
      file_type !== 'video' &&
      file_type !== 'audio' &&
      file_type !== 'pdf' &&
      video_source
    ) {
      formData.append('youtube_link', video_source!);
    }

    if (file_id && file_id.length > 1) {
      formData.append('file_id', file_id);
    }

    if (mode) {
      formData.append('mode', mode);
    }

    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
    }

    if (platform || selectedPlatform) {
      formData.append('platform', platform || selectedPlatform);
    }

    if (isGenerateImage) {
      formData.append('use_image_generator', 'true');
      formData.append('is_ai_search', 'false');
      formData.append('selected_focus', 'any');
    } else if (agent_name && agent_name !== '' && !isGenerateImage) {
      formData.append('agent_name', agent_name);
    } else if (
      !selectedFocus ||
      selectedFocus === 'salina' ||
      (file_id !== '' && mode === 'short_summarize')
    ) {
      formData.append('is_ai_search', 'false');
    } else if (
      (aiSearch || selectedFocus) &&
      !isGenerateImage &&
      fileList.length === 0
    ) {
      formData.append('is_ai_search', 'true');
      if (selectedFocus) {
        formData.append('selected_focus', selectedFocus);
      }
    } else if (aiSearch && file_id === '' && fileList.length > 0) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }

    return formData;
  };

  // get endpoint
  const getEndpoint = (queryFocus: string) => {
    if (queryFocus === 'any') {
      return BEBOT.LLM.WEB_SEARCH;
    }

    return BEBOT.LLM.UNIFIED_QUERY;
  };

  // handle error
  const handleXHRError = async (xhr: XMLHttpRequest, endpoint: string) => {
    const error = createXHRError(xhr, endpoint);
    Bugsnag.notify(error);
    setIsBotTyping(false);
    setChatStoreBotTyping(false);
    setTimelineData([]);
    setIsRequestPending(false);

    if (fileList.length > 0) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: 'The file you uploaded is too large.',
        duration: 2500,
      });
      setFileList([]);
    } else {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: xhr.statusText || errorLang.tryAgain,
        duration: 2500,
      });
    }

    const removeFile = messages.splice(-2);
    setMessages(removeFile);
  };

  // process streaming response
  const processStreamingResponse = async (
    xhr: XMLHttpRequest,
    mode: string | undefined,
    platform: string | undefined,
    file_id: string,
    chat_room_id: string,
  ) => {
    if (
      xhr.responseText.includes('{"data": [{"file_id":') ||
      xhr.responseText.includes('"data": ["file_id":') ||
      xhr.responseText.includes('"data": [{') ||
      xhr.responseText.includes('"data": [') ||
      xhr.responseText.includes('image_url')
    ) {
      queryClient.invalidateQueries(['chat_history']);
      await chatHistoryRefresh();
      setIsDoneGeneratingActivity(true);

      if (mode === 'short_summarize') {
        handleUpdateChatroom(chat_room_id as string, true, selectedModel);
        window.history.replaceState({}, '');
        setBotResponse('');

        if (platform === 'bebot') {
          getPDFUrl(file_id);
        } else if (platform === 'salina') {
          setShowPdfViewer(false);
        }
      }

      if (fileList.length > 0) {
        setFileList([]);
      }

      if (xhr.responseText.includes('image_url')) {
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
      }
    } else {
      const splitText = xhr.responseText.split('}{');
      const cleanText = splitText.map((item) =>
        item
          // .replace(`"content": "`, '')
          // .replace(/"$/, '')
          // .replace('{', '')
          // .replace('}', '')
          // .replace('\\"', '"')
          // .replace('\\n\\n', '\n\n')
          // .replace('\\n', '\n')
          // .replace('\\u', ''), // commented out because of the \u issue not showing the emojis
          .replace(`"content": "`, '')
          .replace(/"$/, '')
          .replace('\\"', '"')
          .replace('\\n\\n', '\n\n')
          .replace('\\n', '\n')
          .replace(/^{/, '')
          .replace(/}$/, '')
          .replace(/"$/, ''),
      );
      const finalText = cleanText.join('').replace(/"$/, '');
      const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      });

      setBotResponse(joinText);
    }
  };

  // handle progress
  const handleXHRProgress = async (
    xhr: XMLHttpRequest,
    endpoint: string,
    mode: string | undefined,
    platform: string | undefined,
    file_id: string,
    chat_room_id: string,
  ) => {
    if (xhr.status >= 400) {
      const parse: { message: string; data: []; success: boolean } = JSON.parse(
        xhr.responseText,
      );

      if (parse.message === 'Chatroom ID does not exist.') {
        chatRoomRefetch();
      }

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: xhr.statusText || parse.message || errorLang.tryAgain,
        duration: 4000,
      });

      setIsBotTyping(false);
      setChatStoreBotTyping(false);
      setFileList([]);
      setTimelineData([]);

      const removeFile = messages.splice(-2);
      setMessages(removeFile);
      return;
    }

    if (xhr.status >= 500) {
      const error = createXHRError(xhr, endpoint);
      Bugsnag.notify(error);

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: xhr.statusText || errorLang.tryAgain,
        duration: 4000,
      });
      setIsBotTyping(false);
      setChatStoreBotTyping(false);
      setFileList([]);
      setTimelineData([]);

      const removeFile = messages.splice(-2);
      setMessages(removeFile);
      return;
    }

    processStreamingResponse(xhr, mode, platform, file_id, chat_room_id);
  };

  // handle query
  const handleQuery = async ({
    mode,
    transcribed_id,
    file_type,
    video_source,
    file_id,
    message,
    chat_room_id,
    isGenerateImage,
    agent_name,
    is_suggest_reply,
    platform,
    queryFocus,
  }: HandleQueryType & { queryFocus: string }) => {
    if (isRequestPending) return;

    setIsRequestPending(true);
    setIsBotTyping(true);
    setTimelineData([]);

    const xhr = new XMLHttpRequest();
    socket.emit('join_room', chat_room_id || '');

    setMessages((prev) => [
      ...prev,
      {
        type: 'assistant',
        id: '1',
        query_id: prev[prev.length - 1]?.id,
        message: '',
        feedback: null,
      },
    ]);

    const formData = createFormData({
      mode,
      transcribed_id,
      file_type,
      video_source,
      file_id,
      message,
      chat_room_id,
      isGenerateImage,
      agent_name,
      is_suggest_reply,
    });

    const endpoint = getEndpoint(queryFocus);

    xhr.open('POST', endpoint);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;

    xhr.onloadend = () => setIsRequestPending(false);
    xhr.onerror = () => handleXHRError(xhr, endpoint);
    xhr.ontimeout = () => {
      setIsBotTyping(false);
      setTimelineData([]);
      setIsRequestPending(false);
    };

    xhr.onprogress = async () => {
      if (xhr.status === 401) {
        setTimelineData([]);

        const token = await getNewToken();

        setSalinaToken({
          access_token: token.access_token,
          refresh_token: token.refresh_token,
        });

        handleQuery({
          platform,
          chat_room_id,
          file_id,
          isGenerateImage,
          agent_name,
          file_type,
          message,
          mode,
          transcribed_id,
          video_source,
          is_suggest_reply,
          queryFocus,
        });

        return;
      }

      handleXHRProgress(xhr, endpoint, mode, platform, file_id, chat_room_id);
    };

    xhr.send(formData);
  };

  return {
    handleQuery,
    isRequestPending,
    isBotTyping,
    botResponse,
  };
};
