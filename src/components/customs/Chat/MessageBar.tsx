/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import {
  Astronaut,
  BroomIcon,
  CloseCircleOutlined,
  File,
  Navigation,
  Playlist,
  SalinaBot,
  ThreeVerticalDots,
} from '@/assets/icons';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import useMediaQuery from '@/hooks/useMediaQuery';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { hasLink, isDLPLinkOnHold } from '@/lib/helpers/hasLink';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import { selectOptions } from '@/lib/static/models';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import { Share1Icon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { CheckCircle2Icon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
// import { shareStore } from '@/zustand/stores/shareStore';
import Folder2 from '@/assets/icons/Folder2';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { AiFillThunderbolt } from 'react-icons/ai';
import { FiX } from 'react-icons/fi';
import MicButton from 'myAgents/MicButton';
import useAudioRecorder from 'myAgents/useAudioRecorder';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SearchContent from '../Searchbar/SearchContent';
import UploadCardModal from '../Transcoder/UploadCardModal';
import BodyText from '../Typography/BodyText';
import UploadVideo from '../UploadVideo/UploadVideo';
import { Flex } from '../Wrappers';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import FileAttachmentsCard from './FileAttachmentsCard';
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
  botResponse?: string;
  disableMessageBar?: boolean;
  setClientHeight?: (height: number) => void;
  hasFiles?: boolean;
  filesData?: any;
  isTranscriptChat?: boolean;
  // location?: string;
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
  botResponse,
  setClientHeight,
  disableMessageBar,
  hasFiles,
  filesData,
  isTranscriptChat,
  refetchChatroom,
}: Props) => {
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const hiddenVideoInput = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('/makewithai');
  const isInSentenceRoute = pathname.includes('/sentence');
  const isInDocumentChatView = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_AI);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { toast } = useToast();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { clearContext } = useContextClearService();
  const { selectAgent } = chatHistoryService();
  const { currentFileId, multipleFileId } = useFileStore();
  const { setStop } = useWebsocketStore();
  // const { handleSelectFile } = useUpload();
  const { fileList, setFileList } = useFileStore();
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();
  const {
    currentRoomId,
    setSelectedAgent,
    selectedAgent,
    setCurrentChatId,
    isSuggestReply,
    setIsSuggestReply,
  } = useChatroomStore();
  const {
    // isBotTyping,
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
  ]);

  const { user } = useAuthStore();
  const {
    showAgentSidebar,
    setShowAgentSidebar,
    setShowFilesSidebar,
    setShowPdfViewer,
    useImageGenerator,
    setUseImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
    setGenerateImage,
    setSelectedPlatform,
    showFilesSidebar,
    selectedModel,
    setShare,
    share,
    setDisableAgentSidebar,
    setShowActivitySidebar,
    setModalConfig,
    closeModal,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setShowFilesSidebar',
    'setShowPdfViewer',
    'useImageGenerator',
    'setUseImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
    'setGenerateImage',
    'setSelectedPlatform',
    'showFilesSidebar',
    'selectedModel',
    'setShare',
    'share',
    'setDisableAgentSidebar',
    'setShowActivitySidebar',
    'setModalConfig',
    'closeModal',
  ]);
  // const { setPreviousButton } = shareStore();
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
  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { mutateAsync: clearContextMutation } = useMutation(clearContext);
  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);
  const { shareChat } = chatHistoryService();
  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);
  const { resetChatWithVideo } = useChatWithVideo();
  const [userQuery, setUserQuery] = useState('');
  const [isClearingAgent, setIsClearingAgent] = useState(false);
  const [height, setHeight] = useState(56);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldShowSummary, setShouldShowSummary] = useState(false);
  const [isQueryPending, setIsQueryPending] = useState(false);

  const { theme } = useTheme();
  const [gradientStyle, setGradientStyle] = useState({
    background:
      theme === 'light'
        ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
        : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
    backgroundSize: 'cover',
  });

  const isQueryHasLink = hasLink(userQuery);
  const isLinkOnHold = isDLPLinkOnHold(userQuery);

  const isIpadView = useMediaQuery('(max-width: 1150px)');
  const isPortrait = useMediaQuery('(orientation: portrait');
  const isSmallScreen =
    isIpadView && !isPortrait && (showAgentSidebar || showFilesSidebar);

  const {
    isAudioRecording,
    isSTTLoading,
    transcription,
    handleRecord,
    handleStopRecord,
    setTranscription,
  } = useAudioRecorder();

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

  // console.log('height', height);

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      // set the initial height of the textarea to 56px

      const maxHeight = 200; // Maximum height in pixels
      textareaRef.current.style.height = '56';
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';
      // console.log(textareaRef.current.clientHeight);

      if (setClientHeight) {
        if (textareaRef.current.clientHeight > 60 && userQuery !== '') {
          // pass new height to clientheight to adjust the bottom padding of the chat container
          setHeight(textareaRef.current.clientHeight);
          setClientHeight(newHeight - 60); // Call the function to update height
        } else {
          setHeight(56);
          setClientHeight(0);
        }
      }
    }
  };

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

  const selectedModelLabel = selectOptions.filter(
    (item) => item.value === selectedModel,
  )[0];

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
    updateChatroomMutation(
      {
        chat_room_id,
        suggested_reply: isSuggestedReplyOn,
      },
      // {
      //   onSuccess: () => {
      //     queryClient.invalidateQueries(['chatrooms']);
      //     if (chatRoomRefetch) {
      //       chatRoomRefetch();
      //     }
      //   },
      // },
    );
  };

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({ ...share, shareLink: response._id, shareModalOpen: true });

        // if (setShareModalOpen && setShareLink) {
        //   setShareModalOpen(true);
        //   setShareLink(response._id);
        // }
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

  /**
   * Handles the query state by setting the query as pending,
   * executing the query with the provided parameters, and
   * resetting the pending state afterward.
   *
   * @param {HandleQueryType} params - The parameters for the query.
   */
  const handleQueryState = async (params: HandleQueryType) => {
    setIsQueryPending(true);

    try {
      await handleQuery(params);
    } finally {
      setIsQueryPending(false);
    }
  };

  useEffect(() => {
    // blurring effect at the bottom while bot is typing
    setGradientStyle({
      background:
        theme === 'light'
          ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
          : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
      backgroundSize: 'cover',
    });
  }, [theme]);

  useEffect(() => {
    setCurrentChatId(id);
  }, [id]);

  // useEffect(() => {
  //   if (stop) {
  //     chatSocket?.send('stop');
  //     setIsBotTyping(false);
  //     setStop(false);
  //     // refetch();

  //     // currentWebsocket?.send('stop');
  //   }
  // }, [stop]);

  useEffect(() => {
    setUserQuery(defaultQuery.query);
  }, [defaultQuery]);

  useEffect(() => {
    if (isSuccess && isValidationSuccess && !result?.is_live) {
      setTimeout(() => {
        setSelectedPlatform('salina');
        handleAttachVideo(isQueryHasLink.url!);
        // if (textareaRef && textareaRef.current) {
        //   textareaRef.current.style.paddingTop = '21px';
        //   textareaRef.current.style.paddingBottom = '0px';
        //   setHeight('60px');
        // }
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
      pathname.includes('document/makewithai') ||
      pathname.includes('document/translate')
    ) {
      setDisableAgentSidebar(
        isBotTyping ||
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
        (!currentRoomId ||
          !chatHistoryLength ||
          (!chatHistoryLength && multipleFileId.length > 1) ||
          isLoading ||
          isBotTyping ||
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
    generateImage,
    progressLoading,
    disableMessageBar,
    chatHistoryLength,
    multipleFileId,
    isFileAttaching,
  ]);

  useEffect(() => {
    if (userQuery.trim() === '' || userQuery === '') {
      setHeight(56);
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

  return (
    <div className="flex items-center justify-center ml-0 md:ml-8">
      {/* {isBotTyping &&
        botResponse !== '' &&
        !generateImage &&
        !useImageGenerator && (
          <div
            className={cn(
              'fixed z-40 bottom-[167px] w-full h-[100px]',
              (makewithairoute ||
                isInSentenceRoute ||
                isInDocumentTranslateAI) &&
                'absolute bottom-32',
              showPdfViewer && 'mr-[45px] bottom-[167px] mx-auto',
              hasFiles && 'bottom-[216px]',
            )}
            style={{
              // background:
              //   'linear-gradient(to bottom, transparent, rgb(255,255,255,0.8))',
              background: 'red',
              backgroundSize: 'cover',
            }}
          />
        )} */}

      <div
        // className={cn(
        //   'fixed left-0 bottom-0 p-4 pt-1 rounded-lg bg-background-500 max-w-none min-w-0 w-[95%] min-[1280px]:w-1/2 mr-0 min-[850px]:max-w-[706px] md:min-w-[596px] min-[850px]:left-auto min-[850px]:bottom-10 min-[850px]:mr-[45px]',
        //   (makewithairoute || isInSentenceRoute) &&
        //     '!w-full max-w-full !min-w-0 absolute md:mr-8 !bottom-0 bg-background-500 mr-8 rounded-none',
        //   showPdfViewer && '!bottom-0 md:!w-[45%]',
        // )}
        className={cn(
          // 'fixed p-4 pt-1 rounded-lg w-1/2 bg-background-600 max-w-[706px] min-w-[596px] left-[13%] bottom-10 mr-[45px]',
          'fixed p-4 pt-1 rounded-lg w-1/2 bg-nav-main max-w-[725px] bottom-10 mr-[48px]',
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
            '!w-full max-w-full !min-w-0 absolute md:mr-8 !bottom-0  mr-8 rounded-none bg-nav-main left-0',
          // (makewithairoute ||
          //   isInSentenceRoute ||
          //   isInDocumentTranslateAI ||
          //   (isInDocumentChatView &&
          //     showPdfViewer &&
          //     (showAgentSidebar || showFilesSidebar || showNotes))) &&
          //   '!w-full max-w-full !min-w-0 absolute md:mr-8 !bottom-0  mr-8 rounded-none bg-background-600 left-0',
          isPortrait && 'max-[770px]:mr-0',
          hasFiles && 'bg-transparent bottom-7',
        )}
      >
        {isBotTyping &&
          botResponse !== '' &&
          !generateImage &&
          !useImageGenerator && (
            <div
              className={cn(
                'absolute z-40 w-full h-[100px] bottom-[136px] right-[2px]',
                (makewithairoute ||
                  isInSentenceRoute ||
                  isInDocumentTranslateAI) &&
                  'absolute bottom-32',
                showPdfViewer && 'mr-[45px] mx-auto',
                hasFiles && 'bottom-[186px]',
              )}
              style={gradientStyle}
            />
          )}

        {hasFiles && (
          <div
            ref={containerRef}
            className="relative flex items-center gap-2 px-2 mx-2 h-11 bg-message-bar-files rounded-t-md"
          >
            {shouldShowSummary ? (
              <div
                className="flex px-2 py-1 duration-300 border rounded-md cursor-pointer bg-background-main border-stroke-card hover:bg-background-main/60"
                onClick={() => {
                  setShowFilesSidebar(true);
                  setShowActivitySidebar(false);
                }}
              >
                <p className="flex items-center gap-2 text-xs font-medium text-text-paragraph">
                  <span>
                    <File className="text-[#3090FB]" width={20} height={20} />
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
            'flex flex-col justify-evenly w-full',
            hasFiles && 'bg-nav-main px-4 pb-3 pt-1',
          )}
        >
          <div className="relative flex items-center justify-center w-full gap-1 my-3">
            <button
              id="context-clear-button-chatroom"
              className="absolute p-0 transform -translate-y-1/2 bg-transparent border-0 rounded-md top-1/2 md:p-2 left-3 md:left-2"
              type="button"
              onClick={() => {
                handleClearContext({
                  file_id: currentFileId || undefined,
                  chat_room_id: currentRoomId as string,
                  message: '',
                  user_id: user._id,
                });
              }}
              disabled={
                !currentRoomId ||
                isBotTyping ||
                isLoading ||
                (messages && messages.length < 2) ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                )
                // isVideoAttaching
              }
            >
              <BroomIcon
                height={24}
                width={20}
                className={cn(
                  'text-icon-main',
                  !isLoading && 'text-placeholder-main',
                )}
              />
            </button>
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
                'bg-input-and-foreground-main text-text-paragraph placeholder-placeholder-main max-h-[300px] p-4 !pr-14 scrollbar !pl-12 rounded-md text-start w-full m-0 resize-none placeholder-opacity-30 focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm',
                theme === 'light' && 'border border-solid border-stroke-card',
              )}
              style={{
                overflowY: 'auto',
                fontFamily: 'Inter',
                // backgroundColor: 'white',
                outlineWidth: '0px',
                height,
              }}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoSave="off"
              autoCapitalize="off"
              onChange={(e) => {
                setUserQuery(e.target.value);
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
                    e.preventDefault();
                    if (
                      !currentRoomId ||
                      isBotTyping ||
                      isQueryPending ||
                      progressLoading ||
                      (userQuery === '' && !isBotTyping) ||
                      uploadToApp.UploadedFiles.length !== 0 ||
                      disableMessageBar
                    )
                      return;

                    if (
                      userQuery.trim() !== '' &&
                      !progressLoading &&
                      !isBotTyping &&
                      !isVideoAttaching
                    ) {
                      if (isLinkOnHold) {
                        return;
                      }
                      if (isQueryHasLink.url) {
                        // if (!isSuccess || result?.is_live) {
                        //   return;
                        // }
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
                        setHeight(56);
                        setUserQuery('');

                        // if (textareaRef && textareaRef.current) {
                        //   textareaRef.current.style.paddingTop = '21px';
                        //   textareaRef.current.style.paddingBottom = '0px';
                        //   textareaRef.current.style.height = '60px';
                        //   textareaRef.current.value = '';
                        //   setUserQuery('');
                        // }
                        // handleQuery(
                        //   (multipleFileId as string) ||
                        //     (currentFileId as string),
                        //   currentRoomId as string,
                        //   (useImageGenerator as boolean) ||
                        //     (generateImage as boolean),
                        //   undefined,
                        //   userQuery,
                        //   selectedAgent,
                        // );
                        handleQueryState({
                          file_id:
                            (multipleFileId as string) || fileIdFromParams!,
                          chat_room_id:
                            (currentRoomId as string) || chatroomIdFromParams!,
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
              loaderClassName="absolute transform top-1/2 -translate-y-1/2 bg-[#F4F4F5] pointer-events-none right-14 md:right-16 border-0 p-1 md:p-2 rounded-full transition duration-300"
              stopClassName="absolute bg-red-500 hover:bg-red-700 right-[3.25rem] md:right-14 border-0 bottom-3 p-1 md:p-2 rounded-full transition duration-200"
              playClassName="absolute transform top-1/2 -translate-y-1/2 bg-icon-main/20 p-1 rounded-full md:p-2 right-14 md:right-16 border-0 transition-all duration-300 hover:bg-icon-main"
              height={24}
              width={24}
              stopOnClick={handleStopRecord}
              playOnClick={handleRecord}
              isRecording={isAudioRecording}
              isLoading={isSTTLoading}
              isDisabled={
                !currentRoomId ||
                isBotTyping ||
                progressLoading ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                uploadToApp.UploadedFiles.length !== 0 ||
                disableMessageBar ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live)
              }
            />
            <button
              id="send-button-chatroom"
              className={cn(
                'absolute transform top-1/2 -translate-y-1/2 bg-icon-main p-1 rounded-full md:p-2 right-3 md:right-2 border-0 transition-all duration-300 disabled:opacity-20',
              )}
              type="button"
              disabled={
                !currentRoomId ||
                isBotTyping ||
                progressLoading ||
                (userQuery === '' && !isBotTyping && transcription === '') ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                uploadToApp.UploadedFiles.length !== 0 ||
                disableMessageBar ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live)
              }
              onClick={() => {
                // if (isBotTyping) {

                // }
                if (
                  userQuery.trim() !== '' &&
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

                    handleQuery({
                      file_id: (multipleFileId as string) || fileIdFromParams!,
                      chat_room_id: currentRoomId as string,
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
                <Navigation className="text-card-main" />
              ) : (
                <Navigation className="text-card-main" />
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
          {/* <HorizontalScrollContainer> */}
          <div>
            {fileList.length > 0 && !isBotTyping && (
              <Button
                title={fileList[0].name}
                variant="outline"
                className="flex items-center h-6 gap-1 px-2 py-1 my-1 text-xs font-medium bg-background-main"
                // onClick={() => handleClick()}
                icon={
                  <CloseCircleOutlined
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
                  !currentRoomId ||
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
            <div className="w-full flex flex-wrap md:flex-nowrap items-center justify-between gap-2 h-[2rem]">
              <div className="flex items-center justify-start h-full gap-2">
                <div
                  className={cn(
                    'items-center px-3 py-1 border border-solid h-full rounded-md text-sm flex gap-2 bg-card-main hover:bg-hover-card border-stroke-main focus:stroke-main text-text-paragraph',
                    // isHideCta && '!hidden',hover:bg-hover-card
                    // videoDetails && !isHideCta
                    //   ? 'min-[685px]:flex'
                    //   : 'min-[455px]:flex',
                  )}
                >
                  <span className="flex items-center justify-center p-1 rounded-full bg-single-folder size-6 group-hover:bg-white">
                    {selectedModelLabel?.icon || (
                      <AiFillThunderbolt className="text-primary-500 size-full" />
                    )}
                  </span>
                  <span className={cn('', isInDocumentTranslateAI && 'hidden')}>
                    {selectedModelLabel?.label || 'GPT 4o'}
                  </span>
                </div>

                <Popover>
                  <TooltipWrapper side="bottom" content="Select Focus">
                    <PopoverTrigger asChild>
                      <Button
                        id="source-button-chatroom"
                        title={
                          selectedSearchSource
                            ? selectedSearchSource.title
                            : 'Salina Assistant'
                        }
                        variant="outline"
                        className="text-xs font-medium h-full px-2.5 flex items-center gap-1 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:text-text-paragraph rounded-md hover:bg-hover-card"
                        // onClick={() => setSearchPopoverOpen(!searchPopoverOpen)}
                        icon={selectedSearchSource && selectedSearchSource.icon}
                        disabled={
                          !currentRoomId ||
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
                          // isVideoAttaching ||
                          uploadToApp.UploadedFiles.length !== 0 ||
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
                            <SalinaBot className="size-4" />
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
                      'p-4 w-auto',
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
                          id="attachments-button-chatroom"
                          variant="outline"
                          icon={<FiX className="rotate-45" size={16} />}
                          className="flex items-center h-full gap-1 px-2 py-1 text-xs font-medium rounded-md bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main hover:text-icon-main"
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
                            uploadToApp.UploadedFiles.length !== 0 ||
                            disableMessageBar
                          }
                        >
                          {/* Media */}
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipWrapper>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="my-files-button-chatroom"
                        onClick={() => setAddMyFilesModalOpen(true)}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="gap-2"
                      >
                        <Folder2 className="size-5" />
                        {homeLang.searchBar.myFilesLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="add-file-button-chatroom"
                        onClick={() => setUploadFileModalOpen(true)}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="gap-2"
                      >
                        <File
                          width={20}
                          height={20}
                          className="text-text-paragraph"
                        />
                        {homeLang.searchBar.fileLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="upload-video-button-chatroom"
                        onClick={() => {
                          setModalConfig({
                            modalChildren: (
                              <UploadCardModal
                                fromChat
                                callBackFunc={() => {
                                  // refetchChatroom();
                                  // refetch();
                                  closeModal();
                                }}
                              />
                            ),

                            modalOpen: true,
                            onClose: () => reset(),
                            modalClass: 'w-full max-w-[570px]',
                          });
                          // const signedToken = sign(
                          //   { access_token: user.token },
                          //   CONFIG.ACCESS_SECRET,
                          // );
                          // if (CONFIG.SALINA_TRANSCODER_URL) {
                          //   window.location.href = `${
                          //     CONFIG.SALINA_TRANSCODER_URL
                          //   }?token=${signedToken}${
                          //     pathname === '/chat'
                          //       ? `&from=chat&rid=${currentRoomId}`
                          //       : ''
                          //   }`;
                          // }
                          // if (
                          //   window.location.origin.includes('ai-dev.salina.app')
                          // ) {
                          //   window.location.href = `https://ai-dev.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
                          // } else if (
                          //   window.location.origin.includes('localhost')
                          // ) {
                          //   window.location.href = `http://localhost:5173/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
                          // } else if (
                          //   window.location.origin.includes('staging')
                          // ) {
                          //   window.location.href = `https://ai-staging.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
                          // } else if (window.location.origin.includes('beta')) {
                          //   window.location.href = `https://ai-beta.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
                          // }
                        }}
                        // disabled
                        className="gap-2"
                      >
                        <Playlist width={20} height={20} color="#050505" />
                        {homeLang.searchBar.videoLabel}
                        {/* </Button> */}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <HoverCard openDelay={1} closeDelay={1}>
                  <HoverCardTrigger asChild>
                    <Button
                      id="add-agents-button-chatroom"
                      variant="outline"
                      icon={<Astronaut className="h-full" />}
                      className={cn(
                        'text-xs font-medium h-full px-2 py-1 flex items-center gap-1 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph rounded-md hover:bg-hover-card hover:text-icon-main',
                        (makewithairoute ||
                          isInSentenceRoute ||
                          isInDocumentTranslateAI) &&
                          'hidden',
                      )}
                      disabled={
                        !currentRoomId ||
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
                        // isVideoAttaching ||
                        uploadToApp.UploadedFiles.length !== 0 ||
                        disableMessageBar
                      }
                      onClick={() => {
                        setShowAgentSidebar(!showAgentSidebar);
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
                    >
                      {/* <Astronaut /> */}
                      {/* Agents */}
                    </Button>
                  </HoverCardTrigger>
                  <HoverCardContent className="px-2 py-1 w-fit" align="center">
                    <p>Select Agent</p>
                  </HoverCardContent>
                </HoverCard>
              </div>

              <div className="flex items-center justify-end h-full gap-2 pl-2 ">
                {selectedAgent && (
                  <Button
                    id="clear-agents-button-chatroom"
                    variant="outline"
                    className="h-8 text-xs font-medium rounded-md md:text-sm bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-card"
                    size="sm"
                    onClick={() => handleClearAgent()}
                    disabled={
                      isClearingAgent ||
                      !currentRoomId ||
                      isLoading ||
                      isBotTyping ||
                      progressLoading ||
                      !!(
                        fileProgress &&
                        fileProgress <= 100 &&
                        fileStatus === 'Processing'
                      ) ||
                      // isVideoAttaching ||
                      uploadToApp.UploadedFiles.length !== 0
                    }
                  >
                    Clear Agent
                  </Button>
                )}

                <div className="flex items-center h-full gap-2">
                  <DropdownMenu>
                    <HoverCard openDelay={1} closeDelay={1}>
                      <HoverCardTrigger asChild>
                        <DropdownMenuTrigger className="" asChild>
                          <Button
                            id="open-menu-button-chatroom"
                            variant="outline"
                            icon={
                              <ThreeVerticalDots
                                className={cn('w-[1rem] rotate-90')}
                              />
                            }
                            size="sm"
                            className="h-full px-2.5 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph rounded-md hover:bg-hover-card hover:text-icon-main"
                            disabled={
                              isLoading ||
                              isBotTyping ||
                              progressLoading ||
                              !!(
                                fileProgress &&
                                fileProgress <= 100 &&
                                fileStatus === 'Processing'
                              ) ||
                              // isVideoAttaching ||
                              uploadToApp.UploadedFiles.length !== 0 ||
                              disableMessageBar
                            }
                          >
                            {/* Media */}
                          </Button>
                        </DropdownMenuTrigger>
                      </HoverCardTrigger>
                      <HoverCardContent
                        className="px-2 py-1 w-fit"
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
                        <DropdownMenuItem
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
                              }}
                              disabled={
                                isBotTyping ||
                                isLoading ||
                                !currentRoomId ||
                                progressLoading ||
                                // isVideoAttaching ||
                                isFileAttaching
                              }
                            />
                            <span className="text-sm font-medium">
                              {homeLang.searchBar.generateToggle}
                            </span>
                          </div>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          id="suggested-replies-div-chatroom"
                          onClick={(e) => e.preventDefault()}
                          className="gap-2"
                        >
                          <Flex
                            variant="centered"
                            className="gap-2"
                            // className={cn(
                            //   'gap-2 w-fit',
                            //   (showPdfViewer ||
                            //     showFilesSidebar ||
                            //     showAgentSidebar) &&
                            //     !isDesktopView &&
                            //     !isPortrait &&
                            //     'w-[95px]',
                            // )}
                          >
                            <Switch
                              id="suggested-replies-toggle-button-chatroom"
                              checked={
                                generateImage || useImageGenerator
                                  ? false
                                  : isSuggestReply
                              }
                              onCheckedChange={(checked) => {
                                setIsSuggestReply(checked);
                                handleUpdateChatroom(
                                  {
                                    chat_room_id: chatroomIdFromParams!,
                                    isSuggestedReplyOn: checked,
                                  },
                                  // (currentRoomId ||
                                  //   payloads.chatRoomId) as string,
                                  // checked,
                                );
                              }} // update chatroom also
                              disabled={
                                isLoading ||
                                isBotTyping ||
                                progressLoading ||
                                // isVideoAttaching ||
                                uploadToApp.UploadedFiles.length !== 0 ||
                                generateImage ||
                                useImageGenerator
                              }
                            />
                            <span className="text-sm font-medium truncate">
                              Suggested Replies
                            </span>
                          </Flex>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          disabled={
                            uploadToApp.UploadedFiles.length !== 0 ||
                            isBotTyping ||
                            isShareLoading
                          }
                          id="share-conversation-toggle-chatroom"
                          onClick={() => {
                            handleShareChat({
                              chat_room_id: chatroomIdFromParams!,
                            });
                          }}
                          className="gap-2 cursor-pointer"
                        >
                          {/* <Flex variant="centered" className="gap-2">
                            <Button
                              variant="outline"
                              className={cn(
                                'py-1 px-2 h-8 text-sm flex items-center gap-2 ml-2',
                                // isHideCta && 'hidden',
                              )}
                              icon={<Share1Icon />}
                              loading={isShareLoading}
                              loaderColor="#27286d"
                              onClick={() => {
                                handleShareChat({
                                  chat_room_id: chatroomIdFromParams!,
                                });

                                setPreviousButton('shareConversation');
                              }}
                              disabled={
                                (messages && messages?.length === 0) ||
                                isVideoAttaching ||
                                uploadToApp.UploadedFiles.length !== 0 ||
                                isLoading ||
                                // isChatStoreLoading ||
                                progressLoading ||
                                isBotTyping ||
                                isShareLoading
                                // isDisabled
                                // !chat.latestChat
                              }
                            >
                              <div
                                className={cn(
                                  'w-fit',
                                  // (showPdfViewer ||
                                  //   showFilesSidebar ||
                                  //   showAgentSidebar) &&
                                  //   !isDesktopView &&
                                  //   !isPortrait &&
                                  //   'w-[80px]',
                                )}
                              >
                              </div>
                              </Button>
                              </Flex> */}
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

                  {/* <Switch
                    checked={generateImage || useImageGenerator}
                    onCheckedChange={(checked) => {
                      setGenerateImage(checked);
                      setUseImageGenerator(checked);
                    }}
                    disabled={
                      isBotTyping ||
                      isLoading ||
                      !currentRoomId ||
                      progressLoading ||
                      isVideoAttaching ||
                      isFileAttaching
                    }
                  /> */}

                  {/* <div
                    className={cn(
                      'w-full',
                      (selectedAgent || isIpadView) && 'w-[70px]',
                      // (makewithairoute || isInSentenceRoute) && 'w-[70px]',
                    )}
                  >
                    <p
                      className={cn(
                        'truncate text-sm',
                        (makewithairoute || isInSentenceRoute) && 'text-sm',
                      )}
                    >
                      {homeLang.searchBar.generateToggle}
                    </p>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
          {/* </HorizontalScrollContainer> */}
        </div>
      </div>

      {/* My Files Modal */}

      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => setAddMyFilesModalOpen(open)}
      >
        <DialogContent className="max-w-6xl px-0 pb-0 max-h-[90vh] border-stroke-card">
          <AddMyFilesModal refetch={refetchChatroom} />
        </DialogContent>
      </Dialog>

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadFile />
        </DialogContent>
      </Dialog>

      {/* Video Attachment Modal */}
      <Dialog
        open={uploadVideoModalOpen}
        onOpenChange={(open) => setUploadVideoModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadVideo canUploadVideos />

          {/* <UploadFile refetch={refetch} /> */}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MessageBar;
