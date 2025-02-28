/* eslint-disable no-underscore-dangle */
import { useWebSocket } from '@/providers/WebsocketProvider';
import { toast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { generateInstructbotPayload } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { createXHRError } from '@/lib/lang/xhrErrors';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import Bugsnag from '@bugsnag/js';

interface Payloads {
  fileId: string | null;
  transcribedId: string | null;
  chatHistoryRefetch: any;
}

/**
 * Handles AI query processing and manage the associated state.
 *
 * This hook sets up the necessary state and functions to handle
 * sending a query to the AI model and processing the response.
 *
 * @returns {Object} An object containing the handleQuery function.
 */
export const useHandleMakeWithAIQuery = () => {
  const {
    selectedAgent,
    setBotResponse,
    chatRoomId,
    setIsGenerateClicked,
    setMessages,
  } = useMakeWithAiStore();
  const { socket } = useWebSocket();
  const { fileAttachment, s3url } = useInstructBotFileStore();
  const { prompts, selectedOption } = useInstructBotStore();
  const { user } = useAuthStore();
  const { logsParameter } = useLogStore();

  const xhr = new XMLHttpRequest();

  const { getNewToken } = newTokenService();

  const finalPrompt: string = selectedAgent?.prompt! || '';

  const modifiedPrompt = generateInstructbotPayload({
    editableContentPrompts: finalPrompt,
    prompts,
    selectedOption,
    fileAttachment,
  });

  /**
   * Executes the AI query with the provided parameters.
   *
   * @param {Object} params - The parameters for the query.
   * @param {string|null} params.fileId - The ID of the file to be processed.
   * @param {string|null} params.transcribedId - The ID of the transcribed content.
   * @param {Function} params.chatHistoryRefetch - Function to refetch chat history.
   */
  const handleQuery = ({
    fileId,
    transcribedId,
    chatHistoryRefetch,
  }: Payloads) => {
    setBotResponse({ isTyping: true, isFetching: true });
    socket.emit('join_room', chatRoomId);
    setMessages(''); // Clear messages

    const formData = new FormData(); // Create form data to send with the request

    formData.append('agent_id', selectedAgent?._id);
    formData.append('message', modifiedPrompt.instruction);
    if (modifiedPrompt.promptVariables) {
      formData.append(
        'prompt_variables',
        JSON.stringify(modifiedPrompt.promptVariables),
      );
    }
    if (fileAttachment) {
      Array.from(fileAttachment).forEach((file) => {
        if (file && !file.type.startsWith('video/')) {
          formData.append('files', file);
        }
      });
    }
    formData.append('videos', s3url as any);
    if (fileId) {
      formData.append('file_id', fileId);
    }
    if (transcribedId) {
      formData.append('transcribed_id', transcribedId);
    }
    if (chatRoomId) {
      formData.append('chat_room_id', chatRoomId);
    }
    formData.append('user_id', user ? user._id : '');
    formData.append('model', 'gpt-4');
    formData.append('platform', 'salina');
    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
    }
    formData.append('access_token', user.token);
    formData.append('remaining_tokens', (100000).toString());

    const { salinaToken, setSalinaToken } = useAuthStore.getState();

    xhr.open('POST', BEBOT.LLM.MAKE_WITH_AI); // Open a POST request
    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);
    xhr.timeout = 300000;
    xhr.onerror = () => {
      const error = createXHRError(xhr, BEBOT.LLM.MAKE_WITH_AI);
      setBotResponse({ isTyping: false, isFetching: false });
      setIsGenerateClicked(false);

      Bugsnag.notify(error);
      window.location.reload();
    };
    xhr.ontimeout = () => {
      setBotResponse({ isTyping: false, isFetching: false });
      setIsGenerateClicked(false);
    };
    xhr.onprogress = async () => {
      if (xhr.status === 401) {
        const token = await getNewToken();

        setSalinaToken({
          access_token: token.access_token,
          refresh_token: token.refresh_token,
        });

        handleQuery({ fileId, transcribedId, chatHistoryRefetch });

        return;
      }
      if (xhr.status >= 400 && xhr.status !== 401) {
        const parse: {
          detail: string;
          data: [];
          success: boolean;
          message: string;
        } = JSON.parse(xhr.responseText);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description:
            parse.message ||
            xhr.statusText ||
            parse.detail ||
            errorLang.tryAgain,
          duration: Infinity,
        });

        setBotResponse({ isTyping: false, isFetching: false });
        setIsGenerateClicked(false);

        return;
      }
      if (xhr.status >= 500) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 2500,
        });

        setBotResponse({ isTyping: false, isFetching: false });
        setIsGenerateClicked(false);

        return;
      }
      if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('image_url')
      ) {
        await chatHistoryRefetch();
        setBotResponse({ isTyping: false });
        setIsGenerateClicked(false);
      } else {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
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
        setBotResponse({
          botJoinedTextResponse: joinText,
          // isFetching: false,
        });
      }
    };
    xhr.send(formData);
  };

  return {
    handleQuery,
  };
};
