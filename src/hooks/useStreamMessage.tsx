/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { useToast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { createXHRError } from '@/lib/helpers/xhrErrors';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { BEBOT, BUBOY } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { CustomFile } from '@/zustand/stores/instructBotFileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import Bugsnag from '@bugsnag/js';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

export interface NewStreamMessagePayloads {
  file_id?: string[][] | string;
  chat_room_id?: string;
  chat_thread_id?: string;
  user_id?: string;
  message?: string;
  prompt_variables?: Array<{
    [key: string]: { value: any; tool: string | null };
  }>;
  isGenerateImage?: boolean;
  model?: string;
  mode?: string;
  agent_name?: any;
  agent_id?: string;
  platform?: string;
  remaining_tokens?: number;
  is_ai_search?: boolean;
  selected_focus?: string | undefined;
  access_token?: string;
  fileAttachment?: CustomFile[];
  s3url?: any;
  timezone?: any;
}

const useStreamMessage = () => {
  const { toast } = useToast();

  const [searchParams] = useSearchParams();
  const aiSearch = searchParams.get('search');

  const queryClient = useQueryClient();

  const { getNewToken } = newTokenService();
  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);

  const { salinaToken, setSalinaToken } = useAuthStore();
  const { fileList } = useFileStore();
  const { selectedSearchSource } = useMainStore(['selectedSearchSource']);
  const { payloads, chat, setChat, setIsError, setPayloads } = useChatStore([
    'payloads',
    'chat',
    'setChat',
    'setIsError',
    'setPayloads',
  ]);
  const { logsParameter } = useLogStore();

  const handleStreamMessage = (
    payload: any,
    callback: {
      onError?: (error?: any) => void;
      onProgress?: (joinedText: string) => void;
      onDoneProgress?: () => void;
      isSuccess?: (responseText: string) => boolean;
      streamUrl?: string;
      abortStream?: boolean;
      isFormData?: boolean;
    },
  ) => {
    const xhrSummarize = new XMLHttpRequest();
    const formDataPayload = new FormData();

    xhrSummarize.open('POST', callback.streamUrl || '');

    xhrSummarize.timeout = 300000;

    if (!callback.isFormData) {
      xhrSummarize.setRequestHeader(
        'Content-Type',
        'application/json; charset=utf-8',
      );
    }

    if (callback.abortStream) {
      xhrSummarize.abort();
    }

    //     agent_name	"Entities (Table)"
    // chat_room_id	"65b0d1ecd66f75097801ea33"
    // file_id	"65b0d1ecd66f75097801ea30"
    // message	""
    // model	"gpt-4"
    // platform	"salina"
    // remaining_tokens	100000
    // user_id	"652502d876aed9323509b594"

    if (callback.isFormData) {
      formDataPayload.append('user_id', payload.user_id);
      formDataPayload.append('chat_room_id', payload.chat_room_id);
      formDataPayload.append('file_id', payload.file_id);
      formDataPayload.append('message', payload.message);
      formDataPayload.append('model', payload.model);
      formDataPayload.append('platform', payload.platform);
      formDataPayload.append('remaining_tokens', payload.remaining_tokens);

      if (payload.use_image_generator) {
        formDataPayload.append('use_image_generator', 'true');
        formDataPayload.append('is_ai_search', 'false');
        formDataPayload.append('selected_focus', 'any');
      }

      if (payload.youtube_link) {
        formDataPayload.append('youtube_link', payload.youtube_link);
      }

      if (logsParameter) {
        formDataPayload.append('timezone', logsParameter.timezone);
      }

      if (payload.agent_name) {
        formDataPayload.append('agent_name', payload.agent_name);
      }
      if (payload.transcribed_id) {
        formDataPayload.append('transcribed_id', payload.transcribed_id);
      }
      if (payload.mode) {
        formDataPayload.append('mode', payload.mode);
      }
      if (payload.chat_thread_id) {
        formDataPayload.append('chat_thread_id', payload.chat_thread_id);
      }
      if (payload.agent_id) {
        formDataPayload.append('agent_id', payload.agent_id);
      }

      if (payload.is_ai_search) {
        formDataPayload.append('is_ai_search', 'true');
      }

      if (payload.selected_focus) {
        formDataPayload.append('selected_focus', payload.selected_focus);
      }

      if (fileList.length > 0) {
        formDataPayload.append('files', fileList[0]);
      }
    }

    xhrSummarize.onerror = () => {
      // const response: { data: []; message: string; success: boolean } =
      //   JSON.parse(xhrSummarize.response);

      const { response } = xhrSummarize.response;
      if (callback.onError) callback.onError(response);
    };

    xhrSummarize.onprogress = () => {
      // if (
      //   callback.isSuccess &&
      //   callback.isSuccess(xhrSummarize.responseText!)
      // ) {
      // if (callback.onDoneProgress) callback.onDoneProgress();
      // } else if (xhrSummarize.responseText.includes(`{"data": [{"usage": {`)) {
      //   const response: { data: []; message: string; success: boolean } =
      //     JSON.parse(xhrSummarize.response);
      //   if (callback.onError) callback.onError(response);
      if (
        xhrSummarize.status === 400 ||
        xhrSummarize.status === 500 ||
        xhrSummarize.status === 504 ||
        xhrSummarize.status === 502 ||
        xhrSummarize.status === 503 ||
        xhrSummarize.status === 422 ||
        xhrSummarize.responseText.includes(`"success": false`)
      ) {
        const { response } = xhrSummarize.response;

        if (callback.onError) {
          // console.log({ response });
          callback.onError(response);
        }
      } else {
        // console.log('response', xhrSummarize.responseText);
        const splitText = xhrSummarize.responseText.split('}{');
        // console.log('response', splitText);

        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n')
            .replace('\\u', ''),
        );

        const joinText = cleanText.join('').replace(/"$/, '');
        if (callback.onProgress) callback.onProgress(joinText);
      }
    };

    if (callback.isFormData) {
      xhrSummarize.send(formDataPayload);
    } else {
      xhrSummarize.send(JSON.stringify(payload));
    }
  };

  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSummarized?: boolean,
    model?: string,
  ) => {
    try {
      await updateChatroomMutation({
        chat_room_id,
        is_summarized: isSummarized,
        model_id:
          model === 'gpt-3.5-turbo-16k'
            ? '65264163b9e834b0b9cfc997'
            : model === 'gpt-4'
              ? '6526414bb9e834b0b9cfc996'
              : undefined,
      });
      queryClient.invalidateQueries(['chatrooms']);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStreamMessageNew = (
    payload: NewStreamMessagePayloads,
    callback: {
      onError?: (error?: any) => void;
      onProgress?: (joinedText: string) => void;
      onDoneProgress?: () => void;
      isSuccess?: (responseText: string) => boolean;
      streamUrl?: string;
    },
    abortSignal?: AbortSignal,
  ) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    // setChat({ ...chat, botIsTyping: true });

    // buboy payloads
    formData.append('message', payload.message || '');
    if (payload.prompt_variables) {
      formData.append(
        'prompt_variables',
        JSON.stringify(payload.prompt_variables),
      );
    }
    if (payload.agent_id) formData.append('agent_id', payload.agent_id);
    if (payload.chat_thread_id)
      formData.append('chat_thread_id', payload.chat_thread_id);
    if (payload.access_token)
      formData.append('access_token', payload.access_token);
    if (payload.fileAttachment) {
      Array.from(payload.fileAttachment).forEach((file) => {
        if (file && !file.type.startsWith('video/')) {
          formData.append('files', file);
        }
      });
    }
    formData.append('videos', payload.s3url as any);

    // bebot payloads
    if (fileList.length > 0 && !payload.mode) {
      formData.append('files', fileList[0]);
    }

    if (payload.is_ai_search && !payload.chat_thread_id)
      formData.append('is_ai_search', `${payload.is_ai_search}`);

    if (payload.timezone) formData.append('timezone', payload.timezone);

    if (payload.selected_focus)
      formData.append('selected_focus', payload.selected_focus);

    if (payload.file_id) formData.append('file_id', payload.file_id.toString());

    if (payload.user_id) formData.append('user_id', payload.user_id);

    if (payload.chat_room_id)
      formData.append('chat_room_id', payload.chat_room_id || '');

    if (payload.mode) formData.append('mode', payload.mode);

    if (payload.remaining_tokens)
      formData.append('remaining_tokens', payload.remaining_tokens.toString());
    if (payload.model) formData.append('model', payload.model);

    if (payload.isGenerateImage) {
      formData.append('use_image_generator', 'true');
      formData.append('is_ai_search', 'false');
      formData.append('selected_focus', 'any');
    } else if (
      payload.agent_name?.length &&
      payload.agent_name !== '' &&
      !payload.isGenerateImage
    ) {
      formData.append('agent_name', payload.agent_name || undefined);
    } else if (!selectedSearchSource) {
      formData.append('is_ai_search', 'false');
    } else if (
      (aiSearch || selectedSearchSource) &&
      !payload.isGenerateImage &&
      fileList.length === 0
    ) {
      formData.append('is_ai_search', 'true');
      if (selectedSearchSource) {
        formData.append('selected_focus', selectedSearchSource.key);
      }
    } else if (
      aiSearch &&
      Array.isArray(payload.file_id) &&
      payload.file_id.length === 0 &&
      fileList.length > 0
    ) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }

    if (!payload.chat_thread_id) formData.append('platform', 'buboy');

    if (abortSignal) {
      abortSignal.addEventListener('abort', () => {
        xhr.abort();
        setChat({
          ...chat,
          botIsTyping: false,
          buboyChatJoinedTextResponse: '',
        });
      });
    }

    xhr.open('POST', callback.streamUrl || BUBOY.AGENTS.LLM.CHAT);

    xhr.timeout = 300000;

    xhr.onerror = () => {
      const error = createXHRError(xhr, BUBOY.AGENTS.LLM.CHAT);
      Bugsnag.notify(error);

      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BUBOY.AGENTS.LLM.CHAT);
      xhr.send(formData);
    };

    xhr.ontimeout = () => {
      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BUBOY.AGENTS.LLM.CHAT);
      xhr.send(formData);
    };

    xhr.onprogress = () => {
      if (
        xhr.response &&
        (xhr.status >= 500 || xhr.status >= 400 || !!xhr.response.error_message)
      ) {
        setIsError(true);
        const error = JSON.parse(xhr.response);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.message || errorLang.tryAgain || error,
        });
        if (callback.onError) callback.onError(error);
      } else if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        if (callback.onDoneProgress) {
          callback.onDoneProgress();
        }

        queryClient.invalidateQueries(['chat_history']);

        if (payload.mode === 'short_summarize') {
          handleUpdateChatroom(payloads.chatRoomId as string, true);
        }
      } else {
        const splitText = xhr.responseText.split('}{');

        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        if (callback.onProgress) callback.onProgress(joinText);
      }
    };

    xhr.send(formData);
  };

  const handleStreamMessageChatBot = (
    payload: NewStreamMessagePayloads,
    callback: {
      onError?: (error?: any) => void;
      onProgress?: (joinedText: string) => void;
      onDoneProgress?: () => void;
      isSuccess?: (responseText: string) => boolean;
      streamUrl?: string;
    },
    abortSignal?: AbortSignal,
  ) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    formData.append('message', payload.message || '');
    if (payload.agent_id) formData.append('agent_id', payload.agent_id);
    if (payload.chat_thread_id)
      formData.append('chat_thread_id', payload.chat_thread_id);
    if (payload.access_token)
      formData.append('access_token', payload.access_token);

    if (payload.is_ai_search && !payload.chat_thread_id)
      formData.append('is_ai_search', `${payload.is_ai_search}`);

    if (payload.timezone) formData.append('timezone', payload.timezone);

    if (payload.file_id) formData.append('file_id', payload.file_id.toString());

    if (payload.user_id) formData.append('user_id', payload.user_id);

    if (payload.mode) formData.append('mode', payload.mode);

    if (payload.remaining_tokens)
      formData.append('remaining_tokens', payload.remaining_tokens.toString());
    if (payload.model) formData.append('model', payload.model);

    if (payload.isGenerateImage) {
      formData.append('use_image_generator', 'true');
      formData.append('is_ai_search', 'false');
      formData.append('selected_focus', 'any');
    } else if (!selectedSearchSource) {
      formData.append('is_ai_search', 'false');
    } else if (
      (aiSearch || selectedSearchSource) &&
      !payload.isGenerateImage &&
      fileList.length === 0
    ) {
      formData.append('is_ai_search', 'true');
      if (selectedSearchSource) {
        formData.append('selected_focus', selectedSearchSource.key);
      }
    } else if (
      aiSearch &&
      Array.isArray(payload.file_id) &&
      payload.file_id.length === 0 &&
      fileList.length > 0
    ) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }

    if (!payload.chat_thread_id) formData.append('platform', 'buboy');

    if (abortSignal) {
      abortSignal.addEventListener('abort', () => {
        xhr.abort();
        setPayloads({ ...payloads, message: '' });
      });
    }

    xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;

    xhr.onerror = () => {
      const error = createXHRError(xhr, BEBOT.LLM.CHAT_BOT);
      Bugsnag.notify(error);

      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT);
      xhr.send(formData);
    };

    xhr.ontimeout = () => {
      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT);
      xhr.send(formData);
    };

    xhr.onprogress = async () => {
      if (
        xhr.response &&
        (xhr.status >= 500 || xhr.status >= 400 || !!xhr.response.error_message)
      ) {
        if (xhr.status === 401) {
          const token = await getNewToken();

          setSalinaToken({
            access_token: token.access_token,
            refresh_token: token.refresh_token,
          });

          xhr.setRequestHeader('Authorization', `Bearer ${token.access_token}`);

          handleStreamMessageChatBot(payload, callback, abortSignal);
        } else {
          setIsError(true);
          const error = JSON.parse(xhr.response);
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.message || errorLang.tryAgain || error,
          });
          if (callback.onError) callback.onError(error);
        }
      } else if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        if (callback.onDoneProgress) {
          callback.onDoneProgress();
        }

        // queryClient.invalidateQueries(['chat_history']);
      } else {
        const splitText = xhr.responseText.split('}{');

        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        if (callback.onProgress) callback.onProgress(joinText);
      }
    };

    xhr.send(formData);
  };

  const handleShortSummarize = (
    payload: NewStreamMessagePayloads,
    callback: {
      onError?: (error?: any) => void;
      onProgress?: (joinedText: string) => void;
      onDoneProgress?: () => void;
      isSuccess?: (responseText: string) => boolean;
      streamUrl?: string;
    },
    abortSignal?: AbortSignal,
  ) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    if (payload.agent_id) formData.append('agent_id', payload.agent_id);
    if (payload.chat_thread_id)
      formData.append('chat_thread_id', payload.chat_thread_id);
    if (payload.file_id) formData.append('file_id', payload.file_id.toString());
    if (payload.user_id) formData.append('user_id', payload.user_id);
    if (payload.access_token)
      formData.append('access_token', payload.access_token);

    if (payload.remaining_tokens)
      formData.append('remaining_tokens', payload.remaining_tokens.toString());
    if (payload.model) formData.append('model', payload.model);
    if (payload.timezone) formData.append('timezone', payload.timezone);

    if (abortSignal) {
      abortSignal.addEventListener('abort', () => {
        xhr.abort();
        setPayloads({ ...payloads, message: '' });
      });
    }

    xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT_SUMMARY);
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;

    xhr.onerror = () => {
      const error = createXHRError(xhr, BEBOT.LLM.CHAT_BOT_SUMMARY);
      Bugsnag.notify(error);

      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT_SUMMARY);
      xhr.send(formData);
    };

    xhr.ontimeout = () => {
      if (callback.onError) callback.onError();
      setChat({ ...chat, botIsTyping: false });
      xhr.open('POST', callback.streamUrl || BEBOT.LLM.CHAT_BOT_SUMMARY);
      xhr.send(formData);
    };

    xhr.onprogress = async () => {
      if (
        xhr.response &&
        (xhr.status >= 500 || xhr.status >= 400 || !!xhr.response.error_message)
      ) {
        if (xhr.status === 401) {
          const token = await getNewToken();

          setSalinaToken({
            access_token: token.access_token,
            refresh_token: token.refresh_token,
          });

          xhr.setRequestHeader('Authorization', `Bearer ${token.access_token}`);

          handleShortSummarize(payload, callback, abortSignal);
        } else {
          const error = JSON.parse(xhr.response);
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.message || errorLang.tryAgain || error,
          });
          if (callback.onError) callback.onError(error);
        }
      } else if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        if (callback.onDoneProgress) {
          callback.onDoneProgress();
        }

        // queryClient.invalidateQueries(['chat_history']);
      } else {
        const splitText = xhr.responseText.split('}{');

        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        if (callback.onProgress) callback.onProgress(joinText);
      }
    };

    xhr.send(formData);
  };

  return {
    handleStreamMessage,
    handleStreamMessageNew,
    handleStreamMessageChatBot,
    handleShortSummarize,
  };
};

export default useStreamMessage;
