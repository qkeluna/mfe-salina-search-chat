/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import useAudioRecorder from '@/hooks/useAudioRecorder';
import useMediaQuery from '@/hooks/useMediaQuery';
import useMoveTime from '@/hooks/useMoveTime';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { hasLink, isDLPLinkOnHold } from '@/lib/helpers/hasLink';
import { formatBytes } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { homeLang } from '@/lib/lang/homeLang';
import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import { Share1Icon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { CheckCircle2Icon } from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import MicButton from '../Mic/MicButton';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SearchContent from '../Searchbar/SearchContent';
import UploadCardModal from '../Transcoder/UploadCardModal';
import BodyText from '../Typography/BodyText';
import UploadVideo from '../UploadVideo/UploadVideo';
import { Flex } from '../Wrappers';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import FileAttachmentsCard from './FileAttachmentsCard';
import ModelSelection from './ModelSelection';
import UploadFile from './UploadFile';

interface Props {
  handleQuery: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  id: string;
  refetch: () => void;
  refetchChatroom: () => void;
  fileStatus?: string;
  fileProgress?: number;
  progressLoading: boolean;
  chatHistoryLength?: boolean;
  isBotTyping?: boolean;
  showPdfViewer?: boolean;
  messages?: MessageType[];
  disableMessageBar?: boolean;
  setClientHeight?: (height: number) => void;
  hasFiles?: boolean;
  filesData?: any;
  isTranscriptChat?: boolean;
  isRequestPending?: boolean;
  isProjectWorkspace?: boolean;
  chatroomData?: any;
}

const MessageBar = ({
  // location,
  handleQuery,
  setMessages,
  id,
  refetch,
  fileStatus,
  fileProgress,
  progressLoading,
  chatHistoryLength,
  isBotTyping,
  showPdfViewer,
  messages,
  setClientHeight,
  disableMessageBar,
  hasFiles,
  filesData,
  isTranscriptChat,
  refetchChatroom,
  isRequestPending,
  isProjectWorkspace,
  chatroomData,
}: Props) => {
  const navigate = useNavigate();

  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const hiddenVideoInput = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { pathname } = useLocation();
  const makewithairoute = pathname.includes(
    MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA,
  );
  const isInSentenceRoute = pathname.includes('/sentence');
  const isInDocumentChatView = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA);
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { toast } = useToast();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { currentFileId, multipleFileId } = useFileStore();
  const { setStop } = useWebsocketStore();
  const { fileList, setFileList } = useFileStore();
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();
  const {
    currentRoomId,
    setSelectedAgent,
    selectedAgent,
    setCurrentChatId,
    isSuggestReply,
    setIsSuggestReply,
    setQuery,
  } = useChatroomStore();
  const {
    isLoading,
    uploadFileModalOpen,
    setUploadFileModalOpen,
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
    isVideoAttaching,
    setIsVideoAttaching,
    isFileAttaching,
    setIsFileAttaching,
    defaultQuery,
    isDoneGeneratingActivity,
  } = useChatStore([
    'isLoading',
    'uploadFileModalOpen',
    'uploadVideoModalOpen',
    'isVideoAttaching',
    'isFileAttaching',
    'defaultQuery',
    'setUploadFileModalOpen',
    'setUploadVideoModalOpen',
    'setIsVideoAttaching',
    'setIsFileAttaching',
    'isDoneGeneratingActivity',
  ]);

  const { user } = useAuthStore();
  const {
    showAgentSidebar,
    setShowAgentSidebar,
    setShowFilesSidebar,
    setShowPdfViewer,
    useImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
    setGenerateImage,
    setSelectedPlatform,
    showFilesSidebar,
    setShare,
    share,
    setDisableAgentSidebar,
    setShowActivitySidebar,
    setModalConfig,
    closeModal,
    setActiveIcon,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setShowFilesSidebar',
    'setShowPdfViewer',
    'useImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
    'setGenerateImage',
    'setSelectedPlatform',
    'showFilesSidebar',
    'setShare',
    'share',
    'setDisableAgentSidebar',
    'setShowActivitySidebar',
    'setModalConfig',
    'closeModal',
    'setActiveIcon',
    'activeIcon',
  ]);

  const { showNotes, setShowNotes } = transcribeStore([
    'showNotes',
    'setShowNotes',
  ]);

  const {
    getVideoMetadata,
    result,
    isLoadingLinkMetaData,
    isSuccess,
    isValidationSuccess,
    reset,
  } = useUrlValidator();

  const { handleVideoControls } = useMoveTime();

  const { updateChatRoom, createChatRoom } = bebotChatroomService();
  const { shareChat } = chatHistoryService();
  const { clearContext } = useContextClearService();
  const { selectAgent } = chatHistoryService();

  // const { getProjects } = projectHistoryService();
  const { selectedProject, setRefetchSingleProject } = useProjectStore([
    'selectedProject',
    'setRefetchSingleProject',
  ]);

  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);
  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);

  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);
  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

  const { resetChatWithVideo } = useChatWithVideo();

  const [userQuery, setUserQuery] = useState('');
  const [isClearingAgent, setIsClearingAgent] = useState(false);
  const [height, setHeight] = useState(64);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldShowSummary, setShouldShowSummary] = useState(false);
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { theme } = useTheme();

  const isQueryHasLink = hasLink(userQuery);
  const isLinkOnHold = isDLPLinkOnHold(userQuery);

  const isIpadView = useMediaQuery('(max-width: 1150px)');
  const isPortrait = useMediaQuery('(orientation: portrait');
  const isSmallScreen =
    isIpadView && !isPortrait && (showAgentSidebar || showFilesSidebar);

  const { transcription, setTranscription } = useAudioRecorder();

  const handleClearAgent = () => {
    setIsClearingAgent(true);
    selectAgentMutation(
      {
        chat_id: id,
        agent_name: [],
        chat_room_id: currentRoomId as string,
      },
      {
        onSuccess: () => {
          refetch();
          setSelectedAgent(undefined);
          setIsClearingAgent(false);
        },
      },
    );
  };

  const autoResizeTextarea = useCallback(() => {
    if (textareaRef.current) {
      const maxHeight = 200;
      textareaRef.current.style.height = '56px';
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';

      if (setClientHeight) {
        if (textareaRef.current.clientHeight > 60 && userQuery !== '') {
          setHeight(textareaRef.current.clientHeight);
          setClientHeight(newHeight - 60);
        } else {
          setHeight(56);
          setHeight(56);
          setClientHeight(0);
        }
      }
    }
  }, [setClientHeight, userQuery]);

  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        refetch();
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

  const handleAttachVideo = (url: string) => {
    resetChatWithVideo();
    setUserQuery('');
    setIsVideoAttaching(true);
    const videoLink: UploadedFileProps = {
      type: 'link',
      title: url,
      duration: '',
      id: Math.random() * 9999,
      link: url,
    };

    setUploadToApp({
      UploadedFiles: [videoLink],
    });
  };

  const handleUpdateChatroom = async ({
    chat_room_id,
    isSuggestedReplyOn,
  }: {
    chat_room_id: string;
    isSuggestedReplyOn: boolean;
  }) => {
    updateChatroomMutation({
      chat_room_id,
      suggested_reply: isSuggestedReplyOn,
    });
  };

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({
          ...share,
          shareLink: response.data.share_id,
          shareModalOpen: true,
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

  // Extract project_id from chatroom or workspace
  const projectIdToFetch = useMemo(() => {
    if (selectedProject) {
      return selectedProject.id;
    }

    if (chatroomData?.data?.[0]?.project_id) {
      return chatroomData.data[0].project_id;
    }
    return null;
  }, [selectedProject, chatroomData]);

  // Check if store has the project data we need
  // const hasMatchingProject = useMemo(() => {
  //   return selectedProject?.id === projectIdToFetch;
  // }, [selectedProject, projectIdToFetch]);

  // Only fetch project data if store doesn't have the matching project
  // const { data: projectData } = getProjects({
  //   payload: {
  //     project_id: projectIdToFetch || '',
  //   },
  //   enabled: !!projectIdToFetch && !hasMatchingProject && !isInProjectRoute,
  // });

  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });

      if (response.data) {
        if (
          uploadToApp.UploadedFiles &&
          uploadToApp.UploadedFiles.length > 0 &&
          uploadToApp.uploadedTo === 'project'
        ) {
          setUploadToApp({
            ...uploadToApp,
            uploadedTo: 'chat',
            currentChatRoomId: response.data,
          });
        }

        if (projectIdToFetch) {
          setRefetchSingleProject(true);
        }

        navigate(
          `${MAIN_ROUTES.CHAT}?search=true&rid=${response.data}${selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''}`,
          {
            replace: true,
          },
        );
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
  };

  const getFilesData = useMemo(() => {
    if (
      !filesData ||
      !filesData.data?.length ||
      !filesData.data[0]?.files?.length
    )
      return [];

    return filesData.data[0].files.map((file: any) => ({
      file_name: file.file_name,
      _id: file._id,
      transcription_id: file.transcription_id,
      file_type: file.file_type,
      chat_rooms: file.chat_rooms,
      thumbnail_sources: file.thumbnail_sources,
      date_created: file.date_created,
    }));
  }, [filesData]);

  // Get current project when in project workspace OR when chatroom has project_id
  // const currentProject = useMemo(() => {
  //   if (!projectIdToFetch) return null;

  //   // If store has the project data we need, use it
  //   if (hasMatchingProject) {
  //     return selectedProject;
  //   }

  //   // Otherwise, use the fetched project data from the API
  //   return projectData?.pages[0]?.data?.[0] || null;
  // }, [projectIdToFetch, hasMatchingProject, selectedProject, projectData]);

  useEffect(() => {
    setCurrentChatId(id);
  }, [id]);

  useEffect(() => {
    setUserQuery(defaultQuery.query);
  }, [defaultQuery]);

  useEffect(() => {
    const roomId = currentRoomId || chatroomIdFromParams;
    setActiveChatroomId(roomId);
  }, [currentRoomId, chatroomIdFromParams]);

  useEffect(() => {
    if (isSuccess && isValidationSuccess && !result?.is_live) {
      setTimeout(() => {
        setSelectedPlatform('salina');
        handleAttachVideo(isQueryHasLink.url!);
        reset();
      }, 500);
    }
  }, [isSuccess, isValidationSuccess]);

  useEffect(() => {
    if (
      fileProgress === 100 ||
      (fileProgress && fileProgress === 100 && fileStatus === 'Done')
    ) {
      setIsFileAttaching(false);
    }

    // disable agent sidebar for makewithai and translate when reloading the page
    if (
      pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`) ||
      pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.TRANSLATE}`)
    ) {
      setDisableAgentSidebar(
        isBotTyping ||
          isRequestPending ||
          generateImage ||
          progressLoading ||
          !!(
            fileProgress &&
            fileProgress <= 100 &&
            fileStatus === 'Processing'
          ) ||
          uploadToApp.UploadedFiles.length !== 0,
      );
    } else {
      setDisableAgentSidebar(
        (!chatHistoryLength ||
          (!chatHistoryLength && multipleFileId.length > 1) ||
          isLoading ||
          isBotTyping ||
          isRequestPending ||
          generateImage ||
          progressLoading ||
          isFileAttaching ||
          !!(
            fileProgress &&
            fileProgress <= 100 &&
            fileStatus === 'Processing'
          ) ||
          uploadToApp.UploadedFiles.length !== 0 ||
          disableMessageBar) ??
          false,
      );
    }
  }, [
    fileProgress,
    fileStatus,
    isLoading,
    isBotTyping,
    isRequestPending,
    generateImage,
    progressLoading,
    disableMessageBar,
    chatHistoryLength,
    multipleFileId,
    isFileAttaching,
  ]);

  useEffect(() => {
    if (userQuery.trim() === '' || userQuery === '') {
      setHeight(64);
      if (setClientHeight) {
        setClientHeight(0);
      }
    }
  }, [userQuery]);

  useEffect(() => {
    if (transcription) {
      setUserQuery((prevQuery) => `${prevQuery} ${transcription}`);
      setTranscription('');
    }
  }, [transcription]);

  useEffect(() => {
    const containerWidth = containerRef.current?.offsetWidth || 0;
    const totalFilesWidth = getFilesData.length * 250; // Assumes each card is this width

    if (totalFilesWidth > containerWidth) {
      setShouldShowSummary(true);
    } else {
      setShouldShowSummary(false);
    }
  }, [getFilesData]);

  // Set the selected search source based on the selected focus from params
  useEffect(() => {
    if (selectedFocus) {
      const matchSource = CONTENT_ITEMS.find(
        (item) => item.key === selectedFocus,
      );

      if (
        matchSource &&
        (!selectedSearchSource || selectedSearchSource.key !== selectedFocus)
      ) {
        setSelectedSearchSource(matchSource);
      }
    }
  }, [selectedFocus]);

  useEffect(() => {
    if (transcription) {
      setUserQuery((prevQuery) => `${prevQuery} ${transcription}`);
      setTranscription('');
    }
  }, [transcription]);

  // Sets generateImage to true and isSuggestReply to false if 'mode' exists in searchParams
  useEffect(() => {
    if (searchParams.has('mode')) {
      setGenerateImage(true);
      setIsSuggestReply(false);
    }
  }, [searchParams]);

  // Handle auto-resize of the textarea when user types
  useEffect(() => {
    autoResizeTextarea();

    // cleanup timeout on unmount
    return () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [userQuery, autoResizeTextarea]);

  return (
    <div
      className={cn(
        'ml-0 flex items-center justify-center md:ml-8',
        isProjectWorkspace && 'md:ml-0',
      )}
    >
      <div
        className={cn(
          'fixed bottom-10 mr-[48px] w-1/2 max-w-[725px] rounded-lg bg-card-main p-4 pt-1',
          isInDocumentChatView &&
            (showPdfViewer ||
              showAgentSidebar ||
              showFilesSidebar ||
              showNotes) &&
            'w-full max-w-[725px]',
          isInDocumentChatView &&
            showPdfViewer &&
            (showAgentSidebar || showFilesSidebar || showNotes) &&
            'mr-[28px]',
          (makewithairoute || isInSentenceRoute || isInDocumentTranslateAI) &&
            'absolute !bottom-0 left-0 mr-8 !w-full !min-w-0 max-w-full rounded-none bg-card-main md:mr-8',
          isPortrait && 'max-[770px]:mr-0',
          hasFiles && 'bottom-7 bg-transparent',
          isProjectWorkspace &&
            'static bottom-auto left-auto mr-0 w-full max-w-none',
        )}
      >
        {hasFiles && (
          <div
            ref={containerRef}
            className="relative mx-2 flex h-11 items-center gap-2 rounded-t-md bg-message-bar-files px-2"
          >
            {shouldShowSummary ? (
              <div
                className="flex cursor-pointer rounded-md border border-stroke-card bg-background-main px-2 py-1 duration-300 hover:bg-background-main/60"
                onClick={() => {
                  setShowFilesSidebar(true);
                  setShowActivitySidebar(false);
                  setActiveIcon(['files']);
                }}
              >
                <p className="flex items-center gap-2 text-xs font-medium text-text-paragraph">
                  <span>
                    <Icon.File
                      className="text-[#3090FB]"
                      width={20}
                      height={20}
                    />
                  </span>
                  {getFilesData.length} Attachments
                </p>
              </div>
            ) : (
              getFilesData.map((file: any) => (
                <div key={file._id}>
                  <FileAttachmentsCard
                    fileName={file.file_name}
                    fileType={file.file_type}
                    fileId={file._id}
                    transcriptionId={file.transcription_id}
                  />
                </div>
              ))
            )}
          </div>
        )}

        <div
          className={cn(
            'flex w-full flex-col justify-evenly',
            hasFiles && 'bg-card-main px-4 pb-3 pt-1',
          )}
        >
          <div className="relative my-3 flex w-full items-center justify-center gap-1">
            <TooltipWrapper content="Clear Context" side="bottom">
              <Button
                data-testid="context-clear-button-chatroom"
                id="context-clear-button-chatroom"
                className="absolute left-3 top-1/2 w-fit -translate-y-1/2 transform rounded-md border-0 bg-transparent p-0 hover:bg-transparent md:left-2 md:p-2"
                variant="ghost"
                loading={isClearingContext}
                onClick={() => {
                  handleClearContext({
                    file_id: currentFileId || undefined,
                    chat_room_id:
                      (currentRoomId as string) || activeChatroomId!,
                    message: '',
                    user_id: user._id,
                  });
                }}
                disabled={
                  !activeChatroomId ||
                  isBotTyping ||
                  isLoading ||
                  (messages && messages.length < 2) ||
                  !!(
                    fileProgress &&
                    fileProgress <= 100 &&
                    fileStatus === 'Processing'
                  )
                }
              >
                <Icon.BroomIcon
                  height={24}
                  width={20}
                  className={cn(
                    'text-icon-main',
                    !isLoading && 'text-placeholder-main',
                    isClearingContext && 'hidden',
                  )}
                />
              </Button>
            </TooltipWrapper>

            <motion.textarea
              id="query-area-chatroom"
              animate={{ height }}
              maxLength={54000}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              ref={textareaRef}
              value={userQuery}
              tabIndex={0}
              rows={1}
              placeholder={homeLang.placeholders.searchBar}
              className={cn(
                'scrollbar text-md m-0 max-h-[300px] w-full resize-none rounded-md bg-input-custom-textarea p-4 !pl-12 !pr-[6.5rem] text-start text-text-paragraph placeholder-placeholder-main placeholder-opacity-30 focus:ring-0 focus-visible:ring-0 md:text-sm',
                theme === 'light' && 'border border-solid border-stroke-main',
              )}
              style={{
                overflowY: 'auto',
                fontFamily: 'Inter',
                outlineWidth: '0px',
                height,
              }}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoSave="off"
              autoCapitalize="off"
              onChange={(e) => {
                const newValue = e.target.value;
                setUserQuery(newValue);
                autoResizeTextarea();

                if (isValidationSuccess) {
                  reset();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (e.shiftKey) {
                    // If Shift + Enter, insert a newline
                    setUserQuery((prevMessage) => `${prevMessage}\n`);
                  } else {
                    if (
                      (!activeChatroomId && !isInProjectRoute) ||
                      isBotTyping ||
                      isRequestPending ||
                      progressLoading ||
                      (userQuery === '' &&
                        !isBotTyping &&
                        !(
                          isInProjectRoute &&
                          uploadToApp.UploadedFiles.length > 0
                        )) ||
                      disableMessageBar ||
                      isDoneGeneratingActivity ||
                      (!isInProjectRoute &&
                        uploadToApp.UploadedFiles.length !== 0) // only disable if not in project route and there are uploaded files
                    )
                      return;

                    if (
                      (userQuery.trim() !== '' ||
                        (isInProjectRoute &&
                          uploadToApp.UploadedFiles.length > 0)) &&
                      !progressLoading &&
                      !isBotTyping &&
                      !isVideoAttaching
                    ) {
                      if (isLinkOnHold) {
                        return;
                      }
                      if (isQueryHasLink.url) {
                        getVideoMetadata(isQueryHasLink.url || '');
                      } else {
                        setSelectedPlatform('bebot');
                        if (
                          messages &&
                          messages.length === 1 &&
                          messages[0].id === '0'
                        ) {
                          setMessages([
                            {
                              id: '0',
                              message: userQuery,
                              type: 'user',
                              feedback: null,
                              file:
                                fileList.length > 0
                                  ? [
                                      {
                                        file_name: fileList[0].name,
                                        file_size: fileList[0].size,
                                        file_type: fileList[0].type,
                                      },
                                    ]
                                  : undefined,
                            },
                          ]);
                        } else {
                          setMessages((prev) => [
                            ...prev,
                            {
                              id: prev.length.toString(),
                              message: userQuery,
                              type: 'user',
                              feedback: null,
                              file:
                                fileList.length > 0
                                  ? [
                                      {
                                        file_name: fileList[0].name,
                                        file_size: fileList[0].size,
                                        file_type: fileList[0].type,
                                      },
                                    ]
                                  : undefined,
                            },
                          ]);
                        }

                        if (setClientHeight) {
                          setClientHeight(0);
                        }
                        setHeight(64);
                        setUserQuery('');

                        if (isInProjectRoute) {
                          setQuery(userQuery);
                          handleCreateChatroom();
                          return;
                        }

                        handleQuery({
                          file_id:
                            multipleFileId && multipleFileId !== '[]'
                              ? multipleFileId
                              : currentFileId || fileIdFromParams!,
                          chat_room_id:
                            (currentRoomId as string) || activeChatroomId!,
                          isGenerateImage:
                            (useImageGenerator as boolean) ||
                            (generateImage as boolean),
                          message: userQuery,
                          agent_name: selectedAgent,
                          is_suggest_reply: isSuggestReply,
                        });
                      }
                    }
                  }
                }
              }}
              disabled={
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live)
              }
            />

            <MicButton
              id="mic-button-chatroom"
              height={24}
              width={24}
              isDisabled={
                (!activeChatroomId && !isInProjectRoute) ||
                isBotTyping ||
                isRequestPending ||
                progressLoading ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                (!isInProjectRoute && uploadToApp.UploadedFiles.length !== 0) ||
                disableMessageBar ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live)
              }
            />
            <button
              data-testid="send-button-chatroom"
              id="send-button-chatroom"
              className={cn(
                'absolute right-5 top-1/2 -translate-y-1/2 transform rounded-full border-0 bg-icon-main p-1 transition-all duration-300 disabled:opacity-10 md:right-[14px] md:p-2',
              )}
              type="button"
              disabled={
                (!activeChatroomId && !isInProjectRoute) ||
                isBotTyping ||
                isRequestPending ||
                progressLoading ||
                (userQuery === '' &&
                  !isBotTyping &&
                  transcription === '' &&
                  !(
                    isInProjectRoute && uploadToApp.UploadedFiles.length > 0
                  )) ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                (!isInProjectRoute && uploadToApp.UploadedFiles.length !== 0) ||
                disableMessageBar ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live) ||
                isDoneGeneratingActivity ||
                isCreatingChatroom
              }
              onClick={() => {
                if (
                  (userQuery.trim() !== '' ||
                    (isInProjectRoute &&
                      uploadToApp.UploadedFiles.length > 0)) &&
                  !progressLoading &&
                  !isBotTyping
                ) {
                  if (isLinkOnHold) {
                    return;
                  }
                  if (isQueryHasLink.url) {
                    getVideoMetadata(isQueryHasLink.url || '');
                  } else {
                    setSelectedPlatform('bebot');
                    setMessages((prev) => [
                      ...prev,
                      {
                        id: prev.length.toString(),
                        message: userQuery,
                        type: 'user',
                        feedback: null,
                        file:
                          fileList.length > 0
                            ? [
                                {
                                  file_name: fileList[0].name,
                                  file_size: fileList[0].size,
                                  file_type: fileList[0].type,
                                },
                              ]
                            : undefined,
                      },
                    ]);
                    setUserQuery('');

                    if (isInProjectRoute) {
                      setQuery(userQuery);
                      handleCreateChatroom();
                      return;
                    }

                    handleQuery({
                      file_id: (multipleFileId as string) || fileIdFromParams!,
                      chat_room_id:
                        (currentRoomId as string) || activeChatroomId!,
                      isGenerateImage:
                        (useImageGenerator as boolean) ||
                        (generateImage as boolean),
                      message: userQuery,
                      is_suggest_reply: isSuggestReply,
                    });
                  }
                } else if (isBotTyping) {
                  setStop(true);
                }
              }}
            >
              {isBotTyping ? (
                <Icon.Navigation className="text-card-main" />
              ) : (
                <Icon.Navigation className="text-card-main" />
              )}
            </button>

            {isLoadingLinkMetaData && (
              <AnimatedLoader className="absolute right-14 text-text-paragraph" />
            )}
            {isSuccess && isValidationSuccess && !result?.is_live && (
              <CheckCircle2Icon className="absolute right-14 fill-[#32D291] stroke-white" />
            )}
          </div>

          {(isLinkOnHold ||
            (!isSuccess &&
              isValidationSuccess &&
              isQueryHasLink.url !== '' &&
              userQuery !== '' &&
              !isLoadingLinkMetaData &&
              !result?.is_live) ||
            (isSuccess &&
              result?.is_live &&
              userQuery !== '' &&
              isQueryHasLink.url !== '' &&
              isValidationSuccess)) && (
            <BodyText level={5} className="my-2 font-bold text-red-500">
              {modalLang.uploadVideo.err.link.url}
            </BodyText>
          )}
          <div>
            {fileList.length > 0 && !isBotTyping && (
              <Button
                title={fileList[0].name}
                variant="outline"
                className="my-1 flex h-6 items-center gap-1 bg-background-main px-2 py-1 text-xs font-medium"
                icon={
                  <Icon.CloseCircleOutlined
                    className="hover:fill-primary-500"
                    onClick={() => {
                      setFileList([]);
                      if (hiddenFileInput && hiddenFileInput.current) {
                        hiddenFileInput.current.value = '';
                      }

                      if (hiddenVideoInput && hiddenVideoInput.current) {
                        hiddenVideoInput.current.value = '';
                      }
                    }}
                  />
                }
                disabled={
                  !activeChatroomId ||
                  isLoading ||
                  isBotTyping ||
                  progressLoading ||
                  !!(
                    fileProgress &&
                    fileProgress <= 100 &&
                    fileStatus === 'Processing'
                  )
                }
              >
                {ellipseText(fileList[0].name, 25)}
              </Button>
            )}
            <div className="flex h-[2rem] w-full flex-wrap items-center justify-between gap-2 md:flex-nowrap">
              <div className="flex h-full items-center justify-start gap-2">
                <ModelSelection />

                <Popover>
                  <TooltipWrapper side="bottom" content="Select Focus">
                    <PopoverTrigger asChild>
                      <Button
                        data-testid="source-button-chatroom"
                        id="source-button-chatroom"
                        title={
                          selectedSearchSource
                            ? selectedSearchSource.title
                            : 'Salina Assistant'
                        }
                        variant="outline"
                        className="focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2.5 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-text-paragraph"
                        icon={selectedSearchSource && selectedSearchSource.icon}
                        disabled={
                          !activeChatroomId ||
                          isLoading ||
                          isBotTyping ||
                          progressLoading ||
                          !!useImageGenerator ||
                          !!generateImage ||
                          !!(
                            fileProgress &&
                            fileProgress <= 100 &&
                            fileStatus === 'Processing'
                          ) ||
                          (!isInProjectRoute &&
                            uploadToApp.UploadedFiles.length !== 0) ||
                          disableMessageBar
                        }
                        childClass={!isTranscriptChat ? 'gap-1' : 'gap-0'}
                      >
                        {selectedSearchSource && !isTranscriptChat ? (
                          isSmallScreen ? (
                            ''
                          ) : (
                            selectedSearchSource.title
                          )
                        ) : (
                          <div
                            className={cn(
                              'flex items-center justify-start gap-2',
                              isTranscriptChat &&
                                selectedSearchSource &&
                                'hidden',
                            )}
                          >
                            <Icon.SalinaBot className="size-4" />
                            <span
                              className={cn(
                                'hidden',
                                isSmallScreen && 'hidden',
                              )}
                            >
                              Salina Assistant
                            </span>
                          </div>
                        )}
                      </Button>
                    </PopoverTrigger>
                  </TooltipWrapper>
                  <PopoverContent
                    className={cn(
                      'w-auto p-4',
                      (makewithairoute ||
                        isInSentenceRoute ||
                        isInDocumentTranslateAI) &&
                        'mr-5',
                    )}
                    align="start"
                  >
                    <SearchContent />
                  </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <TooltipWrapper side="bottom" content="Select Attachments">
                      <DropdownMenuTrigger className="ml-auto" asChild>
                        <Button
                          data-testid="attachments-button-chatroom"
                          id="attachments-button-chatroom"
                          variant="outline"
                          icon={<FiX className="rotate-45" size={16} />}
                          className="focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2 py-1 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-icon-main"
                          disabled={
                            isLoading ||
                            isBotTyping ||
                            generateImage ||
                            progressLoading ||
                            !!(
                              fileProgress &&
                              fileProgress <= 100 &&
                              fileStatus === 'Processing'
                            ) ||
                            (!isInProjectRoute &&
                              uploadToApp.UploadedFiles.length !== 0) ||
                            disableMessageBar
                          }
                        />
                      </DropdownMenuTrigger>
                    </TooltipWrapper>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        data-testid="my-files-button-chatroom"
                        id="my-files-button-chatroom"
                        onClick={() => {
                          setAddMyFilesModalOpen(true);

                          handleVideoControls({ playVideo: false });
                        }}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="cursor-pointer gap-2"
                      >
                        <Icon.Folder2 className="size-5" />
                        {homeLang.searchBar.myFilesLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        data-testid="add-file-button-chatroom"
                        id="add-file-button-chatroom"
                        onClick={() => setUploadFileModalOpen(true)}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="cursor-pointer gap-2"
                      >
                        <Icon.File
                          width={20}
                          height={20}
                          className="text-text-paragraph"
                        />
                        {homeLang.searchBar.fileLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        data-testid="upload-video-button-chatroom"
                        id="upload-video-button-chatroom"
                        onClick={() => {
                          setModalConfig({
                            modalChildren: (
                              <UploadCardModal
                                callBackFunc={() => {
                                  closeModal();
                                }}
                              />
                            ),

                            modalOpen: true,
                            onClose: () => reset(),
                            modalClass: 'w-full max-w-[570px]',
                          });
                        }}
                        className="cursor-pointer gap-2"
                      >
                        <Icon.Playlist width={20} height={20} color="#050505" />
                        {homeLang.searchBar.videoLabel}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <HoverCard openDelay={1} closeDelay={1}>
                  <HoverCardTrigger asChild>
                    <Button
                      data-testid="add-agents-button-chatroom"
                      id="add-agents-button-chatroom"
                      variant="outline"
                      icon={<Icon.Astronaut className="h-full" />}
                      className={cn(
                        'focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2 py-1 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-icon-main',
                        (makewithairoute ||
                          isInSentenceRoute ||
                          isInDocumentTranslateAI ||
                          isProjectWorkspace) &&
                          'hidden',
                      )}
                      disabled={
                        !activeChatroomId ||
                        !chatHistoryLength ||
                        (!chatHistoryLength && multipleFileId.length > 1) ||
                        isLoading ||
                        isBotTyping ||
                        generateImage ||
                        progressLoading ||
                        !!(
                          fileProgress &&
                          fileProgress <= 100 &&
                          fileStatus === 'Processing'
                        ) ||
                        (!isInProjectRoute &&
                          uploadToApp.UploadedFiles.length !== 0) ||
                        disableMessageBar
                      }
                      onClick={() => {
                        setShowAgentSidebar(!showAgentSidebar);
                        setActiveIcon(['agents']);
                        setShowFilesSidebar(false);
                        setCurrentChatId(id);

                        if (!isInDocumentChatView) {
                          setShowPdfViewer(false);
                        }

                        if (showAgentSidebar && !isInDocumentChatView) {
                          setShowActivitySidebar(true);
                        } else {
                          setShowActivitySidebar(false);
                        }

                        if (
                          isInDocumentChatView &&
                          showPdfViewer &&
                          (showFilesSidebar || showNotes)
                        ) {
                          setShowFilesSidebar(false);
                          setShowNotes(false);
                        }
                      }}
                    />
                  </HoverCardTrigger>
                  <HoverCardContent className="w-fit px-2 py-1" align="center">
                    <p>Select Agent</p>
                  </HoverCardContent>
                </HoverCard>
              </div>

              <div className="flex h-full items-center justify-end gap-2 pl-2">
                {selectedAgent && (
                  <Button
                    id="clear-agents-button-chatroom"
                    variant="outline"
                    className="focus:stroke-main h-8 rounded-md border-stroke-main bg-input-and-foreground-main text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-text-paragraph md:text-sm"
                    size="sm"
                    onClick={() => handleClearAgent()}
                    disabled={
                      isClearingAgent ||
                      !activeChatroomId ||
                      isLoading ||
                      isBotTyping ||
                      progressLoading ||
                      !!(
                        fileProgress &&
                        fileProgress <= 100 &&
                        fileStatus === 'Processing'
                      ) ||
                      (!isInProjectRoute &&
                        uploadToApp.UploadedFiles.length !== 0)
                    }
                  >
                    Clear Agent
                  </Button>
                )}

                <div className="flex h-full items-center gap-2">
                  <DropdownMenu>
                    <HoverCard openDelay={1} closeDelay={1}>
                      <HoverCardTrigger asChild>
                        <DropdownMenuTrigger className="" asChild>
                          <Button
                            data-testid="open-menu-button-chatroom"
                            id="open-menu-button-chatroom"
                            variant="outline"
                            icon={
                              <Icon.ThreeVerticalDots
                                className={cn('w-[1rem] rotate-90')}
                              />
                            }
                            size="sm"
                            className="focus:stroke-main h-full rounded-md border-stroke-main bg-input-and-foreground-main px-2.5 text-text-paragraph hover:bg-hover-icon hover:text-icon-main"
                            disabled={
                              isLoading ||
                              isBotTyping ||
                              progressLoading ||
                              !!(
                                fileProgress &&
                                fileProgress <= 100 &&
                                fileStatus === 'Processing'
                              ) ||
                              (!isInProjectRoute &&
                                uploadToApp.UploadedFiles.length !== 0) ||
                              disableMessageBar
                            }
                          />
                        </DropdownMenuTrigger>
                      </HoverCardTrigger>
                      <HoverCardContent
                        className="w-fit px-2 py-1"
                        align="center"
                      >
                        <p>Select Menu</p>
                      </HoverCardContent>
                    </HoverCard>
                    <DropdownMenuContent
                      align="start"
                      className={cn('', isInDocumentTranslateAI && 'mr-3')}
                    >
                      <DropdownMenuGroup>
                        {/*  Generate image toggle button is disabled for now; not in use */}
                        {/* <DropdownMenuItem
                          data-testid="generate-image-div-chatroom"
                          id="generate-image-div-chatroom"
                          onClick={(e) => e.preventDefault()}
                          className="gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <Switch
                              id="generate-image-toggle-button-chatroom"
                              checked={generateImage || useImageGenerator}
                              onCheckedChange={(checked) => {
                                setGenerateImage(checked);
                                setUseImageGenerator(checked);

                                if (searchParams.has('mode') && !checked) {
                                  searchParams.delete('mode');
                                  setSearchParams(searchParams);
                                } else {
                                  setSearchParams(
                                    (prev) => {
                                      prev.set('mode', 'image');
                                      return prev;
                                    },
                                    { replace: true },
                                  );
                                }
                              }}
                              disabled={
                                isBotTyping ||
                                isLoading ||
                                !activeChatroomId ||
                                progressLoading ||
                                isFileAttaching
                              }
                            />
                            <span className="text-sm font-medium">
                              {homeLang.searchBar.generateToggle}
                            </span>
                          </div>
                        </DropdownMenuItem> */}

                        <DropdownMenuItem
                          data-testid="suggested-replies-div-chatroom"
                          id="suggested-replies-div-chatroom"
                          onClick={(e) => e.preventDefault()}
                          className="gap-2"
                        >
                          <Flex variant="centered" className="gap-2">
                            <Switch
                              id="suggested-replies-toggle-button-chatroom"
                              checked={
                                generateImage || useImageGenerator
                                  ? false
                                  : isSuggestReply
                              }
                              onCheckedChange={(checked) => {
                                setIsSuggestReply(checked);
                                handleUpdateChatroom({
                                  chat_room_id: chatroomIdFromParams!,
                                  isSuggestedReplyOn: checked,
                                });
                              }} // update chatroom also
                              disabled={
                                isLoading ||
                                isBotTyping ||
                                progressLoading ||
                                (!isInProjectRoute &&
                                  uploadToApp.UploadedFiles.length !== 0) ||
                                generateImage ||
                                useImageGenerator
                              }
                            />
                            <span className="truncate text-sm font-medium">
                              Suggested Replies
                            </span>
                          </Flex>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          data-testid="share-conversation-toggle-chatroom"
                          disabled={
                            (!isInProjectRoute &&
                              uploadToApp.UploadedFiles.length !== 0) ||
                            isBotTyping ||
                            isShareLoading
                          }
                          id="share-conversation-toggle-chatroom"
                          onClick={() => {
                            handleShareChat({
                              chat_room_id: chatroomIdFromParams!,
                            });
                          }}
                          className="cursor-pointer gap-2"
                        >
                          <div className="flex items-center gap-2">
                            {isShareLoading ? (
                              <AnimatedLoader
                                className="!me-0 flex-shrink-0 text-text-paragraph"
                                height={15}
                                width={15}
                              />
                            ) : (
                              <Share1Icon />
                            )}
                            <p className="truncate">Share Conversation</p>
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            {isInProjectRoute &&
              uploadToApp.UploadedFiles.length > 0 &&
              uploadToApp.uploadedTo === 'project' &&
              uploadToApp.UploadedFiles.map((file) => (
                <div className="relative mt-3 flex w-fit items-center gap-2 rounded-lg bg-background-main p-2">
                  <Icon.File
                    className="text-[#3090FB]"
                    width={26}
                    height={26}
                  />
                  <div className="flex flex-col text-xxs">
                    <p className="font-semibold">{file.title}</p>
                    <p>
                      {file.type === 'file'
                        ? `${formatBytes(file.file.size)}`
                        : 'Uploading'}
                    </p>
                  </div>

                  <div
                    className="absolute -right-2 -top-2 cursor-pointer rounded-full bg-placeholder-dark p-1 hover:bg-placeholder-dark/80"
                    onClick={() => {
                      setUploadToApp({
                        UploadedFiles: [],
                        currentChatRoomId: '',
                        uploadedTo: '',
                      });
                    }}
                  >
                    <Icon.Close className="size-3 text-white" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* My Files Modal */}
      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl border-stroke-card px-0 pb-0">
          <AddMyFilesModal refetch={refetchChatroom} />
        </DialogContent>
      </Dialog>

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadFile isInProjectRoute={isInProjectRoute} />
        </DialogContent>
      </Dialog>

      {/* Video Attachment Modal */}
      <Dialog
        open={uploadVideoModalOpen}
        onOpenChange={(open) => setUploadVideoModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadVideo canUploadVideos />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default memo(MessageBar);
