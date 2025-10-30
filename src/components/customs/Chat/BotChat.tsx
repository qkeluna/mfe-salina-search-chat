/* eslint-disable no-restricted-globals */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unstable-nested-components */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox } from '@/components/ui';
import {
  HoverContentProps,
  IChatFeedbackRequestPayload,
  IDeleteChatRequestPayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import '@/styles/CustomTable.css';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { z } from 'zod';
// import { URLSearchParams } from 'url';
import { useToast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { ChildrenProps } from '@/hooks/useMarkDown';
import useMoveTime from '@/hooks/useMoveTime';
import useUploadFile from '@/hooks/useUploadFile';
import { FOOTNOTES_REGEX, MARKDOWN_CLEANUP_REGEX } from '@/lib/constants';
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
import { scrapedLinkSchema } from '@/schema/bebot';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useDocumentMarkdownStore } from '@/zustand/stores/documentMarkdownStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { motion } from 'framer-motion';
import { EyeIcon } from 'lucide-react';
import { DateTime } from 'luxon';
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import LazyLoader from '../AnimatedLoader/LazyLoader';
import CustomCode from '../CustomElements/CustomCode';
import ReferenceHoverCard from '../Sidebar/ActivitySidebar/ReferenceHoverCard';
import Heading from '../Typography/Heading';
import { Grid } from '../Wrappers';
import Action from './Action';
import ExpiringMessage from './ExpiringMessage';
import ImageModal from './ImageModal';
import ImagePulseLoader from './ImagePulseLoader';
import MessageActions from './MessageActions';
import ShareChatDocumentFileCard from './ShareChatDocumentFileCard';
import WorknoteFileCard from './WorknoteFileCard';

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
  worknoteId?: string;
  onDocumentClick?: (documentId: string) => void;
  selectedDocumentId?: string | null;
  chatHistory?: any[]; // Add chat history for document block extraction
  onCloseDocumentSidebar?: () => void; // Add prop to close document sidebar
}

