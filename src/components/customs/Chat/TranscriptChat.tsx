/* eslint-disable consistent-return */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import AgentSelected from '@/components/customs/Chat/AgentSelected';
import BotChat from '@/components/customs/Chat/BotChat';
import ContextCleared from '@/components/customs/Chat/ContextCleared';
import ShareButton from '@/components/customs/Chat/ShareButton';
import UserChat from '@/components/customs/Chat/UserChat';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import { Button } from '@/components/ui';
import { ToastAction } from '@/components/ui/toast';
import { toast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IChat,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IChatroomAutoGenerateRequestPayload } from '@/lib/typings/IBebotChatroom';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ErrorPage from '../Errors/ErrorPage';
import NewChatBar from '../MessageBar/NewChatBar';
import ScrollToElement from '../ScrollToBottom/ScrollToElement';
import { TooltipWrapper } from '../Wrappers';

const TranscriptChat = () => {
  const xhr = new XMLHttpRequest();
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const chatRef = useRef<HTMLDivElement>(null);
  const { socket } = useWebSocket();
  const isInDocumentTranslateAI =
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.TRANSLATE}`) ||
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`);

  const isInMakeWithAIVideo = pathname.includes('transcriptions/makewithai');

  const [searchParams, setSearchParams] = useSearchParams();
  const fileId = searchParams.get('fileId');
  const aiSearch = searchParams.get('search');
  const chatRoomId = searchParams.get('rid') || searchParams.get('roomId');

  const {
    getChatRoom,
    updateChatRoom,
    autoGenerateChatroomName,
    createChatRoom,
    getChatroomModels,
  } = bebotChatroomService();
  const { getChatHistory, chatFeedback, deleteChat } = chatHistoryService();
  const { getFileProgress } = uploadProgressService();

  const [refetch, setRefetch] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [createChatroomLoading, setCreateChatroomLoading] = useState(false);
  const [isDeletingChat, setIsDeletingChat] = useState(false);
  const [botResponse, setBotResponse] = useState('');
  const [initialFootnotes, setInitialFootnotes] = useState<any[]>([]);

  // Track user scroll actions
  const [hasUserScrolled, setHasUserScrolled] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { ref: bottomRef } = useInView({
    threshold: 0,
  });

  const { mutateAsync: deleteChatMutation } = useMutation(deleteChat);
  const { mutateAsync: chatFeedbackMutation, isLoading: isLoadingFeedback } =
    useMutation(chatFeedback);
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const {
    mutateAsync: autoGenerateChatroomNameMutation,
    isLoading: autoGenerateLoading,
  } = useMutation(autoGenerateChatroomName);
  const {
    mutateAsync: createChatroomMutation,
    isLoading: isCreateChatroomLoading,
  } = useMutation(createChatRoom);

  const {
    resetState: resetUploadState,
    uploadToApp,
    setUploadToApp,
  } = useUploadStore();
  const {
    currentRoomId,
    setIsSuggestReply,
    isSuggestReply,
    setSelectedAgent,
    setCurrentRoomId,
    chatModels,
  } = useChatroomStore();
  const {
    setChat,
    chat,
    setIsDoneFetching,
    isVideoAttaching,
    setIsVideoAttaching,
    setIsBotTyping: setChatStoreBotTyping,
    defaultQuery,
    setDefaultQuery,
    setIsUploadingFile,
    setIsDoneGeneratingActivity,
    isMessageBarFocused,
    setUpdatingChatId,
  } = useChatStore([
    'setIsUploadingFile',
    'isVideoAttaching',
    'setIsBotTyping',
    'defaultQuery',
    'setDefaultQuery',
    'setIsDoneFetching',
    'setIsVideoAttaching',
    'chat',
    'setChat',
    'setIsDoneGeneratingActivity',
    'isMessageBarFocused',
    'setUpdatingChatId',
  ]);

  const {
    selectedModel,
    generateImage,
    share,
    selectedSearchSource,
    useImageGenerator,
    selectedPlatform,
    setSelectedPlatform,
    showPdfViewer,
    setShowPdfViewer,
    setShowMakeWithAiContent,
  } = useMainStore([
    'showPdfViewer',
    'setShowPdfViewer',
    'setShowMakeWithAiContent',
    'selectedModel',
    'generateImage',
    'share',
    'selectedSearchSource',
    'useImageGenerator',
    'selectedPlatform',
    'setSelectedPlatform',
  ]);
  const {
    fileList,
    currentFileId,
    setFileList,
    setCurrentFileId,
    setMultipleFileId,
  } = useFileStore();
  const { user, salinaToken, setSalinaToken } = useAuthStore();
  const { getNewToken } = newTokenService();
  const { logsParameter } = useLogStore();

  const {
    data: chatRoomData,
    refetch: chatRoomRefetch,
    isRefetching: isRefetchingChatroom,
    isLoading: chatroomIsLoading,
    isError: errorChatRoom,
  } = getChatRoom({
    payload: {
      ...(chatRoomId ? { chat_room_id: chatRoomId! } : { file_id: fileId! }),
      view_in_chat_room: true,
    },
    enabled: !!fileId,
    retry: 1,
  });

  const {
    data: progressData,
    isError,
    error: progressError,
  } = getFileProgress(
    currentFileId?.length === 1 &&
      chatRoomData?.data?.[0]?.files?.length &&
      chatRoomData?.data?.[0]?.files?.length > 0
      ? chatRoomData?.data?.[0]?.files
          ?.filter((file) => file.file_type !== 'note')
          ?.slice(-1)[0]?._id
      : currentFileId,
    refetch,
  );

  const {
    data: chatHistory,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetching: isFetchingChatHistory,
    isRefetching: isRefetchingChatHistory,
    refetch: chatHistoryRefresh,
    isError: chatHistoryError,
  } = getChatHistory({
    payload: {
      chat_room_id: chatRoomId!,
      page: 1,
      limit: 10,
    },
    enabled: !!chatRoomId,
  });

  const getChatHistoryData = useMemo(() => {
    if (chatHistory) {
      return chatHistory.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatHistory]);

  const chatData = useMemo(() => {
    if (!getChatHistoryData || getChatHistoryData.length === 0) {
      return [];
    }

    // collect all user message ids
    const userMessageIds = new Set(
      getChatHistoryData
        .filter((item: IChat) => item.role === 'user')
        .map((item: IChat) => item._id),
    );

    // filter and map messages excluding assistant messages with invalid query_id
    return getChatHistoryData
      .filter((item: IChat) => {
        if (item.role === 'user') {
          return true;
        }

        // only include if query_id matches an existing user message id
        if (item.role === 'assistant') {
          return item.query_id && userMessageIds.has(item.query_id);
        }

        return false;
      })
      .map((item: IChat) => {
        return {
          id: item._id,
          message: item.content,
          type: item.role,
          sources: item.sources && item.sources.length > 0 ? item.sources : [],
          suggestion: item.suggested_replies,
          file: item.files && item.files.length > 0 ? item.files : undefined,
          file_id: item.file_id,
          isContextCleared: item.is_context_cleared,
          feedback: item.feedback,
          isAgentSelected: item.is_agent_selected,
          agentName: item.agent_name,
          imageUrl: item.image_url,
          imageErrorMsg: item.error_message,
          scrapedLinks: item.scraped_links,
          createdDate: item.date_created,
          platform: item.platform,
          isSummary: item.is_summary,
          query_id: item.role === 'assistant' ? item.query_id : '',
        };
      })
      .reverse();
  }, [getChatHistoryData]);

  const [messages, setMessages] = useState<MessageType[]>(
    chatData || [
      {
        type: 'user',
        id: '0',
        message: '',
        file: undefined,
        feedback: null,
      },
    ],
  );

  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSummarized?: boolean,
    model?: string,
  ) => {
    if (!model) {
      try {
        await updateChatroomMutation({
          chat_room_id,
          is_summarized: isSummarized,
        });
        queryClient.invalidateQueries(['chatrooms']);
        chatRoomRefetch();
      } catch (error) {
        console.error(error);
      }
      return;
    }

    // Find the model ID from the chatModels array
    const selectedChatModel = chatModels.find(
      (chatModel) => chatModel.model === model,
    );

    if (!selectedChatModel) {
      return;
    }

    const modelId = selectedChatModel?._id || '';

    try {
      await updateChatroomMutation({
        chat_room_id,
        is_summarized: isSummarized,
        model_id: modelId,
      });
      queryClient.invalidateQueries(['chatrooms']);
      chatRoomRefetch();
    } catch (error) {
      console.error(error);
    }
  };

  const getEndpoint = (
    isGenerateImage: boolean,
    file_id: string,
    agent_name: string | undefined,
  ) => {
    if (isGenerateImage || useImageGenerator) {
      return BEBOT.LLM.GENERATE_IMAGE;
    }

    if (selectedSearchSource && selectedSearchSource.key !== 'salina') {
      return BEBOT.LLM.WEB_SEARCH;
    }

    if (agent_name && agent_name !== '') {
      return BEBOT.LLM.CHAT_WITH_AGENT;
    }

    if (file_id) {
      return BEBOT.LLM.CHAT_WITH_FILE;
    }

    return BEBOT.LLM.NORMAL_CHAT;
  };

  const handleQuery = ({
    platform = 'bebot',
    chat_room_id,
    file_id,
    isGenerateImage,
    agent_name,
    file_type,
    message,
    mode,
    transcribed_id,
    video_source,
    is_suggest_reply = false,
    endpoint,
    access_token,
  }: HandleQueryType) => {
    socket.emit('join_room', chatRoomId || '');

    setIsBotTyping(true);
    setChatStoreBotTyping(true);
    setBotResponse('');
    setRefetch(false);

    const formData = new FormData();
    const currentEndpoint =
      endpoint || getEndpoint(isGenerateImage, file_id, agent_name);

    if (!access_token) {
      setMessages((prev) => [
        ...prev,
        {
          type: 'assistant',
          id: '1',
          message: '',
          feedback: null,
        },
      ]);
    }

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
    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chat_room_id);
    formData.append('message', message || '');
    if (mode) {
      formData.append('mode', mode);
    }
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('access_token', user.token);

    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
    } else {
      formData.append(
        'timezone',
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
    }

    if (isGenerateImage) {
      formData.append('use_image_generator', 'true');
      formData.append('is_ai_search', 'false');
      formData.append('selected_focus', 'any');
    } else if (agent_name && agent_name !== '' && !isGenerateImage) {
      formData.append('agent_name', agent_name);
    } else if (
      !selectedSearchSource ||
      selectedSearchSource.key === 'salina' ||
      (file_id !== '' && mode === 'short_summarize')
    ) {
      formData.append('is_ai_search', 'false');
    } else if (
      (aiSearch || selectedSearchSource) &&
      !isGenerateImage &&
      fileList.length === 0
    ) {
      formData.append('is_ai_search', 'true');
      if (selectedSearchSource) {
        formData.append('selected_focus', selectedSearchSource.key);
      }
    } else if (aiSearch && file_id === '' && fileList.length > 0) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }

    if (platform || selectedPlatform) {
      formData.append('platform', platform || selectedPlatform);
    }
    formData.append('is_suggest_reply', `${is_suggest_reply}`);

    xhr.open('POST', currentEndpoint);

    xhr.setRequestHeader(
      'Authorization',
      `Bearer ${access_token || salinaToken.access_token}`,
    );
    xhr.timeout = 300000;
    xhr.onerror = () => {
      window.location.reload();
      setIsBotTyping(false);
      setChatStoreBotTyping(false);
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
    xhr.ontimeout = () => {
      setIsBotTyping(false);
      setChatStoreBotTyping(false);
    };
    xhr.onprogress = async () => {
      if (xhr.status === 401) {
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
          endpoint: currentEndpoint,
          access_token: token.access_token,
        });

        return;
      }
      if (xhr.status >= 400 && xhr.status !== 401) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);

        if (parse.message === 'Chatroom ID does not exist.') {
          chatRoomRefetch();
        }

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 2500,
        });

        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setFileList([]);
        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        return;
      }
      if (xhr.status >= 500) {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 2500,
        });
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setFileList([]);

        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        return;
      }
      if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        queryClient.invalidateQueries(['chat_history']);
        setIsDoneGeneratingActivity(true);
        await chatHistoryRefresh();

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
    xhr.send(formData);
  };

  const handleAutoGenerateChatroomName = (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    autoGenerateChatroomNameMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chatrooms']);
        chatRoomRefetch();
        setIsBotTyping(false);
        setChatStoreBotTyping(false);

        setSearchParams(
          (prev) => {
            prev.delete('query');
            return prev;
          },
          { replace: true },
        );
      },
      onError: () => {
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
      },
    });
  };

  const handleDeleteChat = (payload: IDeleteChatRequestPayload) => {
    setIsDeletingChat(true);
    deleteChatMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chat_history']);
        chatHistoryRefresh().then(() => {
          setIsDeletingChat(false);
        });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
        setIsDeletingChat(false);
      },
    });
  };

  const handleChatFeedback = (payload: IChatFeedbackRequestPayload) => {
    setUpdatingChatId(payload.chat_id);

    setMessages((prev) =>
      prev.map((message) =>
        message.id === payload.chat_id
          ? { ...message, feedback: payload.feedback }
          : message,
      ),
    );

    chatFeedbackMutation(payload, {
      onSuccess: () => {
        // Skipping chat history refetch to avoid duplicate network calls
        // queryClient.invalidateQueries(['chat_history']);
        // chatHistoryRefresh();
        setUpdatingChatId(null);
      },
      onError: (error: any) => {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === payload.chat_id
              ? {
                  ...message,
                  feedback:
                    message.feedback === payload.feedback
                      ? null
                      : message.feedback,
                }
              : message,
          ),
        );
        setUpdatingChatId(null);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const handleShortSummarize = async ({
    callShortSummarize,
  }: {
    callShortSummarize?: boolean;
  }) => {
    if (
      chatRoomData &&
      chatRoomData.data.length !== 0 &&
      chatRoomData.data[0].files &&
      chatRoomData.data[0].files.length !== 0 &&
      getChatHistoryData &&
      getChatHistoryData.length !== 0 &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length === 1
    ) {
      if (callShortSummarize) {
        setIsUploadingFile(false);
        setRefetch(false);

        handleQuery({
          platform: getChatHistoryData[0].platform,
          file_id: currentFileId!,
          chat_room_id: chatRoomData.data[0]._id,
          isGenerateImage: generateImage as boolean,
          mode: 'short_summarize',
          transcribed_id:
            getChatHistoryData[0].files?.[0].transcription_id || '',
          file_type: getChatHistoryData[0].files?.[0].file_type || '',
          video_source: getChatHistoryData[0].files?.[0].video_source || '',
          is_suggest_reply: isSuggestReply,
          endpoint: BEBOT.LLM.CHAT_WITH_FILE_MICROSUMMARIZE,
        });
      } else if (!isInDocumentTranslateAI) {
        setUploadToApp({
          UploadedFiles: [],
          currentChatRoomId: '',
          uploadedTo: '',
        });
      }
    }
  };

  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({
        file_id: fileId!,
      });
      setCurrentRoomId(response.data);
      setSearchParams(
        (prev) => {
          prev.set('rid', response.data!);
          return prev;
        },
        { replace: true },
      );
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (chatRoomData && chatRoomData.data.length > 0) {
      setIsSuggestReply(chatRoomData.data[0].is_suggested_reply_on);

      if (chatRoomData.data[0].files && chatRoomData.data[0].files.length > 0) {
        setFileList([]);
        const usedFiles = Array.isArray(chatRoomData?.data[0]?.file_id)
          ? chatRoomData?.data[0]?.file_id?.filter(
              (f: { is_used: boolean; file_id: string }) => f.is_used,
            )
          : [];

        const fileIds = usedFiles?.map((f: any) => f.file_id);
        const fileIdsString = `[${fileIds?.join(', ')}]`;
        setMultipleFileId(fileIdsString);
      }
    }
  }, [chatRoomData]);

  useEffect(() => {
    if (
      getChatHistoryData &&
      getChatHistoryData.length > 0 &&
      getChatHistoryData[0].agent_name &&
      getChatHistoryData[0].agent_name.length > 0
    ) {
      if (
        typeof getChatHistoryData[0].agent_name[0] === 'string' &&
        getChatHistoryData[0].agent_name.length === 1
      ) {
        setSelectedAgent(getChatHistoryData[0].agent_name[0] as string);
      } else if (
        typeof getChatHistoryData[0].agent_name[1] === 'string' &&
        getChatHistoryData[0].agent_name.length === 2 &&
        getChatHistoryData[0].agent_name[0].length === 0
      ) {
        setSelectedAgent(getChatHistoryData[0].agent_name[1] as string);
      } else if (
        getChatHistoryData[0].agent_name.length === 2 &&
        typeof getChatHistoryData[0].agent_name[1] === 'string'
      ) {
        setSelectedAgent(getChatHistoryData[0].agent_name[1] as string);
      } else if (
        getChatHistoryData[0].agent_name.length === 2 &&
        Array.isArray(getChatHistoryData[0].agent_name[1])
      ) {
        setSelectedAgent('');
      } else if (
        Array.isArray(getChatHistoryData[0].agent_name) &&
        getChatHistoryData[0].agent_name.length === 0
      ) {
        setSelectedAgent('');
      } else {
        setSelectedAgent('');
      }
    }

    if (
      getChatHistoryData &&
      getChatHistoryData.length !== 0 &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length === 1
    ) {
      setRefetch(true);
    }

    if (getChatHistoryData && getChatHistoryData.length > 0) {
      setSelectedPlatform(getChatHistoryData[0].platform);
    }
    handleShortSummarize({});
  }, [getChatHistoryData]);

  useEffect(() => {
    if (
      progressData &&
      progressData.data.progress === 100 &&
      progressData.data.status === 'Done' &&
      refetch
    ) {
      setFileList([]);
      resetUploadState();
      handleShortSummarize({ callShortSummarize: true });
      setRefetch(false);
    } else if (
      progressData &&
      progressData?.data.status === 'Error' &&
      refetch
    ) {
      setRefetch(false);
      setFileList([]);
    } else if (isError && progressError) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: (progressError as any).response?.data.message,
        duration: Infinity,
        action: (
          <ToastAction
            altText="Upload again"
            onClick={() => {
              window.location.href = MAIN_ROUTES.DEFAULT;
            }}
          >
            Upload again
          </ToastAction>
        ),
      });
    }
  }, [
    progressData?.data.status,
    progressData?.data,
    getChatHistoryData.length,
    refetch,
    isError,
    progressError,
    getChatHistoryData,
  ]);

  useEffect(() => {
    if (
      getChatHistoryData.length > 1 &&
      !autoGenerateLoading &&
      chatRoomData &&
      chatRoomData?.data.length > 0 &&
      chatRoomData?.data[0].title === 'New Chat'
    ) {
      // if chat
      if (!generateImage) {
        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[0].content, // first assistant chat
          // file_id: multipleFileId || currentFileId || '',
          remaining_tokens: 100000,
        });
      } else if (generateImage) {
        // if image generation
        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[1].content, // first user chat
          // file_id: multipleFileId || currentFileId || '',
          remaining_tokens: 100000,
        });
      }
      handleUpdateChatroom(currentRoomId!, undefined, selectedModel);
    }
  }, [getChatHistoryData, generateImage, useImageGenerator]);

  useEffect(() => {
    if (getChatHistoryData && getChatHistoryData.length > 0) {
      setMessages(chatData as MessageType[]);
      setChat({ ...chat, refetch: chatHistoryRefresh });

      if (
        getChatHistoryData[0]?.suggested_replies &&
        (getChatHistoryData[0].suggested_replies.length === 0 ||
          (getChatHistoryData[0].suggested_replies.length > 0 &&
            isSuggestReply))
      ) {
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setBotResponse('');
        setIsDoneFetching(true);
      }
    }
  }, [getChatHistoryData, hasNextPage, generateImage]);

  useEffect(() => {
    if (botResponse !== '') {
      setMessages((prev) =>
        prev.map((item, index) =>
          index === prev.length - 1 ? { ...item, message: botResponse } : item,
        ),
      );
    }
  }, [botResponse, isVideoAttaching]);

  useEffect(() => {
    if (chatRoomData && chatRoomData.data.length === 0) {
      setCreateChatroomLoading(true);
      handleCreateChatroom().then(() => {
        chatHistoryRefresh();
        setCreateChatroomLoading(false);
      });
    }
  }, [chatRoomData?.data[0]?._id, chatRoomData]);

  useEffect(() => {
    if (topInview) return;

    if (chatRef && chatRef.current) {
      if (
        isBotTyping ||
        uploadToApp.UploadedFiles.length !== 0 ||
        isVideoAttaching ||
        fileList.length > 0 ||
        chatHistory
      ) {
        const { scrollHeight } = chatRef.current;
        chatRef.current.scrollTop = scrollHeight;
      }
    }
  }, [
    chatRef,
    messages,
    isBotTyping,
    chatHistory,
    uploadToApp.UploadedFiles.length,
  ]);

  useEffect(() => {
    if (topInview) {
      if (chatRef && chatRef.current && hasNextPage) {
        fetchNextPage();

        setTimeout(() => {
          if (chatRef && chatRef.current) {
            chatRef.current.scrollTop = 10;
          }
        }, 0);
      }
    }
  }, [topInview, chatRef, hasNextPage]);

  // Track user scroll
  useEffect(() => {
    const chatContainer = chatRef.current;
    if (!chatContainer) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;

      setHasUserScrolled(true);

      // Show scroll to top if scrolled more than 100px from top
      setShowScrollToTop(scrollTop > 100);

      // Show scroll to bottom if more than 100px from bottom
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;
      setShowScrollToBottom(!isNearBottom);
    };

    chatContainer.addEventListener('scroll', handleScroll, { passive: true });

    handleScroll();

    return () => {
      chatContainer.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    socket.emit('join_room', chatRoomId || '');

    socket.on('footnotes', (data: string) => {
      const parsedData = JSON.parse(data) as {
        sources: any[];
      };

      setInitialFootnotes(parsedData.sources || []);
    });

    return () => {
      socket.off('footnotes');
    };
  }, []);

  useEffect(() => {
    if (
      getChatHistoryData.length >= 2 &&
      defaultQuery.aiSearch &&
      chatRoomId &&
      defaultQuery.query
    ) {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length.toString(),
          message: defaultQuery.query,
          type: 'user',
          feedback: null,
        },
      ]);

      handleQuery({
        file_id: '',
        chat_room_id: chatRoomId!,
        message: defaultQuery.query,
        isGenerateImage: generateImage || false,
        mode: 'search',
        is_suggest_reply: isSuggestReply,
      });

      setDefaultQuery({ query: '' });
    }
  }, [defaultQuery.query, chatRoomId, getChatHistoryData.length]);

  useEffect(() => {
    if (chatRoomId) {
      setCurrentRoomId(chatRoomId);
    }
  }, [chatRoomId]);

  useEffect(() => {
    if (fileId) {
      setCurrentFileId(fileId);
    }
  }, [fileId]);

  // Get chatroom models
  useEffect(() => {
    if (chatModels.length === 0) {
      getChatroomModels();
    }
  }, [chatModels]);

  if (
    (chatRoomData === undefined && !chatroomIsLoading) ||
    (chatHistoryError && !isLoading) ||
    errorChatRoom
  ) {
    return (
      <ErrorPage
        buttonText={
          isInDocumentTranslateAI
            ? `Back to homepage`
            : 'Choose a different room'
        }
        redirectPath={() => {
          if (isInDocumentTranslateAI) {
            return '/home';
          }
          return '/home';
        }}
        callback={() => {
          setSearchParams(
            (prev) => {
              prev.delete('rid');
              return prev;
            },
            { replace: true },
          );
        }}
      />
    );
  }

  return (
    <>
      {(getChatHistoryData.length === 0 && chatroomIsLoading) ||
      isLoading ||
      isCreateChatroomLoading ||
      createChatroomLoading ? (
        <div
          className={cn(
            'flex h-full items-center justify-center rounded-lg',
            (isInDocumentTranslateAI || isInMakeWithAIVideo) && 'pt-5',
          )}
        >
          <AnimatedLoader
            className="!me-0 aspect-square text-text-paragraph"
            height={25}
            width={25}
          />
        </div>
      ) : (
        <div className="relative flex h-full w-full flex-col overflow-hidden">
          {hasUserScrolled && showScrollToTop && (
            <ScrollToElement
              scrollType="top"
              scrollToElement={() => {
                if (chatRef && chatRef.current) {
                  chatRef.current.scrollTop = 0;
                }
              }}
              classname="right-2"
            />
          )}

          <div className="relative flex h-full flex-col items-center justify-start rounded-lg bg-background-main">
            <div className="sticky top-0 z-[1] -ml-6 w-full">
              {(isInDocumentTranslateAI || isInMakeWithAIVideo) && (
                <div className="pl-4">
                  <TooltipWrapper content="Back" side="bottom">
                    <Button
                      variant="ghost"
                      icon={<Icon.Back className="size-4 text-icon-main" />}
                      id="back-button-chatroom"
                      className="my-1 w-fit hover:bg-hover-main"
                      size="sm"
                      disabled={isBotTyping}
                      onClick={() => {
                        if (isInDocumentTranslateAI && showPdfViewer) {
                          setShowPdfViewer(false);
                          setShowMakeWithAiContent(true);
                        }
                        setSearchParams(
                          (prev) => {
                            prev.delete('rid');
                            return prev;
                          },
                          { replace: true },
                        );
                      }}
                    />
                  </TooltipWrapper>
                </div>
              )}
            </div>
            <div
              className={cn(
                'scrollbar relative mb-16 flex h-full w-full flex-col-reverse overflow-y-auto overflow-x-hidden px-8 py-4',
                share.isShareMode && 'pb-32 xl:pb-20',
                isMessageBarFocused && 'mb-[120px]',
              )}
              ref={chatRef}
            >
              {getChatHistoryData.length >= 10 && hasNextPage && !isLoading ? (
                <div ref={topRef} />
              ) : null}

              <div className="space-y-4">
                {messages.filter((item) => item.id !== '').length > 0 ? (
                  messages.map((message, index) => {
                    // skip second message if first has only file and second is the text
                    const isSecondMessage = index === 1;
                    const shouldSkipSecond =
                      messages.length > 1 &&
                      isSecondMessage &&
                      (messages[0]?.file?.length ?? 0) > 0 && // first has file
                      !messages[0]?.message && // first has no text
                      message.type === 'user' &&
                      !!message.message; // second has text

                    if (shouldSkipSecond) return null;

                    let combinedMessage = message.message;

                    // combine second into first if first has only file and second is the text
                    if (
                      index === 0 &&
                      messages.length > 1 &&
                      (message.file?.length ?? 0) > 0 &&
                      !message.message &&
                      messages[1]?.type === 'user' &&
                      !!messages[1]?.message
                    ) {
                      combinedMessage = messages[1].message;
                    }

                    return (
                      <div key={index}>
                        {message.type === 'user' ? (
                          <>
                            {isLoading ? (
                              <AnimatedLoader className="text-text-paragraph" />
                            ) : (
                              <UserChat
                                message={combinedMessage}
                                key={message.id}
                                file={message.file}
                                id={message.id}
                                handleDeleteChat={handleDeleteChat}
                                feedback={message.feedback}
                                handleChatFeedback={handleChatFeedback}
                                createdDate={message.createdDate}
                                isLoading={isBotTyping}
                                pairIndex={index}
                                isBotTyping={isBotTyping}
                                inTranscriptChat
                                isLoadingFeedback={
                                  isLoadingFeedback || isFetchingChatHistory
                                }
                                isDeleting={isDeletingChat}
                              />
                            )}
                          </>
                        ) : (
                          <div
                            className={cn(
                              'pb-8',
                              index === messages.length - 1 && 'pb-0',
                            )}
                          >
                            <BotChat
                              userChat={messages[index - 1]?.message}
                              id={message.id}
                              message={message.message.replace(/~/g, '')}
                              key={message.id}
                              // suggestedReplies={message.suggestion}
                              handleQuery={handleQuery}
                              setMessages={setMessages}
                              handleDeleteChat={handleDeleteChat}
                              feedback={message.feedback}
                              handleChatFeedback={handleChatFeedback}
                              imageUrl={message.imageUrl || ''}
                              imageErrorMsg={message.imageErrorMsg || ''}
                              isBotTyping={isBotTyping}
                              scrapedLinks={
                                message.scrapedLinks &&
                                message.scrapedLinks.length > 0
                                  ? message.scrapedLinks
                                  : undefined
                              }
                              createdDate={message.createdDate}
                              chatRef={chatRef}
                              index={index}
                              platform={message.platform}
                              files={
                                messages.length > 0 &&
                                messages[index - 1] &&
                                messages[index - 1].file
                                  ? messages[index - 1].file
                                  : []
                              }
                              isSummary={message.isSummary}
                              sourceContent={message.sources}
                              isHideAction
                              isLastMessage={index === messages.length - 1}
                              botResponse={
                                index === messages.length - 1 ? botResponse : ''
                              }
                              initialFootnotes={initialFootnotes}
                              isChatHistoryLoading={isLoading}
                              isFetchingChatHistory={isFetchingChatHistory}
                              isLoadingFeedback={
                                isLoadingFeedback || isFetchingChatHistory
                              }
                              isDeleting={isDeletingChat}
                            />
                          </div>
                        )}

                        <div className="w-full">
                          {message.isAgentSelected &&
                            message.agentName &&
                            message.agentName.length > 0 && (
                              <div className="w-full py-3">
                                <AgentSelected
                                  agentName={
                                    message.agentName as Array<
                                      string | string[]
                                    >
                                  }
                                />
                              </div>
                            )}
                        </div>
                        <div className="w-full pb-8">
                          {message.isContextCleared && <ContextCleared />}
                        </div>
                      </div>
                    );
                  })
                ) : !isLoading &&
                  getChatHistoryData.length === 0 &&
                  chatRoomData ? (
                  <p className="mt-2 rounded-md border border-solid border-red-200 bg-red-100 px-4 py-2 text-center text-xs text-black/70">
                    Your action was interrupted, please try again.
                  </p>
                ) : null}
              </div>

              {uploadToApp.UploadedFiles &&
                uploadToApp.UploadedFiles.length !== 0 &&
                uploadToApp.UploadedFiles.map((item) => {
                  return (
                    <UploadCard
                      callBackFunc={async ({
                        clearUpload,
                      }: {
                        clearUpload: () => void;
                      }) => {
                        const response = await chatHistoryRefresh();
                        await chatRoomRefetch();

                        clearUpload();

                        if (response.data) {
                          const historyData = response.data.pages.flatMap(
                            (queryPage) => queryPage.data,
                          );

                          if (historyData[0].files?.length) {
                            setRefetch(true);
                            setIsBotTyping(true);
                            setIsVideoAttaching(false);
                          } else {
                            setIsBotTyping(false);
                          }
                        }
                      }}
                      uploadFrom="chat"
                      key={item.title}
                      upload={item}
                      currentChatRoomId={chatRoomId!}
                    />
                  );
                })}

              <div ref={bottomRef} />
            </div>
          </div>

          {hasUserScrolled && showScrollToBottom && (
            <ScrollToElement
              scrollType="bottom"
              scrollToElement={() => {
                if (chatRef && chatRef.current) {
                  chatRef.current.scrollTop = chatRef.current.scrollHeight;
                }
              }}
              classname={cn(
                'right-2 bottom-[110px] absolute',
                isMessageBarFocused && 'bottom-44',
              )}
            />
          )}
          {share.isShareMode ? (
            <ShareButton />
          ) : (
            <div className="fixed bottom-0 z-[5] w-full rounded-lg bg-background-main px-2 pb-2">
              <NewChatBar
                id={
                  getChatHistoryData && getChatHistoryData.length > 0
                    ? getChatHistoryData[0]._id
                    : ''
                }
                handleQuery={handleQuery}
                setMessages={setMessages}
                refetch={chatHistoryRefresh}
                refetchChatroom={chatRoomRefetch}
                messages={messages}
                disableMessageBar={
                  (chatRoomData &&
                    chatRoomData.data.length !== 0 &&
                    chatRoomData.data[0].files &&
                    chatRoomData.data[0].files.length !== 0 &&
                    !chatRoomData?.data?.[0].files?.some(
                      (fileItem) => fileItem.progress_bar === 100,
                    )) ||
                  isRefetchingChatHistory ||
                  isRefetchingChatroom ||
                  chatroomIsLoading
                }
              />
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default TranscriptChat;
