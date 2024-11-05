/* eslint-disable no-prototype-builtins */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-named-as-default */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import MessageBar from '@/components/customs/Chat/MessageBar';
import ShareButton from '@/components/customs/Chat/ShareButton';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import ScrollToBottom from '@/components/customs/ScrollToBottom/ScrollToBottom';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';
import FileSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import { ToastAction } from '@/components/ui/toast';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
// import { useLinkProcess, userVideoInfo } from '@/dataServices/salina';
import useUploadFile from '@/hooks/useUploadFile';
import {
  extractServerErrorMessage,
  secondsToDuration,
} from '@/lib/helpers/stringHelpers';
// import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  ActivityItem,
  IChat,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IChatroomAutoGenerateRequestPayload } from '@/lib/typings/IBebotChatroom';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { BEBOT } from '@/shared/endpoints/endpoints';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
// import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
// import { useVideo } from '@/hooks/useVideo';
// import sendFirstMessage from '@/lib/helpers/sendFirstMessage';
import { HandleQueryType } from '@/lib/typings/ISalina';
// import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
// import { TRANSCRIPT_YT } from '@/lib/constants';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import ActivitySidebar from '@/components/customs/Sidebar/ActivitySidebar/ActivitySidebar';
import NotesSidebar from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
import { Button } from '@/components/ui';
import newTokenService from '@/dataServices/auth/newToken';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { persistVideoData } from '@/lib/helpers/localforagehelper';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { AnimatePresence, motion } from 'framer-motion';
// import { socket } from '@/socket';
import { AiIdea } from '@/assets/icons/AiIdea';
import { GlobalSearch } from '@/assets/icons/GlobalSearch';
import SalinaLogo from '@/assets/New Salina Favicon.svg';
import MessagePair from '@/components/customs/Chat/MessagePair';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { getFqdn } from '@/lib/helpers/getFqdn';
import { getInitials } from '@/lib/helpers/getInitials';
import { CheckCircledIcon } from '@radix-ui/react-icons';
import { SearchIcon } from 'lucide-react';