const BotChat = ({
  isShare,
  message,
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
  botResponse: _botResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
  isLastMessage,
  isDeleting,
  messagePair,
  isRequestPending,
  worknoteId,
  isFetchingChatHistory,
  onDocumentClick,
  selectedDocumentId,
  chatHistory,
  onCloseDocumentSidebar,
}: Props) => {
  const { toast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedMode = searchParams.get('mode');

  // ✅ Get Zustand store actions at component level (NOT inside callback)
  const { selectWorknote } = useWorknoteUI();
  const { setDocumentBlocks } = useWorknoteEditStore();

  // ✅ Ref to prevent infinite loops
  const lastProcessedContentRef = useRef<string>('');

  // Note: Worknote ID now comes from backend via props

  // Note: Backend handles worknote detection, no local state needed

  const { theme } = useTheme();

  const [gradientStyle, setGradientStyle] = useState({
    background:
      theme === 'light'
        ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
        : 'linear-gradient(to bottom, transparent, rgba(38, 38, 38, 1))',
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
    setCurrentPage,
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
    'setCurrentPage',
  ]);
  const { activePdfTab } = useDocumentMarkdownStore();

  const { uploadToApp } = useUploadStore();

  const {
    currentRoomId,
    isSuggestReply,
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
    isBotTyping: isChatStoreBotTyping,
    updatingChatId,
  } = useChatStore(['isImageExpired', 'isBotTyping', 'updatingChatId']);

  const [isImageLoaded, setImageLoaded] = useState(false);

  const { pathname } = useLocation();
  // const isInDocumentView = pathname.includes('/document');
  const isInTranscriptView = pathname.includes('/transcriptions');
  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA);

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
    const result = [];
    if (scrapedLinks?.length && scrapedLinks) result.push(...scrapedLinks);
    if (sourceContent && sourceContent.length) result.push(...sourceContent);
    if (result.length) return result;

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
          content: <p className="text-xs leading-5">{source.content}</p>,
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
        <p className="flex flex-col gap-1 text-xs leading-5">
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
      'text-[#1462EC] ml-1.5 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-[#DFDFDF]/80 px-1 rounded-full';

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
          : 'linear-gradient(to bottom, transparent, rgba(38, 38, 38, 1))',
      backgroundSize: 'cover',
    });
  }, [theme]);

  // ✅ Simple worknote sidebar handling - backend handles detection
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const worknoteIdFromUrl = urlParams.get('worknoteId');

    if (worknoteId) {
      // Open worknote sidebar when worknoteId is provided by backend
      setShowFilesSidebar(false);
      setShowAgentSidebar(false);
      setShowPdfViewer(false);
      setActiveIcon(['worknote']);
      if (!worknoteIdFromUrl) {
        selectWorknote(worknoteId);
      }
    }
  }, [
    worknoteId,
    selectWorknote,
    setShowFilesSidebar,
    setShowAgentSidebar,
    setShowPdfViewer,
    setActiveIcon,
  ]);

  // Note: Worknote creation is now handled by the backend, we just receive the worknote_id

  // ✅ Memoize document blocks processing to prevent infinite re-renders
  const processedDocumentBlocks = React.useMemo(() => {
    if (!worknoteId) return null;

    // Process the current message content
    const contentToProcess =
      isBotTyping && _botResponse ? _botResponse : message;
    const processedMessage = contentToProcess
      .replace(FOOTNOTES_REGEX, '')
      .replace(/\s*"marker":\s*"End of Sources"*/, '');

    // Extract document blocks
    const documentBlocks = [];
    const completeRegex = /~~~document\s*([\s\S]*?)~~~/g;
    let match;
    // eslint-disable-next-line no-cond-assign
    while ((match = completeRegex.exec(processedMessage)) !== null) {
      const documentContent = match[1];
      // Remove document metadata from the content before storing
      const cleanDocumentContent = documentContent
        .replace(/^\{[^}]+\}\s*\n?/, '')
        .trim();
      documentBlocks.push({
        content: cleanDocumentContent,
        fullBlock: match[0],
        isComplete: true,
      });
    }

    // Partial blocks (for streaming)
    if (isBotTyping && documentBlocks.length === 0) {
      const partialRegex = /~~~document\s*([\s\S]*)$/;
      const partialMatch = processedMessage.match(partialRegex);
      if (partialMatch) {
        const documentContent = partialMatch[1] || '';
        // Remove document metadata from the partial content before storing
        const cleanDocumentContent = documentContent
          .replace(/^\{[^}]+\}\s*\n?/, '')
          .trim();
        documentBlocks.push({
          content: cleanDocumentContent,
          fullBlock: partialMatch[0],
          isComplete: false,
        });
      }
    }

    return documentBlocks.length > 0 ? documentBlocks : null;
  }, [worknoteId, message, _botResponse, isBotTyping]);

  // ✅ Pass document blocks to store (with debounce effect and loop prevention)
  useEffect(() => {
    if (processedDocumentBlocks && worknoteId) {
      const currentContent = JSON.stringify(processedDocumentBlocks);

      // Only update if content has actually changed
      if (lastProcessedContentRef.current !== currentContent) {
        lastProcessedContentRef.current = currentContent;
        setDocumentBlocks(
          worknoteId,
          processedDocumentBlocks,
          isBotTyping || false,
        );
      }
    }
  }, [processedDocumentBlocks, worknoteId, isBotTyping, setDocumentBlocks]);

  return (
    <div className="relative flex items-start justify-center gap-4">
      {share.isShareMode && (
        <Checkbox
          checked={selectedChatIds.includes(id)}
          className="absolute -left-10 top-2"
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
      <div className="flex w-full flex-col items-start gap-2">
        {/* <div className="flex items-center gap-2">
          {isRequestPending && isLastMessage ? (
            <div className="aspect-square w-8">
              <LottieReact animationData={LogoLoader} />
            </div>
          ) : (
            <Avatar className="h-8 w-8 !border-0">
              <AvatarImage src={SalinaLogo} />

              <AvatarFallback className="flex w-full items-center justify-center border bg-[#E05044] text-white">
                {getInitials('Salina')}
              </AvatarFallback>
            </Avatar>
          )}

          <span className="text-[0.968rem] font-medium leading-7 text-text-paragraph">
            Salina
          </span>
        </div> */}

        <motion.div
          className="w-full rounded-lg text-left text-[0.968rem] leading-7 text-text-paragraph"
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
                className={cn('pb-6', !isInDocumentTranslateAI && 'hidden')} // lazy loader only for document translate AI chat
                id="lazy-loader-text-chatroom"
                data-testid="lazy-loader"
              >
                <LazyLoader parentClassName="bg-transparent" />
              </div>
            )
          ) : imageUrl === '' && imageErrorMsg ? (
            <p className="mb-4 rounded-md bg-red-100 px-4 py-2 text-xs">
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

                  <div className="absolute top-0 flex h-[450px] w-[450px] items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                    <EyeIcon className="text-xs text-white" />
                    <span className="text-xs text-white">Preview</span>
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
              <div className="space-y-2" id={`bot-message-${index}`}>
                {(() => {
                  // ✅ Use streaming botResponse when available, fallback to final message
                  const contentToProcess =
                    isBotTyping && _botResponse ? _botResponse : message;

                  // ✅ Process message to handle DocumentBlocks
                  const processedMessage = contentToProcess
                    .replace(FOOTNOTES_REGEX, '')
                    .replace(/\s*"marker":\s*"End of Sources"*/, '');

                  // Note: Document blocks will be passed via useEffect outside IIFE

                  // ✅ NEW: Render content with inline WorknoteFileCards
                  const renderInlineContent = () => {
                    // Split content at document block positions to render inline
                    const parts = [];
                    let lastIndex = 0;
                    let blockIndex = 0;

                    // Find all document block positions
                    const documentBlockRegex =
                      /~~~document\s*([\s\S]*?)(?:~~|$)/g;
                    let match;

                    let execResult = documentBlockRegex.exec(processedMessage);
                    while (execResult !== null) {
                      match = execResult;
                      // Add text before the document block
                      if (match.index > lastIndex) {
                        const textBefore = processedMessage.slice(
                          lastIndex,
                          match.index,
                        );
                        if (textBefore.trim()) {
                          // Clean up literal \n characters in text before document blocks
                          const cleanedTextBefore = textBefore
                            .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
                            .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
                            .replace(/~/g, ''); // Clean up any remaining tildes that aren't part of document blocks

                          parts.push({
                            type: 'text',
                            content: cleanedTextBefore,
                            key: `text-${parts.length}`,
                          });
                        }
                      }

                      // Add the document block as WorknoteFileCard
                      const documentContent = match[1];
                      const extractTitle = (content: string): string => {
                        const titleMatch = content.match(/title="([^"]+)"/);
                        const filenameMatch =
                          content.match(/filename="([^"]+)"/);

                        const rawTitle =
                          titleMatch?.[1] ||
                          filenameMatch?.[1]?.replace(/\.[^.]+$/, '') ||
                          'Generated Document';

                        // Clean and format the title
                        return rawTitle
                          .replace(/\\n/g, ' ') // Convert literal \n to spaces in titles
                          .replace(/[-_]/g, ' ') // Convert hyphens and underscores to spaces
                          .replace(/\s+/g, ' ') // Clean up multiple spaces
                          .split(' ') // Split into words
                          .map(
                            (word) =>
                              word.charAt(0).toUpperCase() +
                              word.slice(1).toLowerCase(),
                          ) // Capitalize each word
                          .join(' ') // Join back together
                          .trim();
                      };

                      const streamingTitle = extractTitle(documentContent);

                      // ✅ Extract version number from document metadata
                      const extractVersion = (
                        content: string,
                      ): number | undefined => {
                        const versionMatch =
                          content.match(/version[=:]"?(\d+)"?/);
                        return versionMatch
                          ? parseInt(versionMatch[1], 10)
                          : undefined;
                      };

                      const versionNumber = extractVersion(documentContent);

                      // ✅ Extract clean content without metadata
                      const extractCleanContent = (content: string): string => {
                        return content
                          .replace(/^\s*\{[^}]*\}\s*/gm, '') // Remove metadata blocks
                          .replace(/^\s*filename="[^"]*"[^}]*\}\s*/gm, '')
                          .replace(/document\s*\{[^}]*\}\s*/g, '')
                          .replace(
                            /filename="[^"]*";\s*title="[^"]*";\s*type="[^"]*"\}\s*/g,
                            '',
                          )
                          .replace(/\{[^}]*filename="[^"]*"[^}]*\}\s*/g, '')
                          .replace(/\\n/g, '\n')
                          .replace(/\n{3,}/g, '\n\n')
                          .trim();
                      };

                      const cleanContent = extractCleanContent(documentContent);

                      parts.push({
                        type: 'worknote',
                        content: documentContent,
                        cleanContent, // ✅ Store clean content for version display
                        title: streamingTitle,
                        versionNumber, // ✅ Store version number from metadata
                        key: `worknote-${blockIndex}`,
                        blockIndex,
                      });

                      lastIndex = match.index + match[0].length;
                      blockIndex += 1;
                      execResult = documentBlockRegex.exec(processedMessage);
                    }

                    // Add remaining text after the last document block
                    if (lastIndex < processedMessage.length) {
                      const textAfter = processedMessage
                        .slice(lastIndex)
                        .trim();

                      if (textAfter) {
                        // Clean up literal \n characters for the remaining text
                        const cleanedText = textAfter
                          .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
                          .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
                          .replace(/~/g, ''); // Clean up any remaining tildes that aren't part of document blocks

                        parts.push({
                          type: 'text',
                          content: cleanedText,
                          key: `text-${parts.length}`,
                        });
                      }
                    }

                    // If no document blocks found, render the entire content as text
                    if (parts.length === 0 && processedMessage.trim()) {
                      // Clean up literal \n characters for the entire message
                      const cleanedMessage = processedMessage
                        .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
                        .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
                        .replace(/~/g, ''); // Clean up any remaining tildes that aren't part of document blocks

                      parts.push({
                        type: 'text',
                        content: cleanedMessage,
                        key: 'text-0',
                      });
                    }

                    return (
                      <div className="space-y-4">
                        {parts.map((part, partIndex) => {
                          if (part.type === 'text') {
                            return (
                              <ReactMarkdown
                                key={part.key}
                                children={displayFootNote({
                                  content: part.content,
                                  sources: recoverFootNotes(),
                                  isSharedInPublic: isShare,
                                })}
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  h1: ({ children, ...props }) => (
                                    <h1
                                      className="text-4xl font-extrabold tracking-tight text-text-paragraph lg:text-5xl"
                                      {...props}
                                    >
                                      {children}
                                    </h1>
                                  ),
                                  h2: ({ children, ...props }) => (
                                    <h2
                                      className="text-[1.25rem] font-semibold tracking-tight text-text-paragraph first:mt-0"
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
                                      className="text-default ml-5 list-disc"
                                      {...props}
                                    >
                                      {children}
                                    </ul>
                                  ),
                                  ol: ({ children, ...props }) => (
                                    <ol
                                      className="text-default ml-5 list-decimal"
                                      {...props}
                                    >
                                      {children}
                                    </ol>
                                  ),
                                  li: ({ children, ...props }) => (
                                    <li
                                      className="text-default wrap-break-word ml-5 max-w-full list-disc break-words"
                                      {...props}
                                    >
                                      {children}
                                    </li>
                                  ),
                                  blockquote: ({ children, ...props }) => (
                                    <blockquote
                                      className="text-default mt-6 border-l-2 pl-6 italic"
                                      {...props}
                                    >
                                      {children}
                                    </blockquote>
                                  ),
                                  strong: ({ children, ...props }) => (
                                    <strong
                                      className="text-default !font-semibold"
                                      {...props}
                                    >
                                      {children}
                                    </strong>
                                  ),
                                  p: ({ children, ...props }) => (
                                    <p
                                      className="text-default whitespace-pre-line break-words"
                                      {...props}
                                    >
                                      {children}
                                    </p>
                                  ),
                                  a: ({
                                    children,
                                    ...props
                                  }: ChildrenProps) => {
                                    const { href } = props;
                                    const { jumpTime } = useMoveTime();

                                    const footnotesPlatform =
                                      new URLSearchParams(
                                        new URL(href!).search,
                                      ).get('platform');

                                    const fileId = new URLSearchParams(
                                      new URL(href!).search,
                                    ).get('file_id');

                                    if (footnotesPlatform === 'notes') {
                                      return (
                                        <div
                                          className="inline-block"
                                          id="footnote-file"
                                        >
                                          <div
                                            className="ml-1.5 flex w-fit cursor-pointer items-center justify-center rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-hover-icon hover:text-[#1462EC]/60"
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
                                      const handleReferenceClick = async (
                                        url: string,
                                      ) => {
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

                                        const queryParams =
                                          recoverFootNotes().find((item) => {
                                            return (
                                              // eslint-disable-next-line eqeqeq
                                              item.sources == page &&
                                              item.file_id === documentId
                                            );
                                          });

                                        if (
                                          activePdfID &&
                                          activePdfID.file._id === documentId
                                        ) {
                                          setShowPdfViewer(true);
                                          setActiveIcon(['pdf']);
                                          if (activePdfTab === 'pdf') {
                                            setActivePdfID({
                                              ...activePdfID,
                                              page,
                                            });
                                          }

                                          setCurrentPage(Number(page));
                                          setIsReferenceClicked(true);
                                          setQuerySentence(
                                            queryParams?.cleaned_sentence
                                              .map((sentence: string) =>
                                                sentence
                                                  .replace(
                                                    MARKDOWN_CLEANUP_REGEX,
                                                    '',
                                                  )
                                                  .replace(/  +/g, ' ')
                                                  .trim(),
                                              )
                                              .filter(
                                                (sentence: string) =>
                                                  sentence.length > 0,
                                              ),
                                          );

                                          setReferenceClick({
                                            chat_room_id:
                                              currentRoomId as string,
                                            file_details: {
                                              file_id: documentId!,
                                              file_name:
                                                activePdfID.file.file_name,
                                              file_url: activePdfID.file.url,
                                            },
                                            page: page!,
                                            query_sentence:
                                              queryParams?.cleaned_sentence,
                                          });

                                          window.dispatchEvent(
                                            new Event('referenceClick'),
                                          );

                                          if (isInTranscriptView) {
                                            setSearchParams(
                                              (prev) => {
                                                prev.set(
                                                  'showPdfViewer',
                                                  'true',
                                                );
                                                return prev;
                                              },
                                              { replace: true },
                                            );
                                          }

                                          return;
                                        }

                                        try {
                                          const response = await getURL(params);

                                          if (
                                            activePdfID &&
                                            activePdfID.file._id ===
                                              response.data[0]._id
                                          ) {
                                            setActivePdfID({
                                              ...activePdfID,
                                              page,
                                            });
                                          } else {
                                            setActivePdfID({
                                              file: response.data[0],
                                              page,
                                            });
                                          }

                                          setCurrentPage(Number(page));
                                          setQuerySentence(
                                            queryParams?.cleaned_sentence
                                              .map((sentence: string) =>
                                                sentence
                                                  .replace(
                                                    MARKDOWN_CLEANUP_REGEX,
                                                    '',
                                                  )
                                                  .trim(),
                                              )
                                              .filter(
                                                (sentence: string) =>
                                                  sentence.length > 0,
                                              ),
                                          );

                                          setClickDisabled(false);
                                          setShowAgentSidebar(false);

                                          setReferenceClick({
                                            chat_room_id:
                                              currentRoomId as string,
                                            file_details: {
                                              file_id: documentId!,
                                              file_name:
                                                response.data[0].file_name,
                                              file_url: response.data[0].url!,
                                            },
                                            page: page!,
                                            query_sentence:
                                              queryParams?.cleaned_sentence,
                                          });

                                          window.dispatchEvent(
                                            new Event('referenceClick'),
                                          );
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
                                          content={getReferenceHoverContent(
                                            href!,
                                          )}
                                        >
                                          <ReferenceLink
                                            href={href}
                                            onMouseDown={() =>
                                              setIsVideoPlaying(false)
                                            }
                                            onMouseUp={() =>
                                              handleReferenceClick(href)
                                            }
                                            disabled={isClickDisabled}
                                          >
                                            {children}
                                          </ReferenceLink>
                                        </ReferenceHoverCard>
                                      );
                                    }

                                    if (href?.includes('salina')) {
                                      const timeStart = extractTimestampStart([
                                        href,
                                      ]);
                                      return (
                                        <div
                                          className={cn(
                                            'mb-2 ml-1.5 inline-block w-fit cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-hover-icon hover:text-[#1462EC]/60',
                                          )}
                                          id="footnote-video"
                                          onMouseDown={() => {
                                            setIsVideoPlaying(false);
                                          }}
                                          onMouseUp={async () => {
                                            const searchParamsUrl =
                                              new URLSearchParams(href);
                                            const processIdFormUrl =
                                              searchParamsUrl.get('file_id');

                                            if (
                                              processIdFormUrl !==
                                              videoDetails?._id
                                            ) {
                                              await videoInfo({
                                                processId: processIdFormUrl!,
                                                stopProcess: true,
                                              });
                                            }

                                            setTimeout(() => {
                                              setShowPip(true);
                                              setShowPdfViewer(false);
                                              setActiveIcon(['pip']);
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
                                        content={getReferenceHoverContent(
                                          href!,
                                        )}
                                      >
                                        <ReferenceLink
                                          href={href}
                                          isExternalLink
                                        >
                                          {children}
                                        </ReferenceLink>
                                      </ReferenceHoverCard>
                                    );
                                  },
                                  sub: ({ children, ...props }) => (
                                    <sub
                                      className="cursor-pointer rounded-full bg-[#B7CBFF] px-1 text-xs font-medium text-[#1462EC] hover:bg-[#1462EC] hover:text-[#1462EC]/60"
                                      {...props}
                                    >
                                      {children}
                                    </sub>
                                  ),
                                  sup: ({ children, ...props }) => (
                                    <sub
                                      className="cursor-pointer rounded-full bg-[#B7CBFF] px-1 text-xs font-medium text-[#1462EC] hover:bg-[#1462EC] hover:text-[#1462EC]/60"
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
                                      className="custom-table th min-w-[100px]"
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
                                      node.position.start.line ===
                                        node.position.end.line;

                                    return (
                                      <CustomCode
                                        inline={isInline}
                                        chatId={id}
                                        className="scrollbar custom-code border-none bg-[#e7ebef]"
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
                            );
                          }
                          if (part.type === 'worknote') {
                            // Use ShareChatDocumentFileCard for shared chats
                            if (isShare) {
                              // Create document object for ShareChatDocumentFileCard
                              const title = part.title || 'Untitled Document';
                              const filename = `${title.toLowerCase().replace(/\s+/g, '-')}.md`;

                              // Generate a unique ID based on content hash and position
                              const contentHash = part.cleanContent
                                ? part.cleanContent
                                    .substring(0, 50)
                                    .replace(/\s+/g, '')
                                    .toLowerCase()
                                : 'empty';
                              const uniqueId = `doc-${contentHash}-${part.blockIndex}-${id || 'unknown'}`;

                              const document = {
                                id: uniqueId,
                                title,
                                content: part.cleanContent || '',
                                filename,
                                messageId: id,
                              };

                              return (
                                <ShareChatDocumentFileCard
                                  key={part.key}
                                  document={document}
                                  selectedDocumentId={selectedDocumentId}
                                  onClick={(documentId) =>
                                    onDocumentClick?.(documentId)
                                  }
                                />
                              );
                            }

                            // Check if this is a regular worknote (with worknote_id) vs shared chat content
                            // For regular worknotes with worknote_id: use WorknoteFileCard (opens WorknoteSidebar)
                            // For shared chat content (no worknote_id): use ShareChatDocumentFileCard (opens ShareChatWorknoteSidebar)
                            if (worknoteId) {
                              // This is a regular worknote with worknote_id
                              // Use WorknoteFileCard which will open the WorknoteSidebar
                              return (
                                <WorknoteFileCard
                                  key={part.key}
                                  worknoteId={worknoteId}
                                  isLoading={isBotTyping && !part.title}
                                  streamingTitle={part.title}
                                  versionNumber={part.versionNumber} // ✅ Pass version from metadata
                                  messageContent={part.cleanContent} // ✅ Pass clean content
                                  onCloseDocumentSidebar={
                                    onCloseDocumentSidebar
                                  }
                                />
                              );
                            }

                            // This is shared chat content (extracted from message content, no worknote_id)
                            // Use ShareChatDocumentFileCard which will open the ShareChatWorknoteSidebar
                            if (chatHistory) {
                              return (
                                <ShareChatDocumentFileCard
                                  key={part.key}
                                  chatHistory={chatHistory}
                                  worknoteId={worknoteId}
                                  documentIndex={partIndex}
                                  targetMessageId={id}
                                  selectedDocumentId={selectedDocumentId}
                                  onClick={(documentId) =>
                                    onDocumentClick?.(documentId)
                                  }
                                />
                              );
                            }

                            // Fallback for cases without chatHistory and no worknoteId
                            return (
                              <WorknoteFileCard
                                key={part.key}
                                worknoteId={worknoteId || ''}
                                isLoading={isBotTyping && !part.title}
                                streamingTitle={part.title}
                                versionNumber={part.versionNumber} // ✅ Pass version from metadata
                                messageContent={part.cleanContent} // ✅ Pass clean content
                              />
                            );
                          }
                          return null;
                        })}
                      </div>
                    );
                  };

                  return renderInlineContent();
                })()}
              </div>

              <div
                className={cn(
                  'mt-4 flex items-center gap-4',
                  isShare && 'my-4',
                )}
              >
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
                      isLoadingFeedback={
                        isLoadingFeedback && updatingChatId === id
                      }
                      isDeleting={isDeleting}
                      messagePair={messagePair}
                    />
                  )}

                {!isBotTyping && (
                  <span className="text-small text-left">
                    {duration > 7
                      ? DateTime.fromISO(createdDate || '')
                          .plus({ hour: 8 })
                          .toLocaleString()
                      : relativeDateCreated}
                  </span>
                )}
              </div>

              {isLastMessage &&
                isChatStoreBotTyping &&
                !isFetchingChatHistory && (
                  <div
                    className={cn(
                      'absolute bottom-0 h-[100px] w-full',
                      theme === 'light' && 'hidden',
                    )}
                    style={{
                      background: gradientStyle.background,
                      backgroundSize: 'cover',
                    }}
                  />
                )}
            </div>
          )}

          {/* {suggestedReplies && suggestedReplies.length > 0 && (
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              draggable={false}
              dragTransition={{ power: 0.2 }}
              className="my-4"
            >
              <Heading className="mb-4 font-semibold" level={6}>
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
          )} */}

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
                  className="my-4 w-full py-2"
                >
                  <Heading className="mb-4 font-semibold" level={6}>
                    {chatWithVideo.assistant.actions}
                  </Heading>
                  <Grid colsStart={2} className="slide w-full gap-3">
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
