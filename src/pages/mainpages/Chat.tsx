/* eslint-disable consistent-return */
/* eslint-disable no-prototype-builtins */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-named-as-default */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import SalinaLogo from '@/assets/New Salina Favicon.svg';
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import MessagePair from '@/components/customs/Chat/MessagePair';
import ShareButton from '@/components/customs/Chat/ShareButton';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import NewChatBar from '@/components/customs/MessageBar/NewChatBar';
import ChatMinimap from '@/components/customs/Minimap/ChatMinimap';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import ChatIconSection from '@/components/customs/Navigation/ChatIconSection';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import ScrollToElement from '@/components/customs/ScrollToBottom/ScrollToElement';
import ActivitySidebar from '@/components/customs/Sidebar/ActivitySidebar/ActivitySidebar';
import ActivityTrackerItem from '@/components/customs/Sidebar/ActivitySidebar/ActivityTrackerItem';
import SourcesSidebar from '@/components/customs/Sidebar/ActivitySidebar/SourcesSidebar';
import FileSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import NotesSidebar from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
import ShareChatWorknoteSidebar from '@/components/customs/Sidebar/ShareChatWorknoteSidebar';
import ViewWorknoteListSidebar from '@/components/customs/Sidebar/Worknote/ViewWorknoteListSidebar';
import WorkNoteSidebar from '@/components/customs/Sidebar/Worknote/WorkNoteSidebar';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { ToastAction } from '@/components/ui/toast';
import { useToast } from '@/components/ui/use-toast';
import newTokenService from '@/dataServices/auth/newToken';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import useGetChatrooms from '@/hooks/useGetChatrooms';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import useUploadFile from '@/hooks/useUploadFile';
import { SIDEBAR_ICONS } from '@/lib/constants';
import {
  getActivityIcon,
  isDuplicate,
  renderValue,
} from '@/lib/helpers/activityHelper';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { getInitials } from '@/lib/helpers/getInitials';
import { persistVideoData } from '@/lib/helpers/localforagehelper';
import { secondsToDuration } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import {
  ActivityItem,
  IChat,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IChatroomAutoGenerateRequestPayload } from '@/lib/typings/IBebotChatroom';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { BEBOT } from '@/shared/endpoints/endpoints';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';

