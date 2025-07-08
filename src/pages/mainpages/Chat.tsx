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
import MessageBar from '@/components/customs/Chat/MessageBar';
import MessagePair from '@/components/customs/Chat/MessagePair';
import ShareButton from '@/components/customs/Chat/ShareButton';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import ScrollToBottom from '@/components/customs/ScrollToBottom/ScrollToBottom';
import ActivitySidebar from '@/components/customs/Sidebar/ActivitySidebar/ActivitySidebar';
import ActivityTrackerItem from '@/components/customs/Sidebar/ActivitySidebar/ActivityTrackerItem';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';
import FileSidebar from '@/components/customs/Sidebar/FilesSidebar/FilesSidebar';
import NotesSidebar from '@/components/customs/Sidebar/NotesSidebar/NotesSidebar';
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
    setShowActivitySidebar,
    setShowFilesSidebar,
    showPdfViewer,
    setShowPdfViewer,
    setSelectedModelObject,
    activeIcon,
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
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'showPdfViewer',
    'setShowPdfViewer',
    'selectedModelObject',
    'setSelectedModelObject',
    'activeIcon',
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
    setIsDoneGeneratingActivity,
    setIsUploadingFile,
    agentQuery,
    setAgentQuery,
    setIsError,
    setFileUploadError,
    setOpenRedirectModal,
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

  const { ref: bottomRef, inView: bottomInView } = useInView({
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

  const activitySidebarSampleData = [
    {
      id: 1,
      title: "Understanding 'asd'",
      // icon: {
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[2px]',
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 2,
      title: 'Glancing through chat history',
    },
    {
      id: 3,
      title: 'Composing reply',
      // icon: {
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[2px]',
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is completes',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
    {
      id: 4,
      title: 'Response is complete',
      // icon: {
      //   type: {},
      //   key: null,
      //   ref: null,
      //   props: {
      //     className: '-ml-[5px]',
      //     color: '#32D291',
      //     height: 26,
      //     width: 26,
      //   },
      //   _owner: null,
      //   _store: {},
      // },
    },
  ];

  const [clientHeight, setClientHeight] = useState(0);
  const [timelineData, setTimelineData] = useState<ActivityItem[]>([
    // ...activitySidebarSampleData,
  ]);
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
  const [showMiniQueries, setShowMiniQueries] = useState<boolean>(false);
  const [allMiniQueries, setAllMiniQueries] = useState<{
    items: string[];
    related_terms?: { [key: string]: string[] };
    activity_index?: number;
  }>({ items: [] });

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

  // Function to get PDF URL
  const getPDFUrl = async (file_id: string) => {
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

          setShowAgentSidebar(false);
        },
        onError: (error) => {
          console.error(error);
        },
      },
    );

    setShowPip(false);
  };

  const getEndpoint = (
    isGenerateImage: boolean,
    file_id: string,
    agent_name: string | undefined,
  ) => {
    if (isGenerateImage || useImageGenerator) {
      return BEBOT.LLM.GENERATE_IMAGE;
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
    setShowFilesSidebar(false);
    setShowAgentSidebar(false);
    setShowPdfViewer(false);
    setShowNotes(false);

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
    const currentEndpoint =
      endpoint || getEndpoint(isGenerateImage, file_id, agent_name);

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
        } = JSON.parse(xhr.responseText);

        if (parse.server_response === 'Chatroom ID does not exist.') {
          chatRoomRefetch();
        }

        setErrorMsg(parse.server_response);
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
        queryClient.invalidateQueries(['chat_history']);
        setIsDoneGeneratingActivity(true);
        setChatStoreBotTyping(false);
        await chatHistoryRefresh();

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

    return messagePairs.map((pair, index) => (
      <MessagePair
        key={`message-pair-${pair.user[0].id}-${index}`}
        userMessages={pair.user}
        assistantMessages={pair.assistant}
        index={index}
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
        botResponse={botResponse}
        initialFootnotes={initialFootnotes}
        chatRef={chatRef}
        chatRoomData={chatRoomData}
        messagePair={messagePairs}
        messages={messages}
        query={query || ''}
        fileParams={!!fileParams}
        isRequestPending={isRequestPending}
        isChatHistoryLoading={isChatHistoryLoading}
        isFetchingChatHistory={isFetchingChatHistory}
      />
    ));
  };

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
                <div className="flex-wrap gap-1 flex max-w-[218px]">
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
                      className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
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
                  <div className="flex-wrap gap-1 flex">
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
                    className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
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
            }>;

            newEntry = {
              id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
              title: activityText,
              icon: getActivityIcon(activityText, prev),
              description: files ? (
                <div className="flex-wrap gap-1 flex max-w-[218px]">
                  {files.map((file) => (
                    <ActivityTrackerItem
                      key={`data-${file.file_id}`}
                      file={{
                        file_name: file.file_name,
                        file_type: file.file_type,
                        file_id: file.file_id,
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
                    <div className="flex-wrap gap-1 flex max-w-[218px]">
                      {descriptionElements.slice(0, 1)}
                      {descriptionElements.length > 1 && (
                        <Button
                          variant="link"
                          size="sm"
                          className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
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

  // Fetches video data and updates the application state when audioVideoLinks are available.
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

  // Fetch next page when top is in view
  useEffect(() => {
    if (topInview && hasNextPage && !isFetchingChatHistory) {
      fetchNextPage();
    }
  }, [topInview, hasNextPage, isFetchingChatHistory, fetchNextPage]);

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
    if (aiSearch && aiSearch === 'true' && rid && query) {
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
                className="bg-nav-main h-[calc(100vh-60px)] flex flex-col-reverse items-center justify-start relative rounded-lg"
              >
                <div className="flex flex-col-reverse w-full h-full">
                  <div
                    ref={chatRef}
                    className="flex flex-col-reverse w-full h-full mx-auto overflow-x-hidden scrollbar"
                  >
                    <div
                      className={cn(
                        'w-full flex flex-1 md:pr-0 pt-0 mx-auto bg-nav-main',
                        isInDocumentView && 'w-full max-w-none',
                      )}
                    >
                      {hasNextPage && !isChatHistoryLoading ? (
                        <div className="" ref={topRef} />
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
                        <div className="w-full bg-nav-main">
                          <div>
                            {messages.filter((item) => item.id !== '0').length >
                            0 ? (
                              renderMessages()
                            ) : !isChatHistoryLoading &&
                              getChatHistoryData.length === 0 &&
                              uploadToApp.UploadedFiles.length === 0 &&
                              !isUploadingFile &&
                              chatRoomData ? (
                              /* @ts-ignore */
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
                                          currentChatRoomId={rid!}
                                        />
                                      );
                                    })}
                                  </div>
                                </div>

                                {activeIcon.includes('activity-tracker') && (
                                  <div className="flex-shrink-0 bg-home-card min-h-[calc(100vh-61px)] w-fit">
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
                              'flex items-stretch w-full',
                              activeIcon.includes('activity-tracker') &&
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
                                      fileStatus={progressData?.data.status}
                                      fileProgress={progressData?.data.progress}
                                      progressLoading={refetch}
                                      chatHistoryLength={
                                        getChatHistoryData.length > 1
                                      }
                                      isBotTyping={isBotTyping}
                                      showPdfViewer={showPdfViewer}
                                      messages={messages}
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
                                        chatRoomData?.data[0]?.files &&
                                        chatRoomData?.data[0]?.files?.length > 0
                                      }
                                      filesData={chatRoomData}
                                      isRequestPending={isRequestPending}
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
                      'w-full h-[calc(100vh-60px)] right-auto relative',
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
                    'w-[392px] h-[calc(100vh-60px)] right-auto relative',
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
          <DialogTitle>
            Sources
            {allMiniSources &&
              allMiniSources.length > 0 &&
              ` (${allMiniSources.length})`}
          </DialogTitle>
          {allMiniSources.length > 0 && (
            <div className="flex flex-wrap gap-1 w-full">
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
                <div className="flex flex-col gap-1 overflow-hidden mt-2">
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
