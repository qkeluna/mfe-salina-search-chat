import { Chat } from '@/lib/typings/IAgentChatThread';
import { ActivityItem, MessageType } from '@/lib/typings/IBebotChatHistory';
import { appEventsStore } from '@/zustand/stores/AppEvents';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useCallback } from 'react';

interface ResetChatStateParams {
  // Local state setters from Chat component
  setRefetch?: (value: boolean) => void;
  setIsBotTyping?: (value: boolean) => void;
  setBotResponse?: (value: string) => void;
  setIsRequestPending?: (value: boolean) => void;
  setErrorMsg?: (value: string | undefined) => void;
  setTimelineData?: (value: ActivityItem[]) => void;
  setInitialFootnotes?: (value: any[]) => void;
  setIsDeleting?: (value: boolean) => void;
  setShowMiniSources?: (value: boolean) => void;
  setAllMiniSources?: (
    value: Array<{ url: string; website_name: string }>,
  ) => void;
  setShowMiniQueries?: (value: boolean) => void;
  setAllMiniQueries?: (value: {
    items: string[];
    related_terms?: { [key: string]: string[] };
    activity_index?: number;
  }) => void;
  setMessages?: (value: MessageType[]) => void;

  // Optional flags to control which stores to reset
  resetStores?: {
    upload?: boolean;
    transcribe?: boolean;
    video?: boolean;
    file?: boolean;
    chatroom?: boolean;
    main?: boolean;
    chat?: boolean;
    videoPlayer?: boolean;
    appEvents?: boolean;
    folder?: boolean;
    chatBotResponse?: boolean;
    agent?: boolean;
    notes?: boolean;
    chatDashboard?: boolean;
  };
}