const Chat = () => {
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const { socket } = useWebSocket();

  const isInDocumentView = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInDocumentChatView = pathname.includes('document/chat');
  const isInChat = pathname === MAIN_ROUTES.CHAT;

  const { toast } = useToast();

  // Stores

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

  const { transcodedData, setTranscodedData } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
  ]);

  const {
    fileList,
    setFileList,
    currentFileId,
    setCurrentFileId,
    multipleFileId,
    setMultipleFileId,
  } = useFileStore();

  const { user, setSalinaToken, salinaToken } = useAuthStore();
  const { logsParameter } = useLogStore();

  const {
    currentRoomId,
    setCurrentRoomId,
    setIsSuggestReply,
    isSuggestReply,
    setSelectedAgent,
    selectedAgent,
    query,
    clearQuery,
    chatModels,
    totalMessagePairs,
    setFromShareChat,
  } = useChatroomStore();

  const {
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
    setShowWorkNoteSidebar,
    setHasFiles,
    setShowActivitySidebar,
    setShowFilesSidebar,
    showPdfViewer,
    setShowPdfViewer,
    setSelectedModelObject,
    activeIcon,
    setActiveIcon,
  } = useMainStore([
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
    'setShowWorkNoteSidebar',
    'setHasFiles',
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'showPdfViewer',
    'setShowPdfViewer',
    'selectedModelObject',
    'setSelectedModelObject',
    'activeIcon',
    'setActiveIcon',
  ]);

  // Document sidebar state for viewing extracted documents from chat history
  // This allows users to view document blocks that were extracted from chat messages
  // Works for both same user and different user scenarios (continuing shared chats)
  const [showDocumentSidebar, setShowDocumentSidebar] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  );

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
    setIsDoneGeneratingActivity,
    setIsUploadingFile,
    agentQuery,
    setAgentQuery,
    setIsError,
    setFileUploadError,
    setOpenRedirectModal,
    setActivityHeader,
    setActivityProgress,
    setUpdatingChatId,
    hasUserClosedWorknoteSidebar,
    setHasUserClosedWorknoteSidebar,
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
    'setIsDoneGeneratingActivity',
    'setIsError',
    'setFileUploadError',
    'setOpenRedirectModal',
    'setActivityHeader',
    'setActivityProgress',
    'setUpdatingChatId',
    'hasUserClosedWorknoteSidebar',
    'setHasUserClosedWorknoteSidebar',
  ]);

  const { setShowPip, setResetPlayerState } = videoPlayerStore([
    'setShowPip',
    'setResetPlayerState',
  ]);

  // Hooks

  const { getVideoLinks } = useUploadVideo();
  const { videoInfo } = useUploadFile();
  const scrollToBottom = useScrollToBottom();

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { ref: bottomRef } = useInView({
    threshold: 0,
  });

  // Services

  const { getFileProgress } = uploadProgressService();
  const {
    getChatRoom,
    updateChatRoom,
    autoGenerateChatroomName,
    getChatroomModels,
  } = bebotChatroomService();
  const { refetch: refetchChatroomForDocument } = useGetChatrooms();
  const { deleteChat, chatFeedback, getChatHistory } = chatHistoryService();
  const { getURL } = bebotUploadService();
  const { getNewToken } = newTokenService();

  // Mutations

  const {
    mutateAsync: autoGenerateChatroomNameMutation,
    isLoading: autoGenerateLoading,
  } = useMutation(autoGenerateChatroomName);
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { mutateAsync: deleteChatMutation } = useMutation(deleteChat);
  const { mutateAsync: chatFeedbackMutation, isLoading: isLoadingFeedback } =
    useMutation(chatFeedback);
  const { mutateAsync: getUrlMutation } = useMutation(getURL);

  // States

  const [searchParams, setSearchParams] = useSearchParams();
  const fileParams = searchParams.get('file');
  const aiSearch = searchParams.get('search');
  const rid = searchParams.get('rid') || searchParams.get('roomId');
  const fileID = isInDocumentView
    ? searchParams.get('fileId')
    : searchParams.get('fileID');
  const processId = searchParams.get('processId');
  const selectedFocus =
    searchParams.get('source') || selectedSearchSource?.key || undefined;
  const selectedMode = searchParams.get('mode');

  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const chatRef = useRef<HTMLDivElement>(null);

  const [refetch, setRefetch] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [botResponse, setBotResponse] = useState('');
  const [isRequestPending, setIsRequestPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);

  const [timelineData, setTimelineData] = useState<ActivityItem[]>([
    // ...activitySidebarSampleData,
  ]);

  // track timeline auto scroll state
  // const [isUserAtBottom, setIsUserAtBottom] = useState(true);

  const [initialFootnotes, setInitialFootnotes] = useState<any[]>([]);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [showMiniSources, setShowMiniSources] = useState(false);
  const [allMiniSources, setAllMiniSources] = useState<
    Array<{
      url: string;
      website_name: string;
    }>
  >([]);
  const [showMiniQueries, setShowMiniQueries] = useState<boolean>(false);
  const [allMiniQueries, setAllMiniQueries] = useState<{
    items: string[];
    related_terms?: { [key: string]: string[] };
    activity_index?: number;
  }>({ items: [] });
  // Track user scroll actions
  const [hasUserScrolled, setHasUserScrolled] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  // const [messagePairCount, setMessagePairCount] = useState(0);

  // Track currently visible message pair for minimap highlighting
  const [currentlyVisibleMessageIndex, setCurrentlyVisibleMessageIndex] =
    useState<number | null>(null);
  // Track if user has explicitly closed the WorknoteSidebar
  // Removed local state - now using chatStore

  const worknoteIdFromParams = searchParams.get('worknoteId');
  const { selectWorknote } = useWorknoteUI();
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
    refetchOnWindowFocus: false,
  });

  // Fetch chat history data
  const {
    data: chatHistory,
    isLoading: isChatHistoryLoading,
    isFetching: isFetchingChatHistory,
    fetchNextPage,
    hasNextPage,
    isRefetching: isRefetchingChatHistory,
    refetch: chatHistoryRefresh,
    isError: isErrorChatHistory,
  } = getChatHistory({
    payload: {
      chat_room_id: currentRoomId!,
      page: 1,
      limit: 10,
    },
    enabled: !!currentRoomId!,
    retry: 1,
  });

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
            worknote_id: item.worknote_id,
            type: item.role,
            sources:
              item.sources && item.sources.length > 0 ? item.sources : [],
            suggestion: item.suggested_replies,
            file: item.files && item.files.length > 0 ? item.files : undefined,
            file_id: item.file_id,
            isContextCleared: item.is_context_cleared,
            feedback: item.feedback,
            isAgentSelected: item.is_agent_selected,
            agentName: item.agent_name,
            imageUrl: item.image_url
              ? getImageUrl(item.image_url, salinaToken.access_token)
              : undefined,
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

  const { data: audioVideoLinks } = getVideoLinks({
    payload: { process_id: processId || '', file_type: 'mp4' },
  });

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
    ],
  );

  // Function to update chatroom settings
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
      } catch {
        // Handle error silently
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
    } catch {
      // Handle error silently
    }
  };

  // Function to get PDF URL
  const getPDFUrl = async (file_id: string) => {
    await getUrlMutation(
      { file_id },
      {
        onSuccess: (res: any) => {
          setActivePdfID({ file: res.data[0], page: 1 });
          setShowPdfViewer(true);

          if (isInChat) {
            setShowWorkNoteSidebar(true);
          }

          if (!isInDocumentView) {
            setActiveIcon(['pdf']);
            setShowActivitySidebar(false);
            setIsBotTyping(false);
          } else {
            setActiveIcon(['chat', 'pdf']);
          }

          setShowAgentSidebar(false);
        },
        onError: () => {
          // Handle error silently
        },
      },
    );

    setShowPip(false);
  };

  const getEndpoint = (file_id: string, agent_name: string | undefined) => {
    const projectId = sessionStorage.getItem('projectId');

    // Always use chat with file endpoint if project id is present
    if (chatRoomData?.data?.[0]?.project_id || projectId) {
      return BEBOT.LLM.CHAT_WITH_PROJECT;
    }

    if (selectedFocus && selectedFocus !== 'salina') {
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

  // 🚀 NEW: Simple document block detection for worknote_id extraction
  const detectDocumentBlocks = (message: string) => {
    const documentBlockRegex = /~~~document\s*([\s\S]*?)(?:~~|$)/g;
    const worknoteIdRegex = /worknote_id[=:]"?([^"\s}]+)"?/;

    let documentFound = false;
    let primaryWorknoteId: string | null = null;

    let match;
    // eslint-disable-next-line no-cond-assign
    while ((match = documentBlockRegex.exec(message)) !== null) {
      documentFound = true;
      const documentContent = match[1];

      // Check if this document block has a worknote_id
      const worknoteIdMatch = documentContent.match(worknoteIdRegex);
      const worknoteId = worknoteIdMatch?.[1];

      if (worknoteId && !primaryWorknoteId) {
        primaryWorknoteId = worknoteId;
      }
    }

    return { worknoteId: primaryWorknoteId, documentFound };
  };

  // ✅ Extract all unique worknote IDs from chat history
  const extractWorknoteIds = (): string[] => {
    if (!getChatHistoryData || getChatHistoryData.length === 0) {
      return [];
    }

    // Extract all unique worknote_ids from chat history
    const worknoteIds = getChatHistoryData
      .map((item: IChat) => item.worknote_id)
      .filter((id: string | undefined): id is string => !!id) // Remove undefined values
      .filter(
        (id: string, index: number, array: string[]) =>
          array.indexOf(id) === index,
      ); // Remove duplicates

    return worknoteIds;
  };

  /**
   * Handles the query for the chatroom by sending a request to the LLM service.
   * Initializes the necessary states and prepares the data to be sent.
   *
   * @param {Object} params - The parameters for the query.
   * @returns {Promise<string>} - A promise that resolves with the response from the LLM service.
   */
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
    keepSidebarOpen = false,
    worknote_id,
  }: HandleQueryType) => {
    if (isRequestPending) {
      return;
    }

    setIsRequestPending(true);
    setIsBotTyping(true);
    setChatStoreBotTyping(true);
    setShowActivitySidebar(true);
    setBotResponse('');
    setErrorMsg('');
    setRefetch(false);
    setTimelineData([]);
    setIsDoneFetching(false);

    // Only close sidebars if keepSidebarOpen is false
    if (!keepSidebarOpen) {
      setShowFilesSidebar(false);
      setShowAgentSidebar(false);
      setShowWorkNoteSidebar(false);
      setShowPdfViewer(false);
      setShowNotes(false);
      setActiveIcon(['chat']);
    } else if (worknote_id && !activeIcon.includes('worknote')) {
      // ✅ When keeping sidebar open (Ask Salina or editing worknote), ensure worknote icon stays active
      // This keeps the WorknoteSidebar visible so users can see changes in real-time
      setActiveIcon([
        ...activeIcon.filter((icon) => icon !== 'chat'),
        'worknote',
      ]);
    }

    const xhr = new XMLHttpRequest();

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
    const currentEndpoint = endpoint || getEndpoint(file_id, agent_name);
    const projectId =
      sessionStorage.getItem('projectId') ||
      chatRoomData?.data?.[0]?.project_id;

    if (!access_token) {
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
    }

    formData.append('user_id', user ? user._id : '');
    formData.append('chat_room_id', chat_room_id);

    formData.append('message', message || query || '');
    clearQuery();

    formData.append('remaining_tokens', (100000).toString());
    formData.append('model', selectedModel);
    formData.append('access_token', user.token);
    formData.append('is_suggest_reply', `${is_suggest_reply}`);

    if (projectId) {
      formData.append('project_id', projectId);
      sessionStorage.removeItem('projectId');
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

    if (mode) {
      formData.append('mode', mode);
    }

    if (logsParameter) {
      formData.append('timezone', logsParameter.timezone);
    } else {
      formData.append(
        'timezone',
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
    }

    if (selectedFocus) {
      formData.append('selected_focus', selectedFocus);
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
    } else if (aiSearch && file_id === '' && fileList.length > 0) {
      formData.append('is_ai_search', 'false');
    } else {
      formData.append('use_image_generator', 'false');
      formData.append('selected_focus', 'any');
    }

    if (platform || selectedPlatform) {
      formData.append('platform', platform || selectedPlatform);
    }

    // ✅ Include specific worknote_id for editing existing worknote
    if (worknote_id) {
      formData.append('worknote_id', worknote_id);
    }

    xhr.open('POST', currentEndpoint);

    xhr.setRequestHeader(
      'Authorization',
      `Bearer ${access_token || salinaToken.access_token}`,
    );

    xhr.timeout = 300000;

    xhr.onloadend = () => {
      setIsRequestPending(false);
    };

    xhr.onerror = () => {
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
    xhr.ontimeout = () => {
      setIsBotTyping(false);
      setChatStoreBotTyping(false);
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
          endpoint: currentEndpoint,
          access_token: token.access_token,
        });

        return;
      }

      if (xhr.status >= 400) {
        const parse: {
          server_response: string;
          success: boolean;
          message: string;
          data: any;
        } = JSON.parse(xhr.responseText);

        if (parse.server_response === 'Chatroom ID does not exist.') {
          chatRoomRefetch();
        }

        setErrorMsg(parse.server_response || parse.message);
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setFileList([]);
        setTimelineData([]);

        const removeFile = messages.splice(-2);
        setMessages(removeFile);
        return;
      }
      if (xhr.status >= 500) {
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
      if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        // ✅ Check if this is a streaming response (contains multiple JSON chunks)
        const isStreamingResponse = xhr.responseText.includes('{"content":');

        if (!isStreamingResponse) {
          // ✅ Parse JSON response to check for errors (only for non-streaming responses)
          try {
            const responseData = JSON.parse(xhr.responseText);

            // ✅ Check if response indicates an error
            if (responseData.success === false || responseData.error) {
              setErrorMsg(
                responseData.message ||
                  responseData.error ||
                  'Failed to process request',
              );
              setIsBotTyping(false);
              setChatStoreBotTyping(false);
              setFileList([]);
              setTimelineData([]);

              toast({
                variant: 'destructive',
                title: toastLang.error,
                description:
                  responseData.message ||
                  responseData.error ||
                  'Failed to process request',
              });

              const removeFile = messages.splice(-2);
              setMessages(removeFile);
              return;
            }
          } catch (parseError) {
            setErrorMsg('Invalid response format');
            setIsBotTyping(false);
            setChatStoreBotTyping(false);
            setFileList([]);
            setTimelineData([]);

            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: 'Invalid response format from server',
            });

            const removeFile = messages.splice(-2);
            setMessages(removeFile);
            return;
          }
        }

        // Continue with existing success logic
        queryClient.invalidateQueries(['chat_history']);
        queryClient.invalidateQueries(['infinite_projects']);
        setIsDoneGeneratingActivity(true);
        setChatStoreBotTyping(false);
        await chatHistoryRefresh();

        setActivityHeader('');
        setActivityProgress(0);

        if (mode === 'short_summarize') {
          handleUpdateChatroom(currentRoomId as string, true, selectedModel);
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

  // Handles generating chatroom name when new chat is created
  const handleAutoGenerateChatroomName = (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    autoGenerateChatroomNameMutation(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries(['chatrooms']);
        chatRoomRefetch();
        setIsBotTyping(false);
        setChatStoreBotTyping(false);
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

  // Fetches data for video processing
  const fetchData = async () => {
    if (audioVideoLinks) {
      setVideoLink(audioVideoLinks.data.presigned_urls.raw);

      const getVideo = await fetch(audioVideoLinks.data.presigned_urls.raw);
      const getVideoBlob = await getVideo.blob();
      const videoUrl = URL.createObjectURL(getVideoBlob);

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
          video_url: videoUrl,
        });
      }
    }
  };

  // Handles short summarize after single file upload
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

        const basePayload = {
          platform: videoFiles.includes(
            getChatHistoryData[0].files?.[0].file_type,
          )
            ? ('salina' as const)
            : ('bebot' as const),
          file_id: currentFileId || '',
          chat_room_id: chatRoomData.data[0]._id,
          isGenerateImage:
            selectedMode === 'image' ? true : (generateImage as boolean),
          is_suggest_reply: isSuggestReply,
        };

        await handleQuery(
          query && fileParams
            ? {
                ...basePayload,
                message: query,
                endpoint: BEBOT.LLM.CHAT_WITH_FILE,
              }
            : {
                ...basePayload,
                mode: 'short_summarize',
                transcribed_id:
                  getChatHistoryData[0].files?.[0].transcription_id || '',
                file_type: getChatHistoryData[0].files?.[0].file_type || '',
                video_source:
                  getChatHistoryData[0].files?.[0].video_source || '',
                is_suggest_reply: isSuggestReply,
                endpoint: BEBOT.LLM.CHAT_WITH_FILE_MICROSUMMARIZE,
              },
        );

        if (query && fileParams) {
          setSearchParams(
            (prev) => {
              prev.delete('query');
              return prev;
            },
            { replace: true },
          );
        }

        setIsBotTyping(false);
        setChatStoreBotTyping(false);
        setUploadToApp({
          UploadedFiles: [],
          currentChatRoomId: '',
          uploadedTo: '',
        });

        if (isInDocumentChatView) {
          refetchChatroomForDocument();
        }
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
    if (sizeContainer === 'default' || sizeContainer === 'min') {
      return 38;
    }

    if (sizeContainer === 'max') {
      return 55;
    }
    return 30;
  };

  // Refs for scrolling to specific message pairs
  const messageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Renders a list of message pairs consisting of user messages and their corresponding assistant messages.
  const renderMessages = () => {
    const messagePairs: { user: MessageType[]; assistant: MessageType[] }[] =
      [];
    const assistantMessagesMap: Record<string, MessageType[]> = {};

    messages.forEach((message) => {
      if (message.type === 'assistant' && message.query_id) {
        if (!assistantMessagesMap[message.query_id]) {
          assistantMessagesMap[message.query_id] = [];
        }
        assistantMessagesMap[message.query_id].push(message);
      }
    });

    let userMessages: MessageType[] = [];

    messages.forEach((message, index) => {
      if (message.type === 'user') {
        userMessages.push(message);

        const nextMessage = messages[index + 1];
        if (!nextMessage || nextMessage.type === 'assistant') {
          messagePairs.push({ user: userMessages, assistant: [] });
          userMessages = [];
        }
      }
    });

    messagePairs.forEach((pair) => {
      const lastUserId = pair.user[pair.user.length - 1].id;
      if (assistantMessagesMap[lastUserId]) {
        // eslint-disable-next-line no-param-reassign
        pair.assistant = assistantMessagesMap[lastUserId];
      }
    });

    const totalPairs = totalMessagePairs;
    const visibleCount = messagePairs.length;

    return {
      messagePairs,
      jsx: messagePairs.map((pair, index) => (
        <div
          className="h-full w-full"
          key={`message-pair-wrapper-${pair.user[0].id}-${index}`}
          ref={(el) => {
            messageRefs.current[totalPairs - visibleCount + index] = el;
          }}
        >
          <MessagePair
            key={`message-pair-${pair.user[0].id}-${index}`}
            userMessages={pair.user}
            assistantMessages={pair.assistant}
            index={totalPairs - visibleCount + index}
            isLastPair={index === messagePairs.length - 1}
            // showActivitySidebar={showActivitySidebar}
            timelineData={timelineData}
            handleDeleteChat={handleDeleteChat}
            handleChatFeedback={handleChatFeedback}
            isBotTyping={isBotTyping}
            isDeleting={isDeleting}
            handleQuery={handleQuery}
            setMessages={setMessages}
            isLoadingFeedback={isLoadingFeedback}
            botResponse={index === messagePairs.length - 1 ? botResponse : ''}
            initialFootnotes={initialFootnotes}
            chatRef={chatRef}
            messagePair={messagePairs}
            messages={messages}
            query={query || ''}
            fileParams={!!fileParams}
            isRequestPending={isRequestPending}
            chatHistory={getChatHistoryData}
            isChatHistoryLoading={isChatHistoryLoading}
            isFetchingChatHistory={isFetchingChatHistory}
            onDocumentClick={(documentId) => {
              setSelectedDocumentId(documentId);
              setShowDocumentSidebar(true);

              // Close other sidebars when opening document sidebar
              // Remove all active icons except 'chat' to close other sidebars
              const filteredIcons = activeIcon.filter(
                (icon) => icon === 'chat',
              );
              setActiveIcon(filteredIcons);

              // Close worknote sidebar by setting hasUserClosedWorknoteSidebar to true
              setHasUserClosedWorknoteSidebar(true);
            }}
            selectedDocumentId={selectedDocumentId}
            onCloseDocumentSidebar={() => setShowDocumentSidebar(false)}
          />
        </div>
      )),
    };
  };

  const { messagePairs } = renderMessages();

  // Intersection observer for tracking visible message pairs
  const messagePairObserver = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (worknoteIdFromParams && isInChat) {
      selectWorknote(worknoteIdFromParams);
    }
  }, [worknoteIdFromParams, isInChat, selectWorknote]);

  // Initialize intersection observer for message pairs. For manual scrolling
  useEffect(() => {
    messagePairObserver.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(
              entry.target.getAttribute('data-index') || '0',
              10,
            );
            setCurrentlyVisibleMessageIndex(index);
          }
        });
      },
      {
        threshold: 0.3,
        rootMargin: '-20% 0px -20% 0px',
      },
    );

    return () => {
      if (messagePairObserver.current) {
        messagePairObserver.current.disconnect();
      }
    };
  }, []);

  // Handle auto-send functionality for explain text feature
  useEffect(() => {
    const autoSend = searchParams.get('autoSend');
    if (autoSend === 'true' && query && query.trim() !== '') {
      // Auto-trigger the send functionality
      const timeoutId = setTimeout(() => {
        // First, add the user message to the messages array (like NewChatBar does)
        if (messages && messages.length === 1 && messages[0].id === '0') {
          setMessages([
            {
              id: '0',
              message: query,
              type: 'user',
              feedback: null,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: prev.length.toString(),
              message: query,
              type: 'user',
              feedback: null,
            },
          ]);
        }

        // Then call handleQuery (like NewChatBar does)
        handleQuery({
          file_id: fileID || '',
          chat_room_id: rid || currentRoomId || '',
          isGenerateImage: false,
          is_suggest_reply: false,
          message: query,
          platform: 'bebot',
        });

        // Remove the autoSend parameter to prevent re-sending
        setSearchParams(
          (prev) => {
            prev.delete('autoSend');
            return prev;
          },
          { replace: true },
        );
      }, 500); // Small delay to ensure everything is loaded

      return () => clearTimeout(timeoutId);
    }
  }, [
    searchParams,
    query,
    handleQuery,
    fileID,
    rid,
    currentRoomId,
    setSearchParams,
    messages,
    setMessages,
  ]);

  // Handle custom event for auto-send without navigation
  useEffect(() => {
    const handleAutoSendEvent = (event: CustomEvent) => {
      const {
        query: eventQuery,
        fileId,
        rid: eventRid,
        keepSidebarOpen,
      } = event.detail;

      if (eventQuery && eventQuery.trim() !== '') {
        // First, add the user message to the messages array
        setMessages((prev) => [
          ...prev,
          {
            id: prev.length.toString(),
            message: eventQuery,
            type: 'user',
            feedback: null,
          },
        ]);

        // Then call handleQuery directly with keepSidebarOpen flag
        handleQuery({
          file_id: fileId || '',
          chat_room_id: eventRid || currentRoomId || '',
          isGenerateImage: false,
          is_suggest_reply: false,
          message: eventQuery,
          platform: 'bebot',
          keepSidebarOpen: keepSidebarOpen || false,
        });

        // Clean up the URL parameter
        setSearchParams(
          (prev) => {
            prev.delete('autoSend');
            return prev;
          },
          { replace: true },
        );
      }
    };

    // Add event listener for custom autoSend event
    window.addEventListener(
      'triggerAutoSend',
      handleAutoSendEvent as EventListener,
    );

    return () => {
      window.removeEventListener(
        'triggerAutoSend',
        handleAutoSendEvent as EventListener,
      );
    };
  }, [handleQuery, currentRoomId, setSearchParams, setMessages]);

  useEffect(() => {
    setFromShareChat(false);
  }, []);

  // Observe message pair elements when they change
  useEffect(() => {
    if (messagePairObserver.current) {
      messagePairObserver.current.disconnect();

      messageRefs.current.forEach((ref, index) => {
        if (ref) {
          ref.setAttribute('data-index', index.toString());
          messagePairObserver.current?.observe(ref);
        }
      });
    }
  }, [messagePairs.length]);

  // user scroll to message pair
  // const scrollToMessagePair = async (index: number) => {
  //   if (messageRefs.current[index]) {
  //     messagePairObserver.current?.disconnect();
  //     setCurrentlyVisibleMessageIndex(index);

  //     messageRefs.current[index]?.scrollIntoView({ behavior: 'smooth' });
  //     setHighlightedMessagePairIndex(index);
  //     setTimeout(() => {
  //       setHighlightedMessagePairIndex(null);
  //     }, 2000);
  //   }

  //   const interval = setInterval(() => {
  //     if (messageRefs.current[index]) {
  //       clearInterval(interval);

  //       if (!isFetchingChatHistory) {
  //         setTimeout(() => {
  //           requestAnimationFrame(() => {
  //             messageRefs.current[index]?.scrollIntoView({
  //               behavior: 'smooth',
  //               block: 'start',
  //             });
  //           });
  //         }, 1500);
  //         setHighlightedMessagePairIndex(index);
  //         setTimeout(() => {
  //           setHighlightedMessagePairIndex(null);
  //         }, 3000);
  //       }
  //     } else {
  //       chatRef.current?.scrollBy({ top: -5000, behavior: 'smooth' });
  //     }
  //   }, 500);
  // };

  // enable observer when user scrolls
  useEffect(() => {
    const handleUserScroll = () => {
      if (messagePairObserver.current) {
        messageRefs.current.forEach((ref, idx) => {
          if (ref) {
            ref.setAttribute('data-index', idx.toString());
            messagePairObserver.current?.observe(ref);
          }
        });
      }
    };
    window.addEventListener('wheel', handleUserScroll, { passive: true });
  }, []);

  // Listens for activity tracker events and updates the timeline data
  useEffect(() => {
    socket.emit('join_room', rid || '');
    socket.on('activity_tracker', (data: string) => {
      const parseActivity = JSON.parse(data) as {
        activity_status: string;
        sources?: string;
        activity?: string;
        queries?: string;
        function_call?: string;
        inference?: string;
        model_used?: string;
        recipient_email?: string;
        subject?: string;
        message_body?: string;
        timezone?: string;
        scheduled_message?: string;
        scheduled_timestamp?: string;
        event_summary?: string;
        location?: string;
        content_type?: string;
        main_question?: string;
        related_terms?: string;
        sub_questions?: string;
        files?: string;
        [key: string]: any; // for other possible key value pairs
      };

      if (parseActivity.activity_header) {
        setActivityHeader(parseActivity.activity_header);
      }

      if (parseActivity.progress !== undefined) {
        setActivityProgress(parseActivity.progress);
      }

      setTimelineData((prev) => {
        let newEntry: {
          id: number;
          title: string;
          icon: JSX.Element | undefined;
          description?: JSX.Element;
        } = {
          id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
          title: '',
          icon: undefined,
        };

        const activityText =
          parseActivity.activity_status || parseActivity.activity || '';

        if (parseActivity.activity) {
          if (parseActivity.queries) {
            const queriesList =
              typeof parseActivity.queries === 'string'
                ? JSON.parse(parseActivity.queries)
                : parseActivity.queries || [];

            const relatedTerms =
              typeof parseActivity.related_terms === 'string'
                ? parseActivity.related_terms
                : parseActivity.related_terms || {};

            newEntry = {
              id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
              title: activityText,
              icon: getActivityIcon(activityText, prev),
              description: queriesList ? (
                <div className="w-full">
                  {queriesList
                    .slice(0, 2)
                    .map((queryText: string, index: number) => (
                      <ActivityTrackerItem
                        key={`query-${index}`}
                        query={{ queryText, index }}
                      />
                    ))}

                  {queriesList && queriesList.length > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      className="m-0 ml-0.5 mt-2 h-fit p-0 text-left text-xs text-text-paragraph"
                      onClick={() => {
                        setShowMiniQueries(true);
                        setAllMiniQueries({
                          items: queriesList,
                          related_terms: relatedTerms,
                          activity_index: newEntry.id,
                        });
                      }}
                    >
                      {queriesList.length > 2
                        ? `View all queries (${queriesList.length})`
                        : `View related terms (${Object.keys(relatedTerms).length})`}
                    </Button>
                  )}
                </div>
              ) : undefined,
            };
          } else if (parseActivity.sources) {
            const sources = JSON.parse(parseActivity.sources) as Array<{
              url: string;
              website_name: string;
            }>;

            newEntry = {
              id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
              title: activityText,
              icon: getActivityIcon(activityText, prev),
              description: sources ? (
                <>
                  <div className="flex flex-wrap gap-1">
                    {sources.slice(0, 5).map((source) => {
                      return (
                        <ActivityTrackerItem
                          key={`scrape-links-${source.url}`}
                          source={source}
                        />
                      );
                    })}
                  </div>

                  <Button
                    variant="link"
                    size="sm"
                    className="m-0 ml-0.5 mt-2 h-fit p-0 text-left text-xs text-text-paragraph"
                    onClick={() => {
                      setShowMiniSources(true);
                      setAllMiniSources(sources);
                    }}
                  >
                    View all sources ({sources.length})
                  </Button>
                </>
              ) : undefined,
            };
          } else if (parseActivity.files) {
            const files = parseActivity.files as unknown as Array<{
              file_id: string;
              file_name: string;
              file_type: string;
              score: string;
            }>;

            newEntry = {
              id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
              title: activityText,
              icon: getActivityIcon(activityText, prev),
              description: files ? (
                <div className="w-full">
                  {files.map((file) => (
                    <ActivityTrackerItem
                      key={`data-${file.file_id}`}
                      file={{
                        file_name: file.file_name,
                        file_type: file.file_type,
                        file_id: file.file_id,
                        score: file.score,
                      }}
                    />
                  ))}
                </div>
              ) : undefined,
            };
          } else if (
            !parseActivity.queries &&
            !parseActivity.sources &&
            !parseActivity.files
          ) {
            const activityGroups = {
              email: ['recipient_email', 'subject', 'message_body', 'timezone'],
              scheduling: [
                'scheduled_message',
                'scheduled_timestamp',
                'timezone',
              ],
              event: ['event_summary', 'location', 'message_body', 'timezone'],
              function: ['function_call', 'inference', 'model_used'],
              content: ['content_type'],
              question: ['sub_questions', 'related_terms'],
            };

            const matchingGroup = Object.entries(activityGroups).find(
              ([, keys]) => keys.some((key) => key in parseActivity),
            );

            if (matchingGroup) {
              const [, activityKeys] = matchingGroup;
              const descriptionElements: JSX.Element[] = [];

              // skip main_question if it exists in sub_questions
              if (
                parseActivity.main_question &&
                parseActivity.sub_questions &&
                Array.isArray(parseActivity.sub_questions) &&
                parseActivity.sub_questions.includes(
                  parseActivity.main_question,
                )
              ) {
                delete parseActivity.main_question;
              }

              activityKeys.forEach((key) => {
                if (parseActivity[key]) {
                  const rendered = renderValue(parseActivity[key], key);
                  if (rendered.elements) {
                    descriptionElements.push(...rendered.elements);
                  } else if (rendered.text) {
                    descriptionElements.push(
                      <ActivityTrackerItem
                        key={key}
                        query={{
                          queryText: rendered.text,
                          index: 0,
                        }}
                      />,
                    );
                  }
                }
              });

              newEntry = {
                id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
                title: activityText,
                icon: getActivityIcon(activityText, prev),
                description:
                  descriptionElements.length > 0 ? (
                    <div className="w-full">
                      {descriptionElements.slice(0, 1)}
                      {descriptionElements.length > 1 && (
                        <Button
                          variant="link"
                          size="sm"
                          className="m-0 ml-0.5 mt-2 h-fit p-0 text-left text-xs text-text-paragraph"
                          onClick={() => {
                            setShowMiniQueries(true);
                            const allQueries = descriptionElements.map(
                              (element) => element.props.query.queryText,
                            );
                            setAllMiniQueries({
                              items: allQueries,
                            });
                          }}
                        >
                          View all items
                        </Button>
                      )}
                    </div>
                  ) : undefined,
              };
            }
          }
        } else if (parseActivity.activity_status) {
          newEntry = {
            id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
            title: activityText,
            icon: getActivityIcon(parseActivity.activity_status, prev),
          };
        } else {
          return prev;
        }

        // if (!isDuplicate(prev[prev.length - 1], newEntry)) {
        //   const newTimelineData = [...prev, newEntry];

        //   // trigger immediate scroll after timeline update only if user is at bottom
        //   setTimeout(() => {
        //     if (isUserAtBottom && chatRef.current) {
        //       chatRef.current.scrollTo({
        //         top: chatRef.current.scrollHeight,
        //         behavior: 'smooth',
        //       });
        //     }
        //   }, 100);

        //   return newTimelineData;
        // }

        if (!isDuplicate(prev[prev.length - 1], newEntry)) {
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
      socket.off('activity_tracker');
      socket.off('footnotes');
    };
  }, []);

  // auto-scroll to bottom when timeline data updates
  // only if user is at bottom
  // useEffect(() => {
  //   if (timelineData.length > 0 && isUserAtBottom && chatRef.current) {
  //     setTimeout(() => {
  //       if (chatRef.current && isUserAtBottom) {
  //         chatRef.current.scrollTo({
  //           top: chatRef.current.scrollHeight,
  //           behavior: 'smooth',
  //         });
  //       }
  //     }, 150);
  //   }
  // }, [timelineData.length, isUserAtBottom]);

  // // Reset user position tracking when timeline data is cleared (new query starts)
  // useEffect(() => {
  //   if (timelineData.length === 0) {
  //     setIsUserAtBottom(true);
  //   }
  // }, [timelineData.length]);

  // // additional effect to handle timeline content updates
  // // not just length changes
  // useEffect(() => {
  //   if (
  //     timelineData.length > 0 &&
  //     isUserAtBottom &&
  //     chatRef.current &&
  //     activeIcon.includes('activity-tracker')
  //   ) {
  //     setTimeout(() => {
  //       if (chatRef.current && isUserAtBottom) {
  //         chatRef.current.scrollTo({
  //           top: chatRef.current.scrollHeight,
  //           behavior: 'smooth',
  //         });
  //       }
  //     }, 200);
  //   }
  // }, [timelineData, isUserAtBottom, activeIcon]);

  // Fetches video data and updates the application state when audioVideoLinks are available.
  useEffect(() => {
    if (processId && rid && audioVideoLinks) {
      setCurrentRoomId(rid);
      fetchData();
      setShowActivitySidebar(true);

      const newVid: UploadedFileProps = {
        title: audioVideoLinks.data.file_name,
        transcription_name: audioVideoLinks.data.file_name,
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

  // Initializes player state and suggest reply setting based on chat room data.
  useEffect(() => {
    setResetPlayerState();
    setVideoLink('');
    setShowPip(false);

    if (chatRoomData && chatRoomData.data.length > 0) {
      setIsSuggestReply(chatRoomData.data[0].is_suggested_reply_on);
    }
  }, []);

  // Updates selected agent and platform based on chat history data, and triggers refetch if a single file is present.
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
      setRefetch(true);
    }

    if (getChatHistoryData && getChatHistoryData.length > 0) {
      setSelectedPlatform(getChatHistoryData[0].platform);
    }

    handleShortSummarize({});
  }, [getChatHistoryData]);

  // Update messages with the bot's response when it is available, regardless of video attachment status.
  useEffect(() => {
    if (
      (botResponse !== '' && !isVideoAttaching) ||
      (botResponse !== '' && isVideoAttaching)
    ) {
      // 🚀 NEW: Detect document blocks and extract worknote ID
      const { worknoteId, documentFound } = detectDocumentBlocks(botResponse);

      // Reset hasUserClosedWorknoteSidebar when new document blocks are detected
      if (documentFound) {
        setHasUserClosedWorknoteSidebar(false);
      }

      // ✅ Invalidate worknote queries when worknote is edited via chat
      if (worknoteId) {
        // Always invalidate to mark cache as stale
        queryClient.invalidateQueries(['worknote', worknoteId]);
        queryClient.invalidateQueries(['worknote_versions', worknoteId]); // ✅ FIX: Invalidate versions to show WorknoteVersion dropdown
        queryClient.invalidateQueries(['infinite_worknotes']);

        // Don't refetch during typing - let the streaming effect handle it
        // Refetch only after bot finishes to update the final content
        if (!isBotTyping) {
          queryClient.refetchQueries({
            queryKey: ['worknote', worknoteId],
            exact: true,
          });
          queryClient.refetchQueries({
            queryKey: ['worknote_versions', worknoteId],
            exact: true,
          }); // ✅ FIX: Also refetch versions after bot finishes
        }
      }

      setMessages((prev) =>
        prev.map((item, index) =>
          index === prev.length - 1
            ? {
                ...item,
                message: botResponse, // Keep original message for BotChat to process
                // Set worknote_id if document was found
                worknote_id: documentFound
                  ? worknoteId || undefined
                  : item.worknote_id,
              }
            : item,
        ),
      );
    }
  }, [botResponse, isVideoAttaching, isBotTyping, queryClient]);

  // ✅ NEW: Refetch worknote when bot finishes typing to ensure real-time updates
  useEffect(() => {
    if (!isBotTyping && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];

      // Check if last message has a worknote_id (edited via chat)
      if (lastMessage?.worknote_id && lastMessage.type === 'assistant') {
        // Force refetch to get the latest saved worknote from backend
        queryClient.refetchQueries({
          queryKey: ['worknote', lastMessage.worknote_id],
          exact: true,
        });
        // ✅ FIX: Also refetch versions to update WorknoteVersion dropdown
        queryClient.refetchQueries({
          queryKey: ['worknote_versions', lastMessage.worknote_id],
          exact: true,
        });
      }
    }
  }, [isBotTyping, messages, queryClient]);

  // Handles file upload completion and reset state
  useEffect(() => {
    if (
      progressData &&
      progressData.data.progress === 100 &&
      progressData.data.status === 'Done' &&
      refetch
    ) {
      setFileList([]);
      resetUploadState();
      setIsUploadingFile(false);
      setUploadToApp({
        UploadedFiles: [],
        currentChatRoomId: '',
        uploadedTo: '',
      });
      setIsError(false);
      handleShortSummarize({ callShortSummarize: true });
      setRefetch(false);
    } else if (
      progressData &&
      progressData?.data.status === 'Error' &&
      refetch
    ) {
      setRefetch(false);
      setFileList([]);
      setUploadToApp({
        UploadedFiles: [],
        currentChatRoomId: '',
        uploadedTo: '',
      });
      setIsError(true);
    } else if (isError && progressError) {
      const progressUploadError = progressError?.response?.data?.data?.message;
      setRefetch(false);
      setUploadToApp({
        UploadedFiles: [],
        currentChatRoomId: '',
        uploadedTo: '',
      });
      setIsError(true);
      setErrorMsg(progressUploadError);
      setMessages([]);
      setMultipleFileId('');
      chatHistoryRefresh();
      chatRoomRefetch();
      setShowActivitySidebar(false);
      if (!refetch) {
        return;
      }

      if (isInDocumentChatView && getChatHistoryData.length <= 1) {
        setFileUploadError(progressUploadError || '');
        setOpenRedirectModal(true);
      } else {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: progressUploadError,
          duration: Infinity,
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
    } else if (progressData && progressData.data.progress < 100) {
      setIsUploadingFile(true);
    }
  }, [
    progressData?.data.status,
    progressData?.data.progress,
    getChatHistoryData.length,
    refetch,
    isError,
    progressError,
    getChatHistoryData,
  ]);

  // Handles logic for calling auto generate chatroom name when new chat is created
  useEffect(() => {
    if (
      getChatHistoryData.length > 1 &&
      !autoGenerateLoading &&
      chatRoomData &&
      chatRoomData?.data.length > 0 &&
      chatRoomData?.data[0].title === 'New Chat'
    ) {
      // if chat
      if (!generateImage && !selectedMode) {
        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[0]?.content || '', // first assistant chat
          remaining_tokens: 100000,
        });
      } else if (generateImage || selectedMode === 'image') {
        // if image generation
        handleAutoGenerateChatroomName({
          chat_room_id: currentRoomId || '',
          chat: getChatHistoryData[1].content || '', // first user chat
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
    if (selectedAgent) {
      chatHistoryRefresh();
    }
  }, [selectedAgent]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      if (uploadToApp.UploadedFiles.length !== 0 || isBotTyping) {
        scrollToBottom(chatRef);
        setTimelineData([]);
      }
    }
  }, [uploadToApp.UploadedFiles.length, isBotTyping]);

  // Scroll to bottom when bot finishes typing (isBotTyping changes from true to false)
  useEffect(() => {
    if (chatRef && chatRef.current && !isBotTyping && messages.length > 0) {
      // Use a small delay to ensure DOM has updated after bot response is complete
      setTimeout(() => {
        if (chatRef.current) {
          chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [isBotTyping, messages.length]);

  // Fetch next page when top is in view
  useEffect(() => {
    if (topInview && hasNextPage && !isFetchingChatHistory) {
      fetchNextPage();
    }
  }, [topInview, hasNextPage, isFetchingChatHistory, fetchNextPage]);

  useEffect(() => {
    if (
      getChatHistoryData &&
      getChatHistoryData.length > 0 &&
      chatRef.current
    ) {
      setTimeout(() => {
        if (chatRef.current) {
          chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [getChatHistoryData.length]);

  // Reset sidebar closure state when new streaming starts or user opens sidebar
  useEffect(() => {
    const currentContent =
      isBotTyping && botResponse
        ? botResponse
        : messages[messages.length - 1]?.message || '';
    const hasDocumentBlocks = /~~~document\s*([\s\S]*?)(?:~~|$)/g.test(
      currentContent,
    );

    if (isBotTyping && hasDocumentBlocks) {
      setHasUserClosedWorknoteSidebar(false); // Reset closure state when new streaming starts
    }
  }, [isBotTyping, botResponse, messages]);

  // Reset closure state when user explicitly opens the sidebar
  useEffect(() => {
    if (activeIcon.includes('worknote')) {
      setHasUserClosedWorknoteSidebar(false); // Reset closure state when user opens sidebar
    }
  }, [activeIcon]);

  // Close WorknoteSidebar when other icons are clicked (worknote icon removed)
  useEffect(() => {
    if (!activeIcon.includes('worknote') && activeIcon.length > 0) {
      // User clicked another icon, so close the WorknoteSidebar
      setHasUserClosedWorknoteSidebar(true);
    }
  }, [activeIcon]);

  // Track user scroll
  useEffect(() => {
    const chatContainer = chatRef.current;
    if (!chatContainer) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;

      setHasUserScrolled(true);

      // check if user is at the bottom (within 50px tolerance)
      // const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;
      // setIsUserAtBottom(isNearBottom);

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

  // Set selected model based on chat room data
  useEffect(() => {
    if (chatRoomData && chatRoomData.data.length > 0) {
      if (
        chatRoomData.data[0].model_id.length > 0 &&
        chatRoomData.data[0].model_id[0].model
      ) {
        setSelectedModel(chatRoomData.data[0].model_id[0].model);
      }

      if (chatRoomData.data[0].chatroom_used_model) {
        setSelectedModelObject(chatRoomData.data[0].chatroom_used_model);
        setSelectedModel(chatRoomData.data[0].chatroom_used_model.model);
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

      if (chatRoomData.data[0].files && chatRoomData.data[0].files.length > 0) {
        const latestFile =
          chatRoomData?.data?.[0]?.files?.length &&
          chatRoomData?.data?.[0]?.files?.length > 0 &&
          chatRoomData?.data?.[0]?.files?.filter(
            (file) => file.file_type !== 'note',
          )?.[0]?._id;

        setCurrentFileId(latestFile);
      }
    }
  }, [chatRoomData]);

  useEffect(() => {
    if (
      aiSearch &&
      aiSearch === 'true' &&
      rid &&
      query &&
      uploadToApp.UploadedFiles.length === 0
    ) {
      handleQuery({
        file_id: '',
        chat_room_id: rid!,
        isGenerateImage:
          selectedMode === 'image' ? true : generateImage || false,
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
          endpoint: BEBOT.LLM.CHAT_WITH_AGENT,
        });

        setAgentQuery({ query: '' });
      }
    }
  }, [agentQuery.query, rid, getChatHistoryData?.length, isChatHistoryLoading]);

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

  useEffect(() => {
    if (
      chatRoomData &&
      chatRoomData?.data?.[0]?.files &&
      chatRoomData?.data?.[0]?.files?.length > 0
    ) {
      setHasFiles(true);
    }
  }, [chatRoomData]);

  /**
   * Evaluates the chat history for multiple file attachments and updates the application state accordingly.
   * When multiple files are found, it checks their upload status and initiates a query with the relevant file details.
   * Additionally, it updates the context reference with a list of the files used.
   */
  useEffect(() => {
    if (
      getChatHistoryData &&
      getChatHistoryData.length === 1 &&
      getChatHistoryData[0].files &&
      getChatHistoryData[0].files.length > 1 &&
      chatRoomData &&
      chatRoomData?.data[0]?.files &&
      chatRoomData?.data[0]?.files?.length > 0
    ) {
      setShowActivitySidebar(false);
      setShowFilesSidebar(true);

      const isUploadDone = chatRoomData?.data[0]?.files.every(
        (file) => file.status === 'Done' && file.progress_bar === 100,
      );

      if (!isUploadDone) {
        setRefetch(true);
        return;
      }

      if (!refetch) {
        return;
      }

      setRefetch(false);

      const fileIdsString = `[${getChatHistoryData[0].file_id?.join(', ')}]`;
      const basePayload = {
        platform: getChatHistoryData[0].platform,
        file_id: fileIdsString,
        chat_room_id: getChatHistoryData[0].chat_room_id,
        isGenerateImage:
          selectedMode === 'image' ? true : (generateImage as boolean),
        is_suggest_reply: isSuggestReply,
      };

      handleQuery(
        query && fileParams
          ? {
              ...basePayload,
              message: query,
              endpoint: BEBOT.LLM.CHAT_WITH_FILE,
            }
          : {
              ...basePayload,
              mode: 'short_summarize',
              file_type: getChatHistoryData[0].files[0].file_type,
              endpoint: BEBOT.LLM.CHAT_WITH_FILE_MICROSUMMARIZE,
            },
      );
    }

    // @ts-ignore
    if (chatRoomData && chatRoomData?.data[0]?.files?.length > 0) {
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
  }, [chatRoomData, getChatHistoryData, refetch]);

  useEffect(() => {
    if (messages.length === 1 && multipleFileId.length > 1) {
      setShowActivitySidebar(false);
      setShowFilesSidebar(true);
    }

    setCurrentFileId(undefined);
  }, []);

  // Get chatroom models
  useEffect(() => {
    if (chatModels.length === 0) {
      getChatroomModels();
    }
  }, [chatModels]);

  if (
    (chatRoomData === undefined && isInChat && !chatroomIsLoading) ||
    isErrorChatHistory ||
    errorChatRoom
  ) {
    return <ErrorPage />;
  }

  return (
    <div
      className={cn(
        'h-full w-full overflow-hidden rounded-lg bg-nav-main',
        isInDocumentChatView && 'rounded-none',
      )}
    >
      <div className="relative flex h-full w-full flex-col items-start border-0 md:flex-row">
        <ResizablePanelGroup
          id="resizable-panel-chat-main"
          direction="horizontal"
          className="h-full w-full gap-1 overflow-x-hidden"
        >
          <ResizablePanel
            id="chat-panel-main"
            minSize={50}
            className={cn(
              'relative h-full overflow-x-hidden rounded-lg',
              isInDocumentChatView && 'rounded-none',
            )}
            order={1}
          >
            <div className="h-full w-full flex-1 rounded-lg">
              {hasUserScrolled && showScrollToTop && (
                <ScrollToElement
                  scrollType="top"
                  scrollToElement={() => {
                    if (chatRef && chatRef.current) {
                      chatRef.current.scrollTop = 0;
                    }
                  }}
                />
              )}

              <div className="flex h-full flex-col items-center justify-start bg-nav-main">
                <div className="flex h-full w-full flex-col">
                  <div
                    ref={chatRef}
                    className="scrollbar flex h-full w-full flex-col bg-background-main"
                  >
                    {!chatroomIsLoading ? (
                      <ChatMinimap
                        chatHistory={getChatHistoryData}
                        messagesCount={messagePairs.length}
                        currentlyVisibleIndex={currentlyVisibleMessageIndex}
                        setCurrentlyVisibleMessageIndex={
                          setCurrentlyVisibleMessageIndex
                        }
                        messagePairObserver={messagePairObserver}
                        messageRefs={messageRefs}
                        isFetchingChatHistory={isFetchingChatHistory}
                        chatContainerRef={chatRef}
                        chatRoomId={currentRoomId || ''}
                      />
                    ) : null}

                    <div
                      className={cn(
                        'mx-auto flex w-full flex-1 flex-col justify-end pt-0 md:pr-0',
                        isInDocumentView && 'w-full max-w-none',
                        messages.length === 1 && 'h-full',
                      )}
                    >
                      {hasNextPage && !isChatHistoryLoading ? (
                        <div className="" ref={topRef} />
                      ) : null}

                      {/* {isFetchingChatHistory && (
                        <div className="flex justify-center py-4">
                          <AnimatedLoader
                            className="text-text-paragraph"
                            height={20}
                            width={20}
                          />
                        </div>
                      )} */}

                      {getChatHistoryData.length !== 0 && chatroomIsLoading ? (
                        <div className="flex h-[20rem] flex-1 items-center justify-center">
                          <AnimatedLoader
                            className="!me-0 aspect-square text-text-paragraph"
                            height={25}
                            width={25}
                          />
                        </div>
                      ) : (
                        <div
                          className={cn(
                            'w-full bg-background-main',
                            messages.length === 1 &&
                              uploadToApp.UploadedFiles.length === 0 &&
                              'h-full',
                          )}
                        >
                          <div
                            className={cn(
                              'w-full bg-background-main',
                              messages.length === 1 &&
                                uploadToApp.UploadedFiles.length === 0 &&
                                'h-full',
                            )}
                          >
                            {messages.filter((item) => item.id !== '0').length >
                            0 ? (
                              renderMessages().jsx
                            ) : !isChatHistoryLoading &&
                              getChatHistoryData.length === 0 &&
                              uploadToApp.UploadedFiles.length === 0 &&
                              !isUploadingFile &&
                              chatRoomData ? (
                              <>
                                {setShowActivitySidebar(false)}
                                <div className="mx-auto flex max-w-[600px] flex-col gap-4 pt-10 max-[1100px]:px-4">
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 !border-0">
                                      <AvatarImage src={SalinaLogo} />
                                      <AvatarFallback className="flex w-full items-center justify-center border bg-white">
                                        {getInitials('Salina')}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-[0.968rem] font-medium leading-7 text-text-paragraph">
                                      Salina
                                    </span>
                                  </div>
                                  {/* Message Text */}
                                  <span className="pt-0 text-[0.968rem] text-text-paragraph">
                                    {errorMsg ||
                                      'Your previous chat was interrupted. Please enter your message below to continue.'}
                                  </span>
                                </div>
                              </>
                            ) : null}
                          </div>

                          {uploadToApp.UploadedFiles &&
                            !chatroomIsLoading &&
                            uploadToApp.UploadedFiles.length !== 0 &&
                            ((isInDocumentView &&
                              uploadToApp.uploadedTo === 'transcript-chat') ||
                              uploadToApp.uploadedTo === 'chat') && (
                              <div className="relative flex w-full snap-y snap-mandatory items-end bg-background-main pb-[10rem]">
                                <div className="w-full flex-grow rounded-t-lg bg-background-main">
                                  <div className="mx-auto max-w-[600px] flex-col pt-10 max-[1100px]:px-4">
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
                                          currentChatRoomId={rid!}
                                        />
                                      );
                                    })}
                                  </div>
                                </div>

                                {activeIcon.includes('activity-tracker') && (
                                  <div className="min-h-[calc(100vh-61px)] w-fit flex-shrink-0 bg-home-card">
                                    <ActivitySidebar
                                      timelineData={timelineData}
                                      sources={undefined}
                                      activities={undefined}
                                      isPrevious={false}
                                      isLastMessage={false}
                                    />
                                  </div>
                                )}
                              </div>
                            )}

                          <div
                            className={cn(
                              'flex w-full items-stretch',
                              activeIcon.includes('activity-tracker') &&
                                'fixed w-[calc(100%-394px)]',
                            )}
                          >
                            <div className="w-full flex-grow">
                              <div className="w-full">
                                <div className="mx-auto max-w-[600px] flex-col max-[1100px]:px-4">
                                  {share.isShareMode ? (
                                    <ShareButton isDeleting={isLoading} />
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div ref={bottomRef} />
                    </div>

                    <div
                      className={cn(
                        'absolute bottom-0 z-[5] px-4 pb-0',
                        // leave room for sidebars
                        'left-[var(--sidebar-left-width,0px)] right-[var(--sidebar-right-width,0px)]',
                      )}
                    >
                      <div className="mx-auto w-full max-w-[706px] rounded-2xl bg-background-main p-1">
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
                          extractWorknoteIds={extractWorknoteIds}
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
                            chatroomIsLoading ||
                            isBotTyping ||
                            isRequestPending ||
                            uploadToApp.UploadedFiles.length !== 0
                          }
                          chatroomData={chatRoomData}
                        />
                      </div>
                    </div>
                  </div>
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

          {activeIcon.includes('sources') && !isInDocumentView && (
            <SourcesSidebar />
          )}

          {/* {isInChat && <AgentSidebar width="392px" />} */}

          {/* ✅ NEW: WorknoteSidebar with ResizablePanel - opens when document blocks detected */}
          {(() => {
            // Check if current content has document blocks (only check final message, not during typing)
            const currentContent = messages[messages.length - 1]?.message || '';
            const hasDocumentBlocks = /~~~document\s*([\s\S]*?)(?:~~|$)/g.test(
              currentContent,
            );

            // Show sidebar if:
            // 1. We're in the chat page, AND
            // 2. Either:
            //    a) There are document blocks AND bot finished typing AND user hasn't closed it, OR
            //    b) User explicitly opened it (worknote icon is active)
            // 3. BUT NOT if another sidebar icon is active (notes, files, pdf, pip, viewworknote)
            const otherSidebarActive =
              activeIcon.includes('notes') ||
              activeIcon.includes('files') ||
              activeIcon.includes('pdf') ||
              activeIcon.includes('pip') ||
              activeIcon.includes('viewworknote'); // ✅ Add viewworknote to exclude list

            return (
              isInChat &&
              !otherSidebarActive &&
              ((hasDocumentBlocks &&
                !isBotTyping &&
                !hasUserClosedWorknoteSidebar) ||
                activeIcon.includes('worknote'))
            );
          })() && (
            <>
              <ResizableHandle id="resizable-handle-worknote" withHandle />
              <ResizablePanel
                defaultSize={60}
                minSize={30}
                maxSize={60}
                order={3}
              >
                <WorkNoteSidebar
                  message={messages[messages.length - 1]?.message || ''}
                  botResponse={botResponse}
                  isBotTyping={isBotTyping}
                  chatId={currentRoomId} // Pass chat_id instead of relying on worknote_id
                  onClose={() => setHasUserClosedWorknoteSidebar(true)} // Handle user closing sidebar
                />
              </ResizablePanel>
            </>
          )}

          {/* Document Sidebar for viewing extracted documents from chat history */}
          {showDocumentSidebar && !activeIcon.includes('worknote') && (
            <>
              <ResizableHandle id="resizable-handle-document" withHandle />
              <ResizablePanel
                defaultSize={50}
                minSize={30}
                maxSize={50}
                order={4}
              >
                <ShareChatWorknoteSidebar
                  chatHistory={getChatHistoryData}
                  isOpen={showDocumentSidebar}
                  onClose={() => setShowDocumentSidebar(false)}
                  selectedDocumentId={selectedDocumentId}
                  onDocumentSelect={setSelectedDocumentId}
                />
              </ResizablePanel>
            </>
          )}

          {/* ViewWorknoteListSidebar is rendered in ChatParent.tsx for document views */}
          {activeIcon.includes('viewworknote') && !isInDocumentView && (
            <motion.div
              className={cn(
                'relative right-auto h-full w-[500px]',
                (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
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
                <ViewWorknoteListSidebar chatHistory={getChatHistoryData} />
              </div>
            </motion.div>
          )}

          {activeIcon.includes('notes') && !isInDocumentView && (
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
                      'relative right-auto h-full w-full',
                      (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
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
                    'relative right-auto h-full w-[392px]',
                    (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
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

        {!activeIcon.some((icon) => SIDEBAR_ICONS.includes(icon)) &&
          !isInDocumentView && (
            <div className="ml-1 h-full flex-shrink-0 rounded-lg bg-background-main p-2 pt-3">
              <ChatIconSection
                onCloseDocumentSidebar={() => setShowDocumentSidebar(false)}
              />
            </div>
          )}
      </div>

      <Dialog
        open={showMiniSources}
        onOpenChange={(e) => setShowMiniSources(e)}
      >
        <DialogContent className="border-stroke-card">
          <DialogTitle>
            Sources
            {allMiniSources &&
              allMiniSources.length > 0 &&
              ` (${allMiniSources.length})`}
          </DialogTitle>
          {allMiniSources.length > 0 && (
            <div className="flex w-full flex-wrap gap-1">
              {allMiniSources.map((source) => {
                return (
                  <ActivityTrackerItem
                    key={`source-${source.url}`}
                    source={source}
                  />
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
          <div className="space-y-6 overflow-hidden">
            {allMiniQueries.items.length > 2 && (
              <div className="flex flex-col gap-2">
                <DialogTitle>
                  {allMiniQueries.activity_index
                    ? `Queries (${allMiniQueries.items.length})`
                    : 'Queries'}
                </DialogTitle>
                {allMiniQueries.items.length > 0 && (
                  <div className="gap-2 overflow-hidden">
                    {allMiniQueries.items
                      .flat()
                      .map((queryText, queryIndex) => (
                        <ActivityTrackerItem
                          key={`query-${queryIndex}`}
                          query={{ queryText, index: queryIndex }}
                          isMiniQuery
                          isModalOpen={showMiniQueries}
                        />
                      ))}
                  </div>
                )}
              </div>
            )}

            {allMiniQueries.related_terms && (
              <div>
                <DialogTitle>
                  Related Terms (
                  {Object.values(allMiniQueries.related_terms || {}).reduce(
                    (total, terms) => {
                      return total + terms.length;
                    },
                    0,
                  )}
                  )
                </DialogTitle>
                <div className="mt-2 flex flex-col gap-1 overflow-hidden">
                  {Object.entries(allMiniQueries.related_terms || {}).map(
                    ([key, terms], groupIndex) => {
                      const termsList =
                        typeof terms === 'string'
                          ? terms
                          : Array.isArray(terms)
                            ? terms.join(', ')
                            : Object.values(terms || {}).join(', ');

                      return (
                        <div key={key} className="flex flex-wrap gap-1">
                          <ActivityTrackerItem
                            key={`term-${key}-${groupIndex}`}
                            query={{
                              queryText: termsList,
                              index: groupIndex,
                            }}
                            isMiniQuery
                            isModalOpen={showMiniQueries}
                          />
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Chat;
