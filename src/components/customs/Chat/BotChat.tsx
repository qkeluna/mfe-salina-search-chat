/* eslint-disable no-restricted-globals */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unstable-nested-components */
import SalinaLogo from '@/assets/New Salina Favicon.svg';
import Icon from '@/assets/icons/Icon';
import LogoLoader from '@/assets/lottie-files/animation-logo-30x30.json';
import { Button, Checkbox } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/helpers/getInitials';
import {
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { scrapedLinkSchema } from '@/schema/bebot';
import '@/styles/CustomTable.css';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import * as HoverCardPrimitive from '@radix-ui/react-hover-card';
import { EyeIcon } from 'lucide-react';
import { DateTime } from 'luxon';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { z } from 'zod';
// import { URLSearchParams } from 'url';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useToast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { ChildrenProps } from '@/hooks/useMarkDown';
import useMoveTime from '@/hooks/useMoveTime';
import useUploadFile from '@/hooks/useUploadFile';
import { FOOTNOTES_REGEX, MARKDOWN_CLEANUP_REGEX } from '@/lib/constants';
import { renderAvatar } from '@/lib/helpers/activityHelper';
import {
  displayFootNote,
  extractTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { assistantActions } from '@/lib/static/AssistantActions/assistantActions';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useDocumentMarkdownStore } from '@/zustand/stores/documentMarkdownStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { motion } from 'framer-motion';
import { useLocation, useSearchParams } from 'react-router-dom';
import LottieReact from '../AnimatedLoader/LottieReact';
import CustomCode from '../CustomElements/CustomCode';
import SuggestedRepliesSkeleton from '../Skeletons/SuggestedRepliesSkeleton';
import Heading from '../Typography/Heading';
import { Grid } from '../Wrappers';
import Action from './Action';
import AnimatedButton from './AnimatedButton';
import ExpiringMessage from './ExpiringMessage';
import ImageModal from './ImageModal';
import ImagePulseLoader from './ImagePulseLoader';
import MessageActions from './MessageActions';

interface HoverContentProps {
  title: string;
  content: React.ReactNode;
  websiteName?: string;
  href?: string;
}

interface ReferenceProps {
  href?: string;
  isExternalLink?: boolean;
  onClick?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

interface Props {
  message: string;
  assistantIndex?: number;
  suggestedReplies?: string[];
  handleQuery?: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages?: React.Dispatch<React.SetStateAction<MessageType[]>>;
  handleDeleteChat?: (payload: IDeleteChatRequestPayload) => void;
  id: string;
  feedback?: boolean | null;
  handleChatFeedback?: (payload: IChatFeedbackRequestPayload) => void;
  imageUrl?: string;
  imageErrorMsg?: string;
  isBotTyping?: boolean;
  scrapedLinks?: Array<z.infer<typeof scrapedLinkSchema>>;
  userChat?: string;
  isShare?: boolean;
  createdDate?: string;
  chatRef?: React.RefObject<HTMLDivElement>;
  index?: number;
  platform?: 'bebot' | 'salina' | 'kurii';
  files?: any;
  videoTimestamps?: string[];
  isSummary?: boolean;
  clientHeight?: string | number;
  sourceContent?: any[];
  isHideAction?: boolean;
  isLoadingFeedback?: boolean;
  botResponse?: string;
  isLastMessage?: boolean;
  initialFootnotes?: any[];
  isDeleting?: boolean;
  messagePair?: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
  isRequestPending?: boolean;
  isChatHistoryLoading?: boolean;
  isFetchingChatHistory?: boolean;
}

const BotChat = ({
  isShare,
  message,
  suggestedReplies,
  setMessages,
  handleQuery,
  handleDeleteChat,
  feedback,
  id,
  handleChatFeedback,
  imageUrl,
  imageErrorMsg,
  initialFootnotes,
  isBotTyping,
  scrapedLinks,
  userChat,
  createdDate,
  chatRef,
  index,
  platform,
  files,
  isSummary,
  clientHeight,
  sourceContent,
  isHideAction,
  isLoadingFeedback,
  isLastMessage,
  isDeleting,
  messagePair,
  isRequestPending,
  isChatHistoryLoading,
  isFetchingChatHistory,
}: Props) => {
  const { toast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('fileId');
  const chatroomIdFromParams = searchParams.get('rid');
  const selectedMode = searchParams.get('mode');

  const { theme } = useTheme();

  const [gradientStyle, setGradientStyle] = useState({
    background:
      theme === 'light'
        ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
        : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
    backgroundSize: 'cover',
  });

  const {
    generateImage,
    useImageGenerator,
    setUseImageGenerator,
    setShowAgentSidebar,
    setActivePdfID,
    activePdfID,
    setShowPdfViewer,
    setActiveIcon,
    share,
    setModalConfig,
    setShowActivitySidebar,
    setShowFilesSidebar,
    setShowMakeWithAiContent,
    setQuerySentence,
    setIsReferenceClicked,
  } = useMainStore([
    'generateImage',
    'useImageGenerator',
    'setUseImageGenerator',
    'setShowAgentSidebar',
    'setActivePdfID',
    'activePdfID',
    'setShowPdfViewer',
    'setActiveIcon',
    'share',
    'setModalConfig',
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'setShowMakeWithAiContent',
    'setQuerySentence',
    'setIsReferenceClicked',
  ]);
  const { activePdfTab } = useDocumentMarkdownStore();

  const { uploadToApp } = useUploadStore();
  const { salinaToken } = useAuthStore();

  const { multipleFileId } = useFileStore();

  const {
    currentRoomId,
    isSuggestReply,
    selectedAgent,
    selectedChatIds,
    setSelectedChatIds,
    setReferenceClick,
  } = useChatroomStore();
  const { setShowPip, setIsVideoPlaying } = videoPlayerStore([
    'setShowPip',
    'setIsVideoPlaying',
  ]);

  const { videoDetails, setShowNotes, setActiveNoteId, setIsNotesClicked } =
    transcribeStore([
      'videoDetails',
      'setShowNotes',
      'setActiveNoteId',
      'setIsNotesClicked',
    ]);
  const { videoInfo } = useUploadFile();
  const {
    isImageExpired,
    isDoneGeneratingActivity,
    isBotTyping: isChatStoreBotTyping,
  } = useChatStore([
    'isImageExpired',
    'isDoneGeneratingActivity',
    'isBotTyping',
  ]);

  const [isImageLoaded, setImageLoaded] = useState(false);

  const { pathname } = useLocation();
  const isInDocumentView = pathname.includes('/document');
  const isInTranscriptView = pathname.includes('/transcriptions');
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_AI);

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleDownload = async (url: string) => {
    const a = document.createElement('a');
    a.href = url; // Set the href to the file URL
    a.download = id; // You can set a default file name if not provided
    a.target = '_blank'; // Open in a new tab
    document.body.appendChild(a); // Append anchor to the body
    a.click();
    document.body.removeChild(a);
  };

  const relativeDateCreated = formatTimeAgoCompact(createdDate || '');

  const duration = DateTime.now().diff(
    DateTime.fromISO(createdDate || '').plus({
      hour: 8,
    }),
    'days',
  ).days;

  // Code dependencies for getting the file_URL of selected link
  const [isClickDisabled, setClickDisabled] = useState(false);
  const { getURL } = bebotUploadService();

  const recoverFootNotes = () => {
    if (scrapedLinks?.length && scrapedLinks) return scrapedLinks;
    if (sourceContent && sourceContent.length) return sourceContent;

    return initialFootnotes || [];
  };

  /**
   * Retrieves the hover content for a reference link based on the provided URL.
   * Checks for scraped links and footnote content to construct the hover information.
   *
   * @param {string} href - The URL of the reference link.
   * @returns {HoverContentProps | null} The hover content object or null if not found.
   */
  const getReferenceHoverContent = (href: string): HoverContentProps | null => {
    if (scrapedLinks && scrapedLinks?.length > 0) {
      const source = scrapedLinks.find((link) => link.links === href);
      if (source) {
        return {
          title: source.title,
          content: (
            <p className="text-xs line-clamp-6 leading-5">{source.content}</p>
          ),
          websiteName: source.website_name,
          href,
        };
      }
    }

    const documentId = new URLSearchParams(new URL(href).search).get('file_id');
    const page = new URLSearchParams(new URL(href).search).get('reference');

    const footnoteContent = recoverFootNotes().find(
      // eslint-disable-next-line eqeqeq
      (item) => item.sources == page && item.file_id === documentId,
    );

    if (!footnoteContent) return null;

    return {
      title: footnoteContent.title,
      content: (
        <p className="text-xs leading-5 flex flex-col gap-1">
          {footnoteContent.cleaned_sentence.map((sentence: string) => (
            <span className="text-xs leading-5">
              {sentence
                .replace(MARKDOWN_CLEANUP_REGEX, '')
                .replace(/  +/g, ' ')
                .trim()}
            </span>
          ))}
        </p>
      ),
    };
  };

  const ReferenceLink = ({
    href,
    isExternalLink,
    onClick,
    onMouseDown,
    onMouseUp,
    disabled,
    children,
  }: ReferenceProps) => {
    const commonClassName =
      'text-[#1462EC] hover:text-[#1462EC]/60 ml-1.5 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full';

    return isExternalLink ? (
      <a
        className={commonClassName}
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onClick}
        {...(disabled && { disabled })}
      >
        {children}
      </a>
    ) : (
      <div
        className={cn('flex items-center justify-center', commonClassName)}
        onClick={onClick}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        {...(disabled && { disabled })}
      >
        {children}
      </div>
    );
  };

  const ReferenceHoverCard = ({
    children,
    content,
  }: {
    children: React.ReactNode;
    content: HoverContentProps | null;
  }) => {
    if (!content) return children;

    return (
      <div className="inline-block">
        <HoverCard openDelay={1} closeDelay={0.5}>
          <HoverCardTrigger>{children}</HoverCardTrigger>
          <HoverCardPrimitive.Portal>
            <HoverCardContent className="flex flex-col gap-2 p-4" align="start">
              <h3 className="text-xs truncate font-medium leading-5">
                {content.title}
              </h3>

              {content.websiteName && (
                <div className="flex items-center gap-1">
                  {renderAvatar(
                    content.href || '',
                    content.websiteName,
                    salinaToken.access_token,
                  )}
                  <span className="mx-1 text-xs font-normal">
                    {content.websiteName}
                  </span>
                </div>
              )}

              <p className="flex flex-col max-h-[200px] overflow-y-auto scrollbar">
                {content.content}
              </p>
            </HoverCardContent>
          </HoverCardPrimitive.Portal>
        </HoverCard>
      </div>
    );
  };

  useEffect(() => {
    if (
      (generateImage || useImageGenerator) &&
      chatRef &&
      chatRef.current &&
      !isBotTyping
    ) {
      chatRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [generateImage, useImageGenerator, chatRef, isBotTyping]);

  useEffect(() => {
    if (isImageLoaded && chatRef && chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [isImageLoaded, chatRef]);

  useEffect(() => {
    const currentTheme = theme;

    // blurring effect at the bottom while bot is typing
    setGradientStyle({
      background:
        currentTheme === 'light'
          ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
          : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
      backgroundSize: 'cover',
    });
  }, [theme]);

  return (
    <div className="flex items-center justify-center gap-4 relative ">
      {share.isShareMode && (
        <Checkbox
          checked={selectedChatIds.includes(id)}
          className="mt-2"
          disabled={isDeleting}
          onCheckedChange={(checked) => {
            if (checked) {
              if (selectedChatIds) {
                setSelectedChatIds([...selectedChatIds, id]);
              } else {
                setSelectedChatIds([id]);
              }
            } else if (selectedChatIds && !checked) {
              const filteredArray = selectedChatIds.filter(
                (item) => item !== id,
              );
              setSelectedChatIds(filteredArray);
            } else {
              setSelectedChatIds([]);
            }
          }}
        />
      )}
      <div
        className={cn(
          'flex flex-col items-start w-full gap-2',
          isInDocumentView && 'px-4',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-2',
            !isInDocumentTranslateAI && 'hidden',
          )}
        >
          {isRequestPending && isLastMessage ? (
            <div className="w-8 aspect-square">
              <LottieReact animationData={LogoLoader} />
            </div>
          ) : (
            <Avatar className="h-8 w-8 !border-0">
              <AvatarImage src={SalinaLogo} />

              <AvatarFallback className="flex items-center justify-center bg-[#E05044] text-white w-full border">
                {getInitials('Salina')}
              </AvatarFallback>
            </Avatar>
          )}

          <span className="text-text-paragraph text-[0.968rem] leading-7 font-medium ">
            Salina
          </span>
        </div>

        <motion.div
          className="bg-background-main w-full text-left rounded-lg text-[0.968rem] leading-7"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          animate={{
            paddingBottom:
              typeof clientHeight === 'number'
                ? `${clientHeight - 41}px`
                : 'auto',
          }}
        >
          {message === '' &&
          (imageUrl === '' || !imageUrl) &&
          !imageErrorMsg ? (
            useImageGenerator || generateImage || selectedMode === 'image' ? (
              <ImagePulseLoader />
            ) : (
              <div
                className="pb-6"
                id="lazy-loader-text-chatroom"
                data-testid="lazy-loader"
              >
                {/* <LazyLoader parentClassName="bg-transparent" /> */}{' '}
                {/** comment this out for now since the activity tracker indicates loading state */}
              </div>
            )
          ) : imageUrl === '' && imageErrorMsg ? (
            <p className="text-xs px-4 py-2 rounded-md bg-red-100 mb-4">
              {errorLang.generateImageError}
            </p>
          ) : imageUrl !== '' && imageErrorMsg === '' ? (
            <>
              {!isImageExpired && (
                <div
                  className="group relative w-fit cursor-pointer"
                  onClick={() => {
                    setModalConfig({
                      modalOpen: true,
                      modalChildren: <ImageModal imageUrlPreview={imageUrl!} />,
                      modalClass: 'w-[min(90%,30rem)] p-0',
                    });
                  }}
                >
                  <motion.img
                    initial={{
                      height: '200px',
                      width: '450px',
                      backgroundColor: '#EBEAE9',
                      borderRadius: '8px',
                    }}
                    animate={{
                      height: '450px',
                      opacity: isImageLoaded ? 1 : [1, 0.4, 1],
                    }}
                    transition={{
                      height: { duration: 0.5, ease: 'easeInOut' },
                      opacity: {
                        duration: 1.5,
                        repeat: 1,
                      },
                    }}
                    width="100%"
                    src={imageUrl}
                    alt="image"
                    onLoad={handleImageLoad}
                  />

                  <div className="h-[450px] w-[450px] flex items-center justify-center absolute top-0 gap-2 opacity-0 group-hover:opacity-100">
                    <EyeIcon className="text-white text-xs" />
                    <span className="text-white text-xs">Preview</span>
                  </div>
                </div>
              )}
              {imageUrl !== '' && !isShare && (
                <div className="flex flex-col gap-2">
                  <ExpiringMessage
                    message="This image will be deleted in"
                    duration={3600000} // 1h for milli sec
                    createdDate={createdDate!}
                  />
                  {!isBotTyping && (
                    <div className="mb-4 flex gap-2">
                      <Button
                        id="sync-chat-button-bot"
                        variant="outline"
                        className="hover:bg-hover-main"
                        onClick={() => {
                          setUseImageGenerator(true);
                          if (setMessages && handleQuery) {
                            setMessages((prev) => [
                              ...prev,
                              {
                                id: prev.length.toString(),
                                message: userChat || '',
                                type: 'user',
                                feedback: null,
                                imageUrl: '',
                              },
                            ]);
                            handleQuery({
                              file_id: '',
                              chat_room_id: currentRoomId as string,
                              isGenerateImage: true,
                              message: userChat,
                              is_suggest_reply: isSuggestReply,
                            });
                          }
                        }}
                      >
                        <Icon.SyncOutlined className="text-base text-icon-main" />
                      </Button>
                      <Button
                        id="download-button-bot"
                        variant="outline"
                        className="hover:bg-hover-main"
                        onClick={() => handleDownload(imageUrl || '')}
                      >
                        <Icon.DownloadOutlinedThin className="text-base text-icon-main" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="relative">
              <div id={`bot-message-${index}`}>
                <ReactMarkdown
                  children={displayFootNote({
                    content: message
                      .replace(FOOTNOTES_REGEX, '')
                      .replace(/\s*"marker":\s*"End of Sources"*/, ''),
                    sources: recoverFootNotes(),
                    isSharedInPublic: isShare,
                  })}
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children, ...props }) => (
                      <h1
                        className="text-4xl font-extrabold tracking-tight lg:text-5xl text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h1>
                    ),
                    h2: ({ children, ...props }) => (
                      <h2
                        className="py-1 text-[1.25rem] font-semibold tracking-tight first:mt-0 text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h2>
                    ),
                    h3: ({ children, ...props }) => (
                      <h3
                        className="text-xl font-semibold tracking-tight text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h3>
                    ),
                    h4: ({ children, ...props }) => (
                      <h4
                        className="text-lg font-semibold tracking-tight text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h4>
                    ),
                    h5: ({ children, ...props }) => (
                      <h5
                        className="text-lg font-semibold tracking-tight text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h5>
                    ),
                    h6: ({ children, ...props }) => (
                      <h6
                        className="text-base font-semibold tracking-tight text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </h6>
                    ),
                    ul: ({ children, ...props }) => (
                      <ul
                        className="list-disc ml-5 py-1 text-base text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </ul>
                    ),
                    ol: ({ children, ...props }) => (
                      <ol
                        className="list-decimal ml-5 py-1 text-base text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </ol>
                    ),
                    li: ({ children, ...props }) => (
                      <li
                        className="list-disc ml-5 leading-[26px] text-[base] text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </li>
                    ),
                    blockquote: ({ children, ...props }) => (
                      <blockquote
                        className="mt-6 border-l-2 pl-6 italic text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </blockquote>
                    ),
                    strong: ({ children, ...props }) => (
                      <strong
                        className="font-semibold py-1 leading-[26px] text-base text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </strong>
                    ),
                    p: ({ children, ...props }) => (
                      <p
                        className="py-1 whitespace-pre-line break-words text-base leading-[26px] text-text-paragraph"
                        {...props}
                      >
                        {children}
                      </p>
                    ),
                    a: ({ children, ...props }: ChildrenProps) => {
                      const { href } = props;
                      const { jumpTime } = useMoveTime();

                      const footnotesPlatform = new URLSearchParams(
                        new URL(href!).search,
                      ).get('platform');

                      const fileId = new URLSearchParams(
                        new URL(href!).search,
                      ).get('file_id');

                      if (footnotesPlatform === 'notes') {
                        return (
                          <div className="inline-block" id="footnote-file">
                            <div
                              className="text-[#1462EC] w-fit ml-1.5  flex items-center justify-center hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full"
                              onClick={() => {
                                setShowNotes(true);
                                setShowPip(false);
                                setShowPdfViewer(false);
                                setShowActivitySidebar(false);
                                setShowAgentSidebar(false);
                                setShowFilesSidebar(false);
                                setIsNotesClicked(true);

                                if (fileId) {
                                  setActiveNoteId(fileId!);
                                }
                              }}
                              // @ts-ignore
                              disabled={isClickDisabled}
                              {...props}
                            >
                              {children}
                            </div>
                          </div>
                        );
                      }

                      if (href?.includes('bebot')) {
                        const handleReferenceClick = async (url: string) => {
                          setShowNotes(false);
                          setShowAgentSidebar(false);
                          setShowFilesSidebar(false);
                          setClickDisabled(true);

                          const documentId = new URLSearchParams(
                            new URL(url).search,
                          ).get('file_id');

                          const page = new URLSearchParams(
                            new URL(url).search,
                          ).get('reference');

                          const params = {
                            file_id: documentId!,
                          };

                          setIsReferenceClicked(true);
                          setShowPdfViewer(true);
                          setActiveIcon(['pdf']);
                          setShowMakeWithAiContent(false);
                          setShowActivitySidebar(false);

                          const queryParams = recoverFootNotes().find(
                            (item) => {
                              return (
                                // eslint-disable-next-line eqeqeq
                                item.sources == page &&
                                item.file_id === documentId
                              );
                            },
                          );

                          if (
                            activePdfID &&
                            activePdfID.file._id === documentId
                          ) {
                            setShowPdfViewer(true);
                            setActiveIcon(['pdf']);
                            if (activePdfTab === 'pdf') {
                              setActivePdfID({ file: activePdfID.file, page });
                            }

                            setQuerySentence(
                              queryParams?.cleaned_sentence
                                .map((sentence: string) =>
                                  sentence
                                    .replace(MARKDOWN_CLEANUP_REGEX, '')
                                    .replace(/  +/g, ' ')
                                    .trim(),
                                )
                                .filter(
                                  (sentence: string) => sentence.length > 0,
                                ),
                            );

                            setReferenceClick({
                              chat_room_id: currentRoomId as string,
                              file_details: {
                                file_id: documentId!,
                                file_name: activePdfID.file.file_name,
                                file_url: activePdfID.file.url,
                              },
                              page: page!,
                              query_sentence: queryParams?.cleaned_sentence,
                            });

                            window.dispatchEvent(new Event('referenceClick'));

                            if (isInTranscriptView) {
                              setSearchParams(
                                (prev) => {
                                  prev.set('showPdfViewer', 'true');
                                  return prev;
                                },
                                { replace: true },
                              );
                            }

                            return;
                          }

                          try {
                            const response = await getURL(params);
                            setActivePdfID({ file: response.data[0], page });

                            setQuerySentence(
                              queryParams?.cleaned_sentence
                                .map((sentence: string) =>
                                  sentence
                                    .replace(MARKDOWN_CLEANUP_REGEX, '')
                                    .trim(),
                                )
                                .filter(
                                  (sentence: string) => sentence.length > 0,
                                ),
                            );

                            setClickDisabled(false);
                            setShowAgentSidebar(false);

                            setReferenceClick({
                              chat_room_id: currentRoomId as string,
                              file_details: {
                                file_id: documentId!,
                                file_name: response.data[0].file_name,
                                file_url: response.data[0].url!,
                              },
                              page: page!,
                              query_sentence: queryParams?.cleaned_sentence,
                            });

                            window.dispatchEvent(new Event('referenceClick'));
                          } catch (error) {
                            toast({
                              variant: 'destructive',
                              title: toastLang.error,
                              description:
                                'Users need to be logged in to view PDF Reference',
                            });
                          }

                          setShowPip(false);
                          setShowPdfViewer(true);
                          setActiveIcon(['pdf']);
                          setShowActivitySidebar(false);
                        };

                        return (
                          <ReferenceHoverCard
                            content={getReferenceHoverContent(href!)}
                          >
                            <ReferenceLink
                              href={href}
                              onMouseDown={() => setIsVideoPlaying(false)}
                              onMouseUp={() => handleReferenceClick(href)}
                              disabled={isClickDisabled}
                            >
                              {children}
                            </ReferenceLink>
                          </ReferenceHoverCard>
                        );
                      }

                      if (href?.includes('salina')) {
                        const timeStart = extractTimestampStart([href]);
                        return (
                          <div
                            className={cn(
                              'mb-2 text-[#1462EC] w-fit ml-1.5 hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full inline-block',
                            )}
                            id="footnote-video"
                            onMouseDown={() => {
                              setIsVideoPlaying(false);
                            }}
                            onMouseUp={async () => {
                              const searchParamsUrl = new URLSearchParams(href);
                              const processIdFormUrl =
                                searchParamsUrl.get('file_id');

                              if (processIdFormUrl !== videoDetails?._id) {
                                await videoInfo({
                                  processId: processIdFormUrl!,
                                  stopProcess: true,
                                });
                              }

                              setTimeout(() => {
                                setShowPip(true);
                                setShowPdfViewer(false);
                                setActiveIcon(['video']);
                                setIsVideoPlaying(true);

                                jumpTime({
                                  time: Number(timeStart[0]),
                                  playVideo: true,
                                });
                              }, 200);
                            }}
                            {...props}
                          >
                            {children}
                          </div>
                        );
                      }

                      return (
                        <ReferenceHoverCard
                          content={getReferenceHoverContent(href!)}
                        >
                          <ReferenceLink href={href} isExternalLink>
                            {children}
                          </ReferenceLink>
                        </ReferenceHoverCard>
                      );
                    },
                    sub: ({ children, ...props }) => (
                      <sub
                        className="text-[#1462EC] hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#1462EC] px-1 rounded-full"
                        {...props}
                      >
                        {children}
                      </sub>
                    ),
                    sup: ({ children, ...props }) => (
                      <sub
                        className="text-[#1462EC] hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#1462EC] px-1 rounded-full"
                        {...props}
                      >
                        {children}
                      </sub>
                    ),
                    table: ({ node, ...props }) => (
                      <table
                        className="custom-table overflow-auto"
                        {...props}
                      />
                    ),
                    th: ({ node, ...props }) => (
                      <th
                        className="custom-table min-w-[100px] th"
                        {...props}
                      />
                    ),
                    td: ({ node, ...props }) => (
                      <td
                        className="custom-table td min-w-[100px]"
                        {...props}
                      />
                    ),
                    code: ({ node, children, ...props }) => {
                      const isInline =
                        node &&
                        node.position &&
                        node.position.start.line === node.position.end.line;

                      return (
                        <CustomCode
                          inline={isInline}
                          chatId={id}
                          className="scrollbar border-none bg-[#e7ebef] custom-code"
                          {...props}
                        >
                          {children}
                        </CustomCode>
                      );
                    },
                    pre: ({ children, ...props }) => (
                      <pre className="scrollbar mb-4" {...props}>
                        {children}
                      </pre>
                    ),
                  }}
                />
              </div>

              {!isBotTyping &&
                message !== '' &&
                handleDeleteChat &&
                handleChatFeedback &&
                !isShare &&
                !isRequestPending && (
                  <MessageActions
                    className="items-start justify-start"
                    handleDeleteChat={handleDeleteChat}
                    chatId={id}
                    innerText={message}
                    isAssistant
                    feedback={feedback}
                    handleChatFeedback={handleChatFeedback}
                    index={index}
                    isSummary={isSummary}
                    isLoadingAction={isLoadingFeedback}
                    isDeleting={isDeleting}
                    messagePair={messagePair}
                  />
                )}
              {!isBotTyping && (
                <span className="text-left text-xxs opacity-40 text-text-paragraph">
                  {duration > 7
                    ? DateTime.fromISO(createdDate || '')
                        .plus({ hour: 8 })
                        .toLocaleString()
                    : relativeDateCreated}
                </span>
              )}

              {isLastMessage &&
                isChatStoreBotTyping &&
                !isFetchingChatHistory && (
                  <div
                    className="w-full h-[100px] absolute bottom-0"
                    style={{
                      background: gradientStyle.background,
                      backgroundSize: 'cover',
                    }}
                  />
                )}
            </div>
          )}

          {isLastMessage &&
            isDoneGeneratingActivity &&
            isSuggestReply &&
            (isChatHistoryLoading || isFetchingChatHistory) && (
              <SuggestedRepliesSkeleton />
            )}

          {suggestedReplies && suggestedReplies.length > 0 && (
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              draggable={false}
              dragTransition={{ power: 0.2 }}
              className="my-4 hidden"
            >
              <Heading className="font-semibold mb-4" level={6}>
                Related
              </Heading>
              <div className="flex flex-col items-start justify-evenly gap-2">
                {suggestedReplies.map((item, idx) => (
                  <AnimatedButton
                    disabled={
                      !(
                        !isBotTyping &&
                        !isShare &&
                        !share.isShareMode &&
                        isSuggestReply &&
                        uploadToApp.UploadedFiles &&
                        uploadToApp.UploadedFiles.length === 0 &&
                        (!useImageGenerator || !generateImage)
                      )
                    }
                    key={`suggested-reply-main-chat-route-${idx}`}
                    id={`suggested-reply-main-chat-route-${idx}`}
                    item={item}
                    onClick={() => {
                      if (setMessages && handleQuery) {
                        setMessages((prev) => [
                          ...prev,
                          {
                            id: prev.length.toString(),
                            message: item,
                            type: 'user',
                            feedback: null,
                          },
                        ]);

                        handleQuery({
                          file_id:
                            (multipleFileId as string) || fileIdFromParams!,
                          chat_room_id:
                            (currentRoomId as string) || chatroomIdFromParams!,
                          isGenerateImage: generateImage as boolean,
                          mode: item.includes(
                            'Can you give me a comprehensive overview of the',
                          )
                            ? 'summarize'
                            : item ===
                                'Could you provide a high-level outline with brief summaries?'
                              ? 'outline'
                              : item.includes('Can I ask for the premise')
                                ? 'premise'
                                : undefined,
                          message: item,
                          agent_name: selectedAgent,
                          is_suggest_reply: isSuggestReply,
                        });
                      }
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {platform === 'salina' &&
            !isBotTyping &&
            isSummary &&
            uploadToApp.UploadedFiles &&
            uploadToApp.UploadedFiles.length === 0 &&
            !isHideAction &&
            !share.isShareMode && (
              <>
                <br />
                <hr />

                <motion.div
                  initial={{ x: -100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  draggable={false}
                  dragTransition={{ power: 0.2 }}
                  className="w-full py-2 my-4"
                >
                  <Heading className="font-semibold mb-4" level={6}>
                    {chatWithVideo.assistant.actions}
                  </Heading>
                  <Grid colsStart={2} className="gap-3 w-full slide">
                    {assistantActions?.map((action: any, idx) => (
                      <Action
                        disabled={share.isShareMode}
                        styleIfNotChatHistory=""
                        index={idx}
                        key={idx}
                        action={action}
                        type={files && files.length > 0 && files?.[0].file_type}
                        processId={
                          files &&
                          files.length > 0 &&
                          files?.[0].transcription_id
                        }
                      />
                    ))}
                  </Grid>
                </motion.div>
              </>
            )}
        </motion.div>
      </div>
    </div>
  );
};

export default BotChat;