export const useResetChatState = () => {
  // Store hooks
  const { resetState: resetUploadState, clearUploadToApp } = useUploadStore();
  const { setVideoLink, setShowNotes, setIsNotesClicked } = transcribeStore([
    'setVideoLink',
    'setShowNotes',
    'setIsNotesClicked',
  ]);
  const { setTranscodedData } = useVideoStore(['setTranscodedData']);
  const { resetValues: resetFileValues, resetSingleFile } = useFileStore();
  const {
    reset: resetChatroom,
    resetTimers,
    clearQuery,
    clearReferenceClick,
    clearQueryParams,
    setSelectedAgent,
    setCurrentRoomId,
  } = useChatroomStore();
  const { resetMainStore } = useMainStore(['resetMainStore']);
  const {
    setChat,
    setIsDoneFetching,
    setIsVideoAttaching,
    setIsBotTyping: setChatStoreBotTyping,
    setIsLoading,
    setIsUploadingFile,
    setIsDoneGeneratingActivity,
    setAgentQuery,
    setIsError,
    setFileUploadError,
    setOpenRedirectModal,
    setActivityHeader,
    setActivityProgress,
  } = useChatStore([
    'setChat',
    'setIsDoneFetching',
    'setIsVideoAttaching',
    'setIsBotTyping',
    'setIsLoading',
    'setIsUploadingFile',
    'setIsDoneGeneratingActivity',
    'setAgentQuery',
    'setIsError',
    'setFileUploadError',
    'setOpenRedirectModal',
    'setActivityHeader',
    'setActivityProgress',
  ]);
  const { setShowPip, setResetPlayerState } = videoPlayerStore([
    'setShowPip',
    'setResetPlayerState',
  ]);
  const { reset: resetAppEvents } = appEventsStore();
  const { resetFolder } = useFolderStore();
  const { reset: resetChatBotResponse } = useChatBotResponseStore();

  const resetChatState = useCallback(
    (params: ResetChatStateParams = {}) => {
      const {
        setRefetch,
        setIsBotTyping,
        setBotResponse,
        setIsRequestPending,
        setErrorMsg,
        setTimelineData,
        setInitialFootnotes,
        setIsDeleting,
        setShowMiniSources,
        setAllMiniSources,
        setShowMiniQueries,
        setAllMiniQueries,
        setMessages,
        resetStores = {},
      } = params;

      const {
        upload = true,
        transcribe = true,
        video = true,
        file = true,
        chatroom = true,
        main = true,
        chat = true,
        videoPlayer = true,
        appEvents = true,
        folder = true,
        chatBotResponse = true,
      } = resetStores;

      // Reset Zustand stores
      if (upload) {
        resetUploadState();
        clearUploadToApp();
      }

      if (transcribe) {
        setVideoLink('');
        setShowNotes(false);
        setIsNotesClicked(false);
      }

      if (video) {
        setTranscodedData({});
      }

      if (file) {
        resetFileValues();
        resetSingleFile();
      }

      if (chatroom) {
        resetChatroom();
        resetTimers();
        clearQuery();
        clearReferenceClick();
        clearQueryParams();
        setSelectedAgent(undefined);
        setCurrentRoomId(undefined);
      }

      if (main) {
        resetMainStore();
      }

      if (chat) {
        setChat({} as Chat);
        setIsDoneFetching(true);
        setIsVideoAttaching(false);
        setChatStoreBotTyping(false);
        setIsLoading(false);
        setIsUploadingFile(false);
        setIsDoneGeneratingActivity(false);
        setAgentQuery({
          query: '',
          chat_room_id: '',
          isGenerateImage: false,
          aiSearch: false,
        });
        setIsError(false);
        setFileUploadError('');
        setOpenRedirectModal(false);
        setActivityHeader('');
        setActivityProgress(0);
      }

      if (videoPlayer) {
        setResetPlayerState();
        setShowPip(false);
      }

      if (appEvents) {
        resetAppEvents();
      }

      if (folder) {
        resetFolder();
      }

      if (chatBotResponse) {
        resetChatBotResponse();
      }

      // Reset local states
      if (setRefetch) setRefetch(false);
      if (setIsBotTyping) setIsBotTyping(false);
      if (setBotResponse) setBotResponse('');
      if (setIsRequestPending) setIsRequestPending(false);
      if (setErrorMsg) setErrorMsg(undefined);
      if (setTimelineData) setTimelineData([]);
      if (setInitialFootnotes) setInitialFootnotes([]);
      if (setIsDeleting) setIsDeleting(false);
      if (setShowMiniSources) setShowMiniSources(false);
      if (setAllMiniSources) setAllMiniSources([]);
      if (setShowMiniQueries) setShowMiniQueries(false);
      if (setAllMiniQueries) setAllMiniQueries({ items: [] });
      if (setMessages) setMessages([]);

      // Clear session storage items related to chat
      try {
        sessionStorage.removeItem('query');
        sessionStorage.removeItem('currentRoomId');
        sessionStorage.removeItem('currentFileId');
        sessionStorage.removeItem('projectId');
      } catch (error) {
        console.warn('Failed to clear session storage:', error);
      }
    },
    [
      resetUploadState,
      clearUploadToApp,
      setVideoLink,
      setShowNotes,
      setIsNotesClicked,
      setTranscodedData,
      resetFileValues,
      resetSingleFile,
      resetChatroom,
      resetTimers,
      clearQuery,
      clearReferenceClick,
      clearQueryParams,
      setSelectedAgent,
      setCurrentRoomId,
      resetMainStore,
      setChat,
      setIsDoneFetching,
      setIsVideoAttaching,
      setChatStoreBotTyping,
      setIsLoading,
      setIsUploadingFile,
      setIsDoneGeneratingActivity,
      setAgentQuery,
      setIsError,
      setFileUploadError,
      setOpenRedirectModal,
      setActivityHeader,
      setActivityProgress,
      setResetPlayerState,
      setShowPip,
      resetAppEvents,
      resetFolder,
      resetChatBotResponse,
    ],
  );

  return {
    resetChatState,
  };
};