const Chat = () => {
  const queryClient = useQueryClient();
  const { pathname } = useLocation();

  // const { socket } = useSocket();

  const isInDocumentView = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInChat = pathname === MAIN_ROUTES.CHAT;
  const isInDocumentTranslateAI =
    pathname.includes('document/translate') ||
    pathname.includes('document/makewithai');

  const { toast } = useToast();

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const { getFileProgress } = uploadProgressService();
  // const { requestPayload } = sendFirstMessage();
  const {
    resetState: resetUploadState,
    uploadToApp,
    setUploadToApp,
  } = useUploadStore();
  const { videoLink, setVideoLink, showNotes, setShowNotes, isNotesClicked } =
    transcribeStore([
      'videoLink',
      'setVideoLink',
      'showNotes',
      'setShowNotes',
      'isNotesClicked',
    ]);
  const { getChatRoom, updateChatRoom, autoGenerateChatroomName } =
    bebotChatroomService();
  const { deleteChat, chatFeedback, getChatHistory } = chatHistoryService();
  // const { generateSuggestedReplies } = suggestReplyService();
  const { getURL } = bebotUploadService();

  const { getNewToken } = newTokenService();

  const {
    mutateAsync: autoGenerateChatroomNameMutation,
    isLoading: autoGenerateLoading,
  } = useMutation(autoGenerateChatroomName);
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  // const { mutateAsync: generateSuggestedRepliesMutation } = useMutation(
  //   generateSuggestedReplies,
  // );
  const { mutateAsync: deleteChatMutation } = useMutation(deleteChat);
  const {
    mutateAsync: chatFeedbackMutation,
    // isSuccess: isChatFeedbackSuccess,
    isLoading: isLoadingFeedback,
  } = useMutation(chatFeedback);
  const { mutateAsync: getUrlMutation } = useMutation(getURL);

  const { getVideoLinks } = useUploadVideo();

  // const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  const { transcodedData, setTranscodedData } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
  ]);
  const {
    fileList,
    currentFileId,
    setFileList,
    setCurrentFileId,
    multipleFileId,
    setMultipleFileId,
    fileIdError,
    setFileIdError,
  } = useFileStore();
  const { user } = useAuthStore();
  const { logsParameter } = useLogStore();
  const {
    currentRoomId,
    setCurrentRoomId,
    setIsSuggestReply,
    isSuggestReply,
    setSelectedAgent,
    selectedAgent,
  } = useChatroomStore();
  const {
    showAgentSidebar,
    showFilesSidebar,
    selectedModel,
    generateImage,
    share,
    selectedSearchSource,
    useImageGenerator,
    setSelectedModel,
    selectedPlatform,
    setSelectedPlatform,
    setActivePdfID,
    setShowAgentSidebar,
    setHasFiles,
    showActivitySidebar,
    setShowActivitySidebar,
    setShowFilesSidebar,
    // setSelectedSearchSource,
    showPdfViewer,
    setShowPdfViewer,
  } = useMainStore([
    'showAgentSidebar',
    'showFilesSidebar',
    'selectedModel',
    'generateImage',
    'share',
    'selectedSearchSource',
    'useImageGenerator',
    'setSelectedModel',
    'selectedPlatform',
    'setSelectedPlatform',
    'setActivePdfID',
    'setShowAgentSidebar',
    'setHasFiles',
    'showActivitySidebar',
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'showPdfViewer',
    'setShowPdfViewer',
  ]);

  const {
    setChat,
    chat,

    setIsDoneFetching,
    isVideoAttaching,
    setIsVideoAttaching,
    setIsBotTyping: setChatStoreBotTyping,
    setIsLoading,
    isLoading,
    isUploadingFile,
    setIsUploadingFile,
    agentQuery,
    setAgentQuery,
  } = useChatStore([
    'setChat',
    'chat',
    'setAgentQuery',
    'isVideoAttaching',
    'setIsVideoAttaching',
    'setIsBotTyping',
    'setIsLoading',
    'isLoading',
    'isUploadingFile',
    'setIsUploadingFile',
    'setIsDoneFetching',
    'agentQuery',
  ]);
  const { videoInfo } = useUploadFile();

  const { setShowPip, setResetPlayerState } = videoPlayerStore([
    'setShowPip',
    'setResetPlayerState',
  ]);

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('query');
  // const file = searchParams.get('file');
  const aiSearch = searchParams.get('search');
  const rid = searchParams.get('rid');
  const fileID = isInDocumentTranslateAI
    ? searchParams.get('fileId')
    : searchParams.get('fileID');
  const processId = searchParams.get('processId');
  // const uid = searchParams.get('uid');
  // const isProcessed = searchParams.get('isProcessed');

  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const chatRef = useRef<HTMLDivElement>(null);

  const [refetch, setRefetch] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [botResponse, setBotResponse] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [clientHeight, setClientHeight] = useState(0);
  const [timelineData, setTimelineData] = useState<ActivityItem[]>([]);
  const [parentX, setParentX] = useState(0);

  const [initialFootnotes, setInitialFootnotes] = useState<any[]>([]);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [showMiniSources, setShowMiniSources] = useState(false);
  const [allMiniSources, setAllMiniSources] = useState<
    Array<{
      url: string;
      website_name: string;
    }>
  >([]);
  const [timelineSources, setTimelineSources] = useState<
    Array<{
      content: string;
      source: string;
      links: string;
      title: string;
      website_name: string;
    }>
  >([]);
  const [showMiniQueries, setShowMiniQueries] = useState<boolean>(false);
  const [allMiniQueries, setAllMiniQueries] = useState<string[][]>([]);

  // Custom hook for scrolling to bottom
  const scrollToBottom = useScrollToBottom();

  // WebSocket connection
  const { socket } = useWebSocket();

  // Fetch chat room data
  const {
    data: chatRoomData,
    refetch: chatRoomRefetch,
    isRefetching: isRefetchingChatroom,
    isLoading: chatroomIsLoading,
    isError: errorChatRoom,
  } = getChatRoom({
    payload: { chat_room_id: currentRoomId || '', view_in_chat_room: true },
    enabled: !!currentRoomId,
    retry: 1,
  });

  // Fetch file progress data
  const {
    data: progressData,
    isError,
    error: progressError,
  } = getFileProgress(currentFileId, refetch);

  const { data: audioVideoLinks } = getVideoLinks({
    payload: { process_id: processId || '', file_type: 'mp4' },
  });

  // const [chatRoomFiles, setChatRoomFiles] = useState(
  //   chatRoomData?.data[0].files,
  // );

  // const [isFilesMultiple, setIsFilesMultiple] = useState(false);

  // Fetch chat history data
  const {
    data: chatHistory,
    isLoading: isChatHistoryLoading,
    fetchNextPage,
    hasNextPage,
    isRefetching: isRefetchingChatHistory,
    refetch: chatHistoryRefresh,
    isError: isErrorChatHistory,
  } = getChatHistory(
    {
      payload: {
        chat_room_id: currentRoomId!,
        page: 1,
        limit: 10,
      },

      enabled: !!(
        // chatRoomData &&
        // chatRoomData?.data.length !== 0 &&
        currentRoomId!
      ),

      retry: 1,
    },

    // !!(chatRoomData && chatRoomData?.data.length !== 0 && currentRoomId!),
  );

  // Memoized chat history data
  const getChatHistoryData = useMemo(() => {
    if (chatHistory) {
      return chatHistory.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatHistory]);

  // Memoized chat data
  const chatData = useMemo(() => {
    return (
      getChatHistoryData &&
      getChatHistoryData.length > 0 &&
      getChatHistoryData
        .map((item: IChat) => {
          return {
            id: item._id,
            message: item.content,
            type: item.role,
            sources:
              item.sources && item.sources.length > 0 ? item.sources : [],
            suggestion: item.suggested_replies,
            file: item.files && item.files.length > 0 ? item.files : undefined,
            file_id: item.file_id,
            // isSummarizedText: true,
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
            metadata: item.metadata,
            query_id: item.role === 'assistant' ? item.query_id : '',
          };
        })
        .reverse()
    );
  }, [getChatHistoryData]);

  // State for messages
  const [messages, setMessages] = useState<MessageType[]>(
    chatData || [
      {
        type: 'user',
        id: '0',
        message: query || '',
        file: undefined,
        feedback: null,
      },
      // {
      //   type: 'assistant',
      //   id: '1',
      //   message: '',
      //   file: undefined,
      //   feedback: null,
      // },
    ],
  );

  // Function to update chatroom settings
  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSummarized?: boolean,
    model?: string,
  ) => {
    let modelId: string;

    switch (model) {
      case 'gpt-4o':
        modelId = '6662627d7f832d199c661416';
        break;
      case 'gpt-4':
        modelId = '6526414bb9e834b0b9cfc996';
        break;
      case 'Mixtral-8x7B-Instruct-v0.1':
        modelId = '6629c4cc8f24c808cfa00bf1';
        break;
      case 'groq/mixtral-8x7b-32768':
        modelId = '6629c4fd8f24c808cfa00bf3';
        break;
      case 'anthropic/claude-3-opus-20240229':
        modelId = '6629c53f8f24c808cfa00bf6';
        break;
      case 'groq/llama3-70b-8192':
        modelId = '6629c57a8f24c808cfa00bf9';
        break;
      case 'anthropic/claude-3-5-sonnet-20240620':
        modelId = '669489d514ff307555ea1185';
        break;
      case 'google/gemini-1.5-pro':
        modelId = '66dfbdbf4b71229be76278bd';
        break;
      case 'google/gemini-1.5-flash':
        modelId = '66dfbdd84b71229be76278bf';
        break;
      default:
        modelId = '';
    }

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

  // Function to get PDF URL
  const getPDFUrl = async (file_id: string[]) => {
    await getUrlMutation(
      { file_id },
      {
        onSuccess: (res: any) => {
          setActivePdfID({ file: res.data[0], page: 1 });

          if (!isInDocumentView) {
            setShowPdfViewer(true);
            setShowActivitySidebar(false);
            setIsBotTyping(false);
          }
          // setTimeout(() => {

          // }, 500);

          setShowAgentSidebar(false);
        },
        onError: (error) => {
          console.error(error);
        },
      },
    );

    // await ;
    setShowPip(false);
  };

  // console.log({ messages });

  // * function for getting the response for llm streaming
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
  }: HandleQueryType) => {
    const xhr = new XMLHttpRequest();

    setIsBotTyping(true);
    setChatStoreBotTyping(true);
    setShowActivitySidebar(true);
    setBotResponse('');
    setRefetch(false);
    setTimelineData([]);
    setShowFilesSidebar(false);
    setShowAgentSidebar(false);
    setShowPdfViewer(false);
    setShowNotes(false);

    socket.emit('join_room', chat_room_id || '');

    if (isGenerateImage) {
      setSearchParams(
        (prev) => {
          prev.delete('query');
          return prev;
        },
        { replace: true },
      );
    }

    const formData = new FormData();

    // if (
    //   (messages.length > 1 && !aiSearch) ||
    //   mode === 'short_summarize' ||
    //   (messages.length > 2 && isGenerateImage)
    // ) {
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
    //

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

    if (file_id) {
      formData.append('file_id', file_id);
    }
    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chat_room_id);
    formData.append('message', message || query || '');
    if (mode) {
      formData.append('mode', mode);
    }
    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('access_token', user.token);
    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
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
    // formData.append('is_on_demand', 'false');
    const { setSalinaToken, salinaToken } = useAuthStore.getState();

    // const tokens = localStorage.getItem('unified_salina_user');

    // const accessToken = JSON.parse(tokens as string).state.salinaToken
    //   .access_token;

    xhr.open('POST', BEBOT.LLM.UNIFIED_QUERY);

    xhr.setRequestHeader('Authorization', `Bearer ${salinaToken.access_token}`);

    xhr.timeout = 300000;
    xhr.onerror = () => {
      // window.location.reload();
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
        });

        return;
      }

      if (xhr.status >= 400) {
        const parse: { message: string; data: []; success: boolean } =
          JSON.parse(xhr.responseText);

        if (parse.message === 'Chatroom ID does not exist.') {
          chatRoomRefetch();
        }

        setErrorMsg(parse.message);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || parse.message || errorLang.tryAgain,
          duration: 4000,
        });
        // navigate(`${MAIN_ROUTES.CHAT}?rid=${chat_room_id}`);
        // console.log('navigate');
        // setTimeout(() => {
        //   window.location.reload();
        // }, 500);
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setFileList([]);

        // (document.getElementById('fileupload') as HTMLInputElement).value = '';
        // (document.getElementById('videoupload') as HTMLInputElement).value = '';
        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        // setSelectedSearchSource(undefined);
        return;
      }
      if (xhr.status >= 500) {
        // const parse: { message: string; data: []; success: boolean } =
        //   JSON.parse(xhr.responseText);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: xhr.statusText || errorLang.tryAgain,
          duration: 4000,
        });
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setFileList([]);

        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        // setSelectedSearchSource(undefined);
        return;
      }
      if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('image_url')
      ) {
        // if (!currentRoomId) {
        //   setCurrentRoomId(chat_room_id);
        //   setSearchParams((prev) => [...prev.entries(), ['rid', chat_room_id]]);
        // } else {
        queryClient.invalidateQueries(['chat_history']);
        chatHistoryRefresh();

        // }

        // setSelectedSearchSource(undefined);
        if (mode === 'short_summarize') {
          handleUpdateChatroom(currentRoomId as string, true);
          window.history.replaceState({}, '');
          setBotResponse('');

          if (platform === 'bebot') {
            getPDFUrl(Array.isArray(file_id) ? file_id : [file_id]);
          } else if (platform === 'salina') {
            setShowPdfViewer(false);
          }
        }

        if (fileList.length > 0) {
          setFileList([]);
        }

        if (timelineData.length > 0) {
          setTimelineData([]);
        }
        // if (query && inChatRoom) {
        //   console.log(inChatRoom);
        //   setSearchParams(
        //     (prev) => {
        //       prev.delete('query');
        //       return prev;
        //     },
        //     { replace: true },
        //   );
        // }

        if (xhr.responseText.includes('image_url')) {
          setIsBotTyping(false);
          setChatStoreBotTyping(false);
        }
        // queryClient.invalidateQueries(['user_subscription']);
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

  // Function to handle chat deletion
  const handleDeleteChat = (payload: IDeleteChatRequestPayload) => {
    setIsLoading(true);
    setIsDeleting(true);

    deleteChatMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chat_history']);
        chatHistoryRefresh().then(() => {
          setIsLoading(false);
          setIsDeleting(false);
        });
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

  // Function to handle chat feedback
  const handleChatFeedback = (payload: IChatFeedbackRequestPayload) => {
    chatFeedbackMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chat_history']);
        chatHistoryRefresh();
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

  // Function to fetch data for video processing
  const fetchData = async () => {
    if (audioVideoLinks) {
      setVideoLink(audioVideoLinks.data.presigned_url.raw);

      const getVideo = await fetch(audioVideoLinks.data.presigned_url.raw);
      const getVideoBlob = await getVideo.blob();
      const videoUrl = URL.createObjectURL(getVideoBlob);

      // const finalVideoB64 = await blobToBase64(getVideoBlob) as ArrayBuffer;
      // const finalAudioB64 = await blobToBase64(getAudioBlob) as ArrayBuffer;

      setVideoLink(videoUrl);

      if (processId && rid) {
        persistVideoData('files', processId || '', {
          ...transcodedData,
          file_name: audioVideoLinks.data.file_name,
          video_base64: getVideoBlob,

          video_url: videoUrl,
        });

        setTranscodedData({
          ...transcodedData,
          file_name: audioVideoLinks.data.file_name,
          video_base64: getVideoBlob,
          // audio_base64: getAudioBlob,
          // audio_url: audioUrl,
          video_url: videoUrl,
        });
      }
    }
  };

  // * function for short summarize after single file upload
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
      // chatRoomData?.data?.[0]?.files[0].progress_bar === 100 &&
      getChatHistoryData &&
      getChatHistoryData.length !== 0 &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length === 1
    ) {
      if (callShortSummarize) {
        setIsUploadingFile(false);
        setRefetch(false);
        const chatroomDataFiles = chatRoomData.data[0].files || [];

        let latestFile;

        if (chatroomDataFiles.length === 2) {
          const firstFile = chatRoomData?.data?.[0]?.files[0];
          const secondFile = chatRoomData?.data?.[0]?.files[1];

          if (
            (firstFile.file_type === 'file' ||
              firstFile.file_type === 'pdf' ||
              firstFile.file_type === 'video') &&
            secondFile.file_type === 'note'
          ) {
            latestFile = chatRoomData?.data?.[0]?.files[0];
          } else if (fileIdError !== '') {
            latestFile = chatRoomData?.data?.[0]?.files.find(
              (file) => file._id !== fileIdError,
            );

            if (latestFile) {
              setFileIdError('');
            }
          } else {
            latestFile =
              chatRoomData?.data?.[0]?.files[chatroomDataFiles.length - 1];
          }
        } else {
          latestFile =
            chatRoomData?.data?.[0]?.files[chatroomDataFiles.length - 1];
        }

        // console.log(latestFile.progress_bar);
        // console.log(chatRoomData?.data?.[0]?.files[0].progress_bar);
        // console.log({ getChatHistoryData });
        setRefetch(false);
        handleQuery({
          platform: getChatHistoryData[0].platform,
          file_id: latestFile._id,
          chat_room_id: chatRoomData.data[0]._id,
          isGenerateImage: generateImage as boolean,
          mode: 'short_summarize',
          transcribed_id:
            getChatHistoryData[0].files?.[0].transcription_id || '',
          file_type: getChatHistoryData[0].files?.[0].file_type || '',
          video_source: getChatHistoryData[0].files?.[0].video_source || '',
          is_suggest_reply: isSuggestReply,
        });

        // setIsBotTyping(false);
        // setChatStoreBotTyping(false);
        setUploadToApp({
          UploadedFiles: [],
          currentChatRoomId: '',
          uploadedTo: '',
        });
      } else if (!isInDocumentView) {
        setUploadToApp({
          UploadedFiles: [],
          currentChatRoomId: '',
          uploadedTo: '',
        });
      }
    }
  };

  const resizablePanelWidth = ({
    sizeContainer,
  }: {
    sizeContainer: 'max' | 'min' | 'default';
  }): number => {
    if (sizeContainer === 'default') {
      return 20;
    }

    if (sizeContainer === 'min') {
      return 20;
    }

    if (sizeContainer === 'max') {
      return 55;
    }
    return 30;
  };

  // Renders a list of message pairs consisting of user messages and their corresponding assistant messages.
  const renderMessages = () => {
    const messagePairs: { user: MessageType; assistant: MessageType[] }[] = [];
    const assistantMessagesMap: Record<string, MessageType[]> = {};

    messages.forEach((message) => {
      if (message.type === 'user') {
        messagePairs.push({ user: message, assistant: [] });
      } else if (message.type === 'assistant' && message.query_id) {
        if (!assistantMessagesMap[message.query_id]) {
          assistantMessagesMap[message.query_id] = [];
        }
        assistantMessagesMap[message.query_id].push(message);
      }
    });

    messagePairs.forEach((pair) => {
      if (assistantMessagesMap[pair.user.id]) {
        // eslint-disable-next-line no-param-reassign
        pair.assistant = assistantMessagesMap[pair.user.id];
      }
    });

    return messagePairs.map((pair, index) => (
      <MessagePair
        key={`message-pair-${pair.user.id}-${index}`}
        userMessage={pair.user}
        assistantMessages={pair.assistant}
        index={index}
        isLastPair={index === messagePairs.length - 1}
        showActivitySidebar={showActivitySidebar}
        timelineData={timelineData}
        progressData={progressData}
        errorMsg={errorMsg}
        handleDeleteChat={handleDeleteChat}
        handleChatFeedback={handleChatFeedback}
        isBotTyping={isBotTyping}
        isDeleting={isDeleting}
        refetch={refetch}
        handleQuery={handleQuery}
        setMessages={setMessages}
        isLoadingFeedback={isLoadingFeedback}
        botResponse={botResponse}
        initialFootnotes={initialFootnotes}
        chatRef={chatRef}
        chatRoomData={chatRoomData}
        messagePair={messagePairs}
      />
    ));
  };

  useEffect(() => {
    socket.emit('join_room', rid || '');
    socket.on('activity', (data: string) => {
      const parseActivity = JSON.parse(data) as {
        activity_status: string;
        sources?: string;
        activity?: string;
        queries?: string;
      };

      setTimelineData((prev) => {
        let newEntry: {
          id: number;
          title: string;
          icon: JSX.Element | undefined;
          description?: JSX.Element;
        };

        if (parseActivity.queries && parseActivity.activity) {
          const parsedQueries = JSON.parse(parseActivity.queries);
          const queriesList = parsedQueries.queries[0];

          newEntry = {
            id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
            title: parseActivity.activity || '',
            icon: parseActivity.activity?.includes('complete') ? (
              <CheckCircledIcon
                className="-ml-[5px]"
                color="#32D291"
                height={26}
                width={26}
              />
            ) : parseActivity.activity?.includes('Generating your answer') ||
              parseActivity.activity?.includes('Generating answer') ? (
              <AiIdea className="-ml-[2px]" />
            ) : undefined,
            description: queriesList ? (
              <div className="flex-wrap gap-1 flex max-w-[218px]">
                {queriesList
                  .slice(0, 2)
                  .map((queryText: string, index: number) => (
                    <Badge
                      key={`query-${index}`}
                      className="mt-1 rounded-md hover:bg-hover-main border-stroke-card"
                      variant="outline"
                    >
                      <div className="flex items-center gap-3">
                        <SearchIcon
                          size={16}
                          className="text-[#7B7B80] flex-shrink-0"
                        />
                        <p className="text-xs font-normal">{queryText}</p>
                      </div>
                    </Badge>
                  ))}
                <Button
                  variant="link"
                  size="sm"
                  className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
                  onClick={() => {
                    setShowMiniQueries(true);
                    setAllMiniQueries(queriesList);
                  }}
                >
                  View all queries
                </Button>
              </div>
            ) : undefined,
          };
        } else if (parseActivity.sources && parseActivity.activity) {
          const sources = JSON.parse(parseActivity.sources) as Array<{
            url: string;
            website_name: string;
          }>;

          const latestAssistantMessage = messages
            .filter((msg) => msg.type === 'assistant')
            .slice(-1)[0];

          newEntry = {
            id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
            title: parseActivity.activity || '',
            icon: parseActivity.activity?.includes('complete') ? (
              <CheckCircledIcon
                className="-ml-[5px]"
                color="#32D291"
                height={26}
                width={26}
              />
            ) : parseActivity.activity?.includes('Generating your answer') ||
              parseActivity.activity?.includes('Generating answer') ? (
              <AiIdea className="-ml-[2px]" />
            ) : undefined,
            description: sources ? (
              <>
                <div className="gap-1 ">
                  {sources.slice(0, 5).map((source) => {
                    const sourceDetail =
                      latestAssistantMessage?.scrapedLinks?.find(
                        (reference) => reference.links === source.url,
                      );
                    setTimelineSources(sourceDetail ? [sourceDetail] : []);

                    return (
                      <HoverCard key={`scrape-links-${source.url}`}>
                        <HoverCardTrigger>
                          <Badge
                            className="rounded-full cursor-pointer hover:bg-home-card border-stroke-card"
                            variant="outline"
                            onClick={() => window.open(source.url, '_blank')}
                          >
                            <Avatar
                              key={`scrape-links${source.website_name}`}
                              className="h-4 w-4 !border-0"
                            >
                              <AvatarImage
                                asChild
                                src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                  source?.url,
                                )}`}
                              >
                                <img
                                  src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                    source?.url,
                                  )}`}
                                  alt=""
                                />
                              </AvatarImage>
                              <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                                {getInitials(source?.website_name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="mx-1 text-xs font-normal">
                              {source.website_name}
                            </span>
                          </Badge>
                        </HoverCardTrigger>

                        {sourceDetail ? (
                          <HoverCardContent className="flex flex-col gap-1">
                            <div className="flex items-center gap-1">
                              <Avatar
                                key={`scrape-links${sourceDetail.website_name}-${sourceDetail.title}`}
                                className="h-4 w-4 !border-0"
                              >
                                <AvatarImage
                                  asChild
                                  src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                    sourceDetail?.links,
                                  )}`}
                                >
                                  <img
                                    src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                      sourceDetail?.links,
                                    )}`}
                                    alt=""
                                  />
                                </AvatarImage>
                                <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                                  {getInitials(sourceDetail?.website_name)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="mx-1 text-xs font-normal">
                                {source.website_name}
                              </span>
                            </div>
                            <h3 className="text-sm font-semibold">
                              {sourceDetail.title}
                            </h3>
                            <p className="text-xs line-clamp-6">
                              {sourceDetail.content}
                            </p>
                          </HoverCardContent>
                        ) : null}
                      </HoverCard>
                    );
                  })}
                </div>

                <Button
                  variant="link"
                  size="sm"
                  className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
                  onClick={() => {
                    setShowMiniSources(true);
                    setAllMiniSources(sources);
                  }}
                >
                  View all sources
                </Button>
              </>
            ) : undefined,
          };
        } else if (parseActivity.activity_status) {
          newEntry = {
            id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
            title: parseActivity.activity_status,
            icon: parseActivity.activity_status.includes('complete') ? (
              <CheckCircledIcon
                className="-ml-[5px]"
                color="#32D291"
                height={26}
                width={26}
              />
            ) : parseActivity.activity_status.includes(
                'Generating your answer',
              ) ||
              parseActivity.activity_status.includes('Generating answer') ? (
              <AiIdea className="-ml-[2px]" />
            ) : prev.length === 0 ? (
              <GlobalSearch className="-ml-[2px]" />
            ) : undefined,
          };
        } else {
          return prev;
        }

        // Check if the new entry is a duplicate by comparing its title, icon, and description
        // with the previous items in the timeline.
        const isDuplicate = prev.some((item) => {
          const isTitleMatch = item.title === newEntry.title;

          const isIconMatch =
            typeof item.icon === 'object' &&
            item.icon !== null &&
            'type' in item.icon &&
            typeof newEntry.icon === 'object' &&
            newEntry.icon !== null &&
            'type' in newEntry.icon &&
            item.icon.type === newEntry.icon.type;

          const isDescriptionMatch =
            JSON.stringify(item.description) ===
            JSON.stringify(newEntry.description);

          return isTitleMatch && isIconMatch && isDescriptionMatch;
        });

        if (!isDuplicate) {
          return [...prev, newEntry];
        }

        return prev;
      });
    });

    socket.on('footnotes', (data: string) => {
      const parsedData = JSON.parse(data) as {
        sources: any[];
      };

      setInitialFootnotes(parsedData.sources || []);
    });

    return () => {
      socket.off('activity');
      socket.off('footnotes');
    };
  }, []);

  useEffect(() => {
    if (processId && rid && audioVideoLinks) {
      setCurrentRoomId(rid);
      fetchData();
      setShowActivitySidebar(true);

      const newVid: UploadedFileProps = {
        title: audioVideoLinks.data.file_name,
        id: Math.random() * 999,
        duration: secondsToDuration(60),
        chatroomId: rid,
        processId,
        type: 'video',
        to_be_summarized: true,
      };
      setUploadToApp({
        UploadedFiles: [newVid],
        currentChatRoomId: rid,
        uploadedTo: 'chat',
      });
    }
  }, [audioVideoLinks]);

  useEffect(() => {
    // if (aiSearch) {
    //   setCurrentRoomId(undefined);
    // }

    setResetPlayerState();
    setVideoLink('');
    setShowPip(false);

    if (chatRoomData && chatRoomData.data.length > 0) {
      setIsSuggestReply(chatRoomData.data[0].is_suggested_reply_on);
    }

    // upload card > go to files (clears the upload card)
    // return () => {
    //   setUploadToApp({ UploadedFiles: [], currentChatRoomId: '' });
    // };
  }, []);

  useEffect(() => {
    if (
      getChatHistoryData &&
      getChatHistoryData.length > 0 &&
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
        setSelectedAgent(undefined);
      } else if (
        Array.isArray(getChatHistoryData[0].agent_name) &&
        getChatHistoryData[0].agent_name.length === 0
      ) {
        setSelectedAgent(undefined);
      } else {
        setSelectedAgent(undefined);
      }
    }

    if (
      getChatHistoryData &&
      getChatHistoryData.length !== 0 &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length === 1
    ) {
      // setTimeout(() => {
      //   handleQuery(
      //     getChatHistoryData[0].file_id || '', // dito mag eedit
      //     currentRoomId as string,
      //     generateImage as boolean,
      //     'short_summarize',
      //   );
      // }, 1000);
      setRefetch(true);
      // setShowFilesSidebar(false);
    }

    if (getChatHistoryData && getChatHistoryData.length > 0) {
      setSelectedPlatform(getChatHistoryData[0].platform);
      setCurrentFileId(
        getChatHistoryData[0].file_id &&
          getChatHistoryData[0].file_id.length > 0
          ? getChatHistoryData[0].file_id[0]
          : undefined,
      );
      setCurrentFileId(
        getChatHistoryData[0].file_id &&
          getChatHistoryData[0].file_id.length > 0
          ? getChatHistoryData[0].file_id[0]
          : '',
      );
      setSelectedPlatform(getChatHistoryData[0].platform);
    }

    handleShortSummarize({});
  }, [getChatHistoryData]);

  useEffect(() => {
    if (
      (botResponse !== '' && !isVideoAttaching) ||
      (botResponse !== '' && isVideoAttaching)
    ) {
      setMessages((prev) =>
        prev.map((item, index) =>
          index === prev.length - 1
            ? {
                ...item,
                message: botResponse,
              }
            : item,
        ),
      );
    }
  }, [botResponse, isVideoAttaching]);

  useEffect(() => {
    if (
      progressData &&
      progressData.data === 100 &&
      progressData.status === 'Done' &&
      refetch
      // getChatHistoryData &&
      // getChatHistoryData.length === 1
    ) {
      setFileList([]);
      resetUploadState();
      setIsUploadingFile(false);
      setUploadToApp({
        UploadedFiles: [],
        currentChatRoomId: '',
        uploadedTo: '',
      });
      handleShortSummarize({ callShortSummarize: true });
      setRefetch(false);
    } else if (progressData && progressData?.status === 'Error' && refetch) {
      setRefetch(false);
      setFileList([]);
      setErrorMsg(progressData?.message);
    } else if (isError && progressError) {
      const { message } = extractServerErrorMessage(progressError);
      setErrorMsg(message);
      setRefetch(false);
      setMessages([]);
      setMultipleFileId('');
      chatHistoryRefresh();
      chatRoomRefetch();
      setShowActivitySidebar(false);
      // setErrorMsg('Failed');
      if (!refetch) {
        return;
      }
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: (progressError as any).response?.data.message,
        duration: 2500,
        isFileUpload: true,
        action: (
          <ToastAction
            isFileUpload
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
    progressData?.status,
    progressData?.data,
    getChatHistoryData.length,
    refetch,
    isError,
    progressError,
    getChatHistoryData,
  ]);

  useEffect(() => {
    if (
      getChatHistoryData.length === 2 &&
      !autoGenerateLoading &&
      chatRoomData &&
      chatRoomData?.data.length > 0 &&
      chatRoomData?.data[0].title === 'New Chat'
    ) {
      // if chat
      if (!generateImage) {
        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[0]?.content || '', // first assistant chat
          file_id: multipleFileId || currentFileId || '',
          remaining_tokens: 100000,
        });
      } else if (generateImage) {
        // if image generation

        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[1].content || '', // first user chat
          file_id: multipleFileId || currentFileId || '',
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
        (getChatHistoryData[0].suggested_replies.length > 0 &&
          isSuggestReply) ||
        (getChatHistoryData[0].suggested_replies.length === 0 &&
          !isSuggestReply)
      ) {
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setBotResponse('');
        setIsDoneFetching(true);
      }
    }
  }, [getChatHistoryData, hasNextPage, generateImage]);

  useEffect(() => {
    if (selectedAgent) {
      chatHistoryRefresh();
    }
  }, [selectedAgent]);

  // Scroll to bottom of chat when necessary
  useEffect(() => {
    if (chatRef && chatRef.current) {
      if (uploadToApp.UploadedFiles.length !== 0 || isBotTyping) {
        scrollToBottom(chatRef);
      }
    }
  }, [uploadToApp.UploadedFiles.length, isBotTyping]);

  // Fetch next page when top is in view
  useEffect(() => {
    if (topInview) {
      fetchNextPage();
    }
  }, [topInview]);

  // Set selected model based on chat room data
  useEffect(() => {
    if (chatRoomData && chatRoomData.data.length > 0) {
      if (
        chatRoomData.data[0].model_id.length > 0 &&
        chatRoomData.data[0].model_id[0].model
      ) {
        setSelectedModel(chatRoomData.data[0].model_id[0].model);
      }

      // enable PIP for first load
      if (
        chatRoomData.data[0].files &&
        chatRoomData.data[0].files.length > 0 &&
        videoLink === ''
      ) {
        const filteredVideoFiles = chatRoomData.data[0].files.filter((file) =>
          videoFiles.includes(file.file_type),
        );

        if (filteredVideoFiles.length > 0) {
          videoInfo({
            processId: filteredVideoFiles[0].transcription_id!,
            stopProcess: true,
          });
        }
      }
    }
  }, [chatRoomData]);

  // useEffect(() => {
  //   if (
  //     query === null &&
  //     file === null &&
  //     fileID === null &&
  //     rid === null &&
  //     !uploadedVideoState
  //   ) {
  //     window.location.href = MAIN_ROUTES.HOME;
  //   }
  // }, [query, fileList]);

  useEffect(() => {
    if (aiSearch && aiSearch === 'true' && rid && query) {
      handleQuery({
        file_id: '',
        chat_room_id: rid!,
        isGenerateImage: generateImage || false,
        mode: 'search',
        is_suggest_reply: isSuggestReply,
      });
    }
  }, [aiSearch, rid]);

  useEffect(() => {
    // pass message from instruct bot to chat
    if (
      agentQuery.query &&
      rid &&
      agentQuery.aiSearch &&
      !isChatHistoryLoading &&
      getChatHistoryData
    ) {
      // Wait for chat history to be loaded
      if (getChatHistoryData.length > 0) {
        if (getChatHistoryData.length >= 2) {
          setMessages((prev) => [
            ...prev,
            {
              id: prev.length.toString(),
              message: agentQuery.query,
              type: 'user',
              feedback: null,
            },
          ]);
        } else {
          setMessages((prev) =>
            prev.map((msg, index) =>
              index === 0
                ? {
                    id: '0',
                    message: agentQuery.query,
                    type: 'user',
                    feedback: null,
                  }
                : msg,
            ),
          );
        }

        handleQuery({
          file_id: '',
          chat_room_id: rid!,
          message: agentQuery.query,
          isGenerateImage: generateImage || false,
          mode: 'search',
          is_suggest_reply: isSuggestReply,
        });

        setAgentQuery({ query: '' });
      }
    }
  }, [agentQuery, rid, getChatHistoryData, isChatHistoryLoading]);

  useEffect(() => {
    if (rid) {
      setCurrentRoomId(rid);
    }
  }, [rid]);

  useEffect(() => {
    if (fileID) {
      setCurrentFileId(fileID);
      setRefetch(true);
    }
  }, [fileID]);

  // useEffect(() => {
  //   if (uid && user && uid !== user._id) {
  //     window.location.href = MAIN_ROUTES.HOME;
  //   }
  // }, [uid]);

  useEffect(() => {
    if (
      chatRoomData &&
      chatRoomData?.data[0].files &&
      chatRoomData?.data[0]?.files?.length > 0
    ) {
      setHasFiles(true);
    }
  }, [chatRoomData]);

  useEffect(() => {
    // console.log(multipleFileId);

    if (
      getChatHistoryData &&
      getChatHistoryData.length &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length > 1
    ) {
      setRefetch(false);
    }

    // @ts-ignore
    if (chatRoomData && chatRoomData?.data[0]?.files?.length > 0) {
      // setIsFilesMultiple(true);
      setFileList([]);
      const usedFiles = chatRoomData?.data[0]?.files?.filter(
        (f: any) => f.is_used,
      );
      const fileIds = usedFiles?.map((f: any) => f._id);
      const fileIdsString = `[${fileIds?.join(', ')}]`;
      // setChatRoomFiles(fileIdsString);
      setMultipleFileId(fileIdsString);
    }
  }, [chatRoomData, getChatHistoryData?.length]);

  useEffect(() => {
    if (messages.length === 1 && multipleFileId.length > 1) {
      setShowActivitySidebar(false);
      setShowFilesSidebar(true);
    }
  }, []);

  // useEffect(() => {
  //   if (getChatHistoryData.length === 0 && !isBotTyping) {
  //     setShowActivitySidebar(false);
  //   } else if (isInDocumentView) {
  //     setShowActivitySidebar(!showPdfViewer);
  //   } else {
  //     setShowActivitySidebar(true);
  //   }
  // }, [getChatHistoryData.length, isBotTyping]);

  useEffect(() => {
    if (showPdfViewer) {
      if (showAgentSidebar || showNotes || showFilesSidebar) {
        setParentX(0);
      } else {
        setParentX(-6);
      }
    } else if (showAgentSidebar || showNotes || showFilesSidebar) {
      setParentX(-6);
    } else {
      setParentX(0);
    }
  }, [showAgentSidebar, showFilesSidebar, showNotes, showPdfViewer]);

  if (
    (chatRoomData === undefined && isInChat && !chatroomIsLoading) ||
    isErrorChatHistory ||
    errorChatRoom
  ) {
    return <ErrorPage />;
  }

  return (
    <div
      className="w-full overflow-hidden"
      style={{
        transition: 'transform 0.3s',
        transform: `translateX(${parentX}px)`,
      }}
    >
      <div className="relative flex flex-col items-start w-full border-0 md:flex-row">
        <ResizablePanelGroup
          id="resizable-panel-chat-main"
          direction="horizontal"
          className="w-full overflow-x-hidden"
        >
          <ResizablePanel
            id="chat-panel-main"
            minSize={50}
            className="overflow-x-hidden"
            order={1}
          >
            <div className="flex-1 w-full">
              <div
                style={{ paddingBottom: `${clientHeight}px` }}
                className="bg-input-and-foreground-main h-[calc(100vh-60px)] flex flex-col-reverse items-center justify-start relative rounded-t-lg"
              >
                <div className="flex flex-col-reverse w-full h-full">
                  {/* {Array.from({ length: 100 }).map((_, idx) => {
                return <div className="flex flex-1">asd {idx}</div>;
              })} */}

                  <div
                    ref={chatRef}
                    className="flex flex-col-reverse w-full h-full mx-auto overflow-x-hidden scrollbar"
                  >
                    <div
                      className={cn(
                        'w-full flex flex-1 md:pr-0 pt-0 mx-auto',
                        isInDocumentView && 'w-full max-w-none',
                      )}
                    >
                      {hasNextPage && !isChatHistoryLoading ? (
                        <div className="" ref={topRef}>
                          {/* <AnimatedLoader /> */}
                          {/* <p>asdasd</p> */}
                          {/* <RandomLoader /> */}
                        </div>
                      ) : null}

                      {getChatHistoryData.length !== 0 && chatroomIsLoading ? (
                        <div className="h-[20rem] flex flex-1 justify-center items-center">
                          <AnimatedLoader
                            className="!me-0 aspect-square text-text-paragraph"
                            height={25}
                            width={25}
                          />
                        </div>
                      ) : (
                        <div className="w-full">
                          <div>
                            {messages.filter((item) => item.id !== '0').length >
                            0
                              ? renderMessages()
                              : !isChatHistoryLoading &&
                                getChatHistoryData.length === 0 &&
                                uploadToApp.UploadedFiles.length === 0 &&
                                !isUploadingFile &&
                                chatRoomData && (
                                  // @ts-ignore
                                  <>
                                    {setShowActivitySidebar(false)}
                                    <div className="flex flex-col max-w-[600px] mx-auto pt-10 gap-4 max-[1100px]:px-4">
                                      <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8 !border-0">
                                          <AvatarImage src={SalinaLogo} />
                                          <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                                            {getInitials('Salina')}
                                          </AvatarFallback>
                                        </Avatar>
                                        <span className="text-text-paragraph text-[0.968rem] leading-7 font-medium">
                                          Salina
                                        </span>
                                      </div>
                                      {/* Message Text */}
                                      <span className="text-text-paragraph text-[0.968rem] pt-0">
                                        Your previous chat was interrupted.
                                        Please enter your message below to
                                        continue.
                                      </span>
                                    </div>
                                  </>
                                )}
                          </div>

                          {uploadToApp.UploadedFiles &&
                            !chatroomIsLoading &&
                            uploadToApp.UploadedFiles.length !== 0 &&
                            uploadToApp.uploadedTo === 'chat' && (
                              <div
                                className={cn(
                                  'flex items-stretch relative w-full snap-mandatory snap-y border-t border-stroke-card min-h-[calc(100vh-61px)]',
                                  messages.length > 1 && 'pt-4',
                                )}
                              >
                                <div className="flex-grow w-full">
                                  <div className="flex-col max-w-[600px] mx-auto pt-10 max-[1100px]:px-4">
                                    {uploadToApp.UploadedFiles.map((item) => {
                                      return (
                                        <UploadCard
                                          callBackFunc={async ({
                                            clearUpload,
                                          }) => {
                                            const response =
                                              await chatHistoryRefresh();
                                            await chatRoomRefetch();
                                            clearUpload();

                                            if (response.data) {
                                              const historyData =
                                                response.data.pages.flatMap(
                                                  (queryPage) => queryPage.data,
                                                );

                                              if (
                                                historyData[0].files?.length
                                              ) {
                                                setRefetch(true);
                                                setIsBotTyping(true);
                                                setIsVideoAttaching(false);
                                                setShowActivitySidebar(true);
                                              } else {
                                                setIsBotTyping(false);
                                              }
                                            }
                                          }}
                                          uploadFrom="chat"
                                          key={item.title}
                                          upload={item}
                                          currentChatRoomId={
                                            uploadToApp.currentChatRoomId
                                          }
                                        />
                                      );
                                    })}
                                  </div>
                                </div>

                                {showActivitySidebar && (
                                  <div className="flex-shrink-0 w-fit bg-home-card min-h-[calc(100vh-61px)]">
                                    <ActivitySidebar
                                      timelineData={[]}
                                      sources={undefined}
                                      activities={undefined}
                                      isPrevious={false}
                                      isLastMessage
                                    />
                                  </div>
                                )}
                              </div>
                            )}

                          <div
                            className={cn(
                              'flex items-stretch w-full',
                              showActivitySidebar &&
                                'fixed w-[calc(100%-394px)]',
                            )}
                          >
                            <div className="flex-grow w-full">
                              <div className="w-full">
                                <div className="flex-col max-w-[600px] mx-auto max-[1100px]:px-4">
                                  {share.isShareMode ? (
                                    <ShareButton isDeleting={isLoading} />
                                  ) : (
                                    <MessageBar
                                      id={
                                        getChatHistoryData &&
                                        getChatHistoryData.length > 0
                                          ? getChatHistoryData[0]._id
                                          : ''
                                      }
                                      handleQuery={handleQuery}
                                      setMessages={setMessages}
                                      refetch={chatHistoryRefresh}
                                      refetchChatroom={chatRoomRefetch}
                                      fileStatus={progressData?.status}
                                      fileProgress={progressData?.data}
                                      progressLoading={refetch}
                                      chatHistoryLength={
                                        getChatHistoryData.length > 1
                                      }
                                      isBotTyping={isBotTyping}
                                      showPdfViewer={showPdfViewer}
                                      messages={messages}
                                      botResponse={botResponse}
                                      setClientHeight={setClientHeight}
                                      disableMessageBar={
                                        (chatRoomData &&
                                          chatRoomData.data.length !== 0 &&
                                          chatRoomData.data[0].files &&
                                          chatRoomData.data[0].files.length !==
                                            0 &&
                                          !chatRoomData?.data?.[0].files?.some(
                                            (fileItem) =>
                                              fileItem.progress_bar === 100,
                                          )) ||
                                        isRefetchingChatHistory ||
                                        isRefetchingChatroom ||
                                        chatroomIsLoading
                                      }
                                      hasFiles={
                                        chatRoomData &&
                                        chatRoomData?.data[0].files &&
                                        chatRoomData?.data[0]?.files?.length > 0
                                      }
                                      filesData={chatRoomData}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div ref={bottomRef} />
                    </div>
                  </div>
                </div>
              </div>

              {!bottomInView && (
                <ScrollToBottom
                  scrollToBottom={() => {
                    if (chatRef && chatRef.current) {
                      chatRef.current.scrollTop = chatRef.current.scrollHeight;
                    }
                  }}
                />
              )}
            </div>
          </ResizablePanel>

          {isInChat &&
            (showPdfViewer || (showNotes && isNotesClicked)) &&
            uploadToApp.UploadedFiles.length === 0 && (
              <ResizableHandle id="resizable-handle-chat-main" withHandle />
            )}

          {/* @ts-ignore */}
          {chatRoomData?.data[0]?.files.length > 0 && isInChat && (
            <FileSidebar
              fileSidebarData={chatRoomData}
              refetch={chatRoomRefetch}
              chatHistoryRefetch={chatHistoryRefresh}
            />
          )}

          {isInChat && <AgentSidebar width="350px" />}

          {isInChat && showPdfViewer && (
            <ResizablePanel
              defaultSize={45}
              minSize={30}
              maxSize={55}
              order={2}
            >
              <PdfViewer width={isPortrait ? 'w-[85%]' : 'w-full'} />
            </ResizablePanel>
          )}

          {showNotes && !isInDocumentView && (
            <AnimatePresence mode="popLayout">
              {isNotesClicked ? (
                <ResizablePanel
                  defaultSize={resizablePanelWidth({
                    sizeContainer: 'default',
                  })}
                  minSize={resizablePanelWidth({ sizeContainer: 'min' })}
                  maxSize={resizablePanelWidth({ sizeContainer: 'max' })}
                  order={2}
                >
                  <motion.div
                    className={cn(
                      'w-full border-l border-stroke-card h-[calc(100vh-60px)] right-auto relative',
                      (isPortrait || !isDesktopView) && 'absolute z-10 right-0',
                      isPortrait && 'w-[80%]',
                    )}
                    initial={{ opacity: 0, x: '100%' }}
                    animate={{ opacity: 1, x: '0%' }}
                    exit={{ opacity: 0, x: '100%' }}
                    transition={{
                      duration: 0.5,
                      type: 'spring',
                      ease: 'easeOut',
                      delay: 0,
                    }}
                  >
                    <div className="h-full">
                      <NotesSidebar />
                    </div>
                  </motion.div>
                </ResizablePanel>
              ) : (
                <motion.div
                  className={cn(
                    'w-[350px] border-l border-stroke-card h-[calc(100vh-60px)] right-auto relative',
                    (isPortrait || !isDesktopView) && 'absolute z-10 right-0',
                    isPortrait && 'w-[80%]',
                  )}
                  initial={{ opacity: 0, x: '100%' }}
                  animate={{ opacity: 1, x: '0%' }}
                  exit={{ opacity: 0, x: '100%' }}
                  transition={{
                    duration: 0.5,
                    type: 'spring',
                    ease: 'easeOut',
                    delay: 0,
                  }}
                >
                  <div className="h-full">
                    <NotesSidebar />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </ResizablePanelGroup>
      </div>

      <Dialog
        open={showMiniSources}
        onOpenChange={(e) => setShowMiniSources(e)}
      >
        <DialogContent className="border-stroke-card">
          <DialogTitle>Sources</DialogTitle>
          {allMiniSources.length > 0 && (
            <div className="gap-2 ">
              {allMiniSources.map((source) => {
                const sourceDetails = timelineSources?.find(
                  (src) => src.links === source.url,
                );

                return (
                  <HoverCard key={`scrape-links-${source.url}`}>
                    <HoverCardTrigger>
                      <Badge
                        className="m-1 rounded-full cursor-pointer hover:bg-neutral-100 border-stroke-card"
                        variant="outline"
                        key={source.url}
                        onClick={() => window.open(source.url, '_blank')}
                      >
                        <Avatar
                          key={`scrape-links${source.website_name}`}
                          className="h-4 w-4 !border-0"
                        >
                          <AvatarImage
                            asChild
                            src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                              source?.url,
                            )}`}
                          >
                            <img
                              src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                source?.url,
                              )}`}
                              alt=""
                            />
                          </AvatarImage>
                          <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                            {getInitials(source?.website_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="mx-1 text-xs font-normal">
                          {source.website_name}
                        </span>
                      </Badge>
                    </HoverCardTrigger>
                    {sourceDetails ? (
                      <HoverCardContent className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Avatar
                            key={`scrape-links${sourceDetails.website_name}-${sourceDetails.title}`}
                            className="h-4 w-4 !border-0"
                          >
                            <AvatarImage
                              asChild
                              src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                sourceDetails?.links,
                              )}`}
                            >
                              <img
                                src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                  sourceDetails?.links,
                                )}`}
                                alt=""
                              />
                            </AvatarImage>
                            <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                              {getInitials(sourceDetails?.website_name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="mx-1 text-xs font-normal">
                            {source.website_name}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold">
                          {sourceDetails.title}
                        </h3>
                        <p className="text-xs line-clamp-6">
                          {sourceDetails.content}
                        </p>
                      </HoverCardContent>
                    ) : null}
                  </HoverCard>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={showMiniQueries}
        onOpenChange={(e) => setShowMiniQueries(e)}
      >
        <DialogContent className="border-stroke-card">
          <DialogTitle>Queries</DialogTitle>
          {allMiniQueries.length > 0 && (
            <div className="gap-2">
              {allMiniQueries.map((queryText, queryIndex) => (
                <Badge
                  key={`query-${queryIndex}`}
                  className="my-1 rounded-md hover:bg-neutral-100 border-stroke-card"
                  variant="outline"
                >
                  <div className="flex items-center gap-3">
                    <SearchIcon
                      size={16}
                      className="text-[#7B7B80] flex-shrink-0"
                    />
                    <p className="text-xs font-normal">{queryText}</p>
                  </div>
                </Badge>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Chat;
