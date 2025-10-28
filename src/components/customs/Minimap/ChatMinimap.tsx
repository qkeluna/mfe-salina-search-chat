/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import SalinaLogo from '@/assets/New_Salina_WebP.webp';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import useChatHooks from '@/hooks/useChatHooks';
import { markDownElements } from '@/hooks/useMarkDown';
import { getUserAvatar } from '@/lib/helpers/getUserAvatar';
import { videoType } from '@/lib/static/videoType';
import {
  IChat,
  MinimapMessage,
  MinimapMessagePair,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useLocation } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

type ChatMinimapProps = {
  chatHistory: IChat[];
  messagesCount: number;
  currentlyVisibleIndex: number | null;
  setCurrentlyVisibleMessageIndex: (index: number) => void;
  messagePairObserver: React.MutableRefObject<IntersectionObserver | null>;
  isFetchingChatHistory: boolean;
  messageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  chatContainerRef?: React.RefObject<HTMLDivElement>;
  chatRoomId?: string;
  shareId?: string;
};

const ChatMinimap = ({
  chatHistory,
  messagesCount,
  currentlyVisibleIndex,
  setCurrentlyVisibleMessageIndex,
  messagePairObserver,
  isFetchingChatHistory,
  messageRefs,
  chatContainerRef,
  chatRoomId,
  shareId,
}: ChatMinimapProps) => {
  const { pathname } = useLocation();
  const isInChatWithDocs = pathname.includes('document/chat');
  const {
    setTotalMessagePairs,
    setHighlightedMessagePairIndex,
    fromShareChat,
  } = useChatroomStore();
  const { user, salinaToken } = useAuthStore();
  const { handleGetChatMinimap, handleGetChatMinimapShareChat } =
    useChatHooks();

  const minimapRef = useRef<HTMLDivElement | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [containerHeight, setContainerHeight] = useState(0);

  const totalMessages = messagesCount;

  const [bubbleTop, setBubbleTop] = useState(0);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [addHitbox, setAddHitbox] = useState(true);
  const [minimapMessagePair, setMinimapMessagePair] = useState<
    MinimapMessagePair[]
  >([]);
  const [minimapLoading, setMinimapLoading] = useState(true);

  const scrollSessionId = useRef(0);

  const scrollToMessagePair = async (index: number) => {
    scrollSessionId.current += 1;
    const sessionId = scrollSessionId.current;

    if (messageRefs.current[index]) {
      messagePairObserver.current?.disconnect();
      setCurrentlyVisibleMessageIndex(index);

      messageRefs.current[index]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      setHighlightedMessagePairIndex(index);
      setTimeout(() => {
        setHighlightedMessagePairIndex(null);
      }, 2000);
    }

    const interval = setInterval(() => {
      if (sessionId !== scrollSessionId.current) {
        clearInterval(interval);
        return;
      }

      if (messageRefs.current[index]) {
        clearInterval(interval);

        if (!isFetchingChatHistory) {
          if (sessionId !== scrollSessionId.current) return;
          setTimeout(() => {
            requestAnimationFrame(() => {
              if (sessionId !== scrollSessionId.current) return;
              messageRefs.current[index]?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            });
          }, 1500);
          setHighlightedMessagePairIndex(index);
          setTimeout(() => {
            setHighlightedMessagePairIndex(null);
          }, 3000);
        }
      } else {
        chatContainerRef?.current?.scrollBy({ top: -5000, behavior: 'smooth' });
      }
    }, 500);
  };

  const imageUrl = useMemo(() => {
    return getUserAvatar(user.profile_image, salinaToken.access_token);
  }, [user.profile_image, salinaToken.access_token]);

  useEffect(() => {
    const loadMinimapData = async () => {
      if (chatRoomId) {
        try {
          if (fromShareChat) {
            await handleGetChatMinimapShareChat(
              { share_id: shareId || '' },
              (response) => {
                const responseData = response.data.reverse();

                const newMessagePairs: {
                  user: MinimapMessage;
                  assistant: MinimapMessage;
                  total_count: number;
                }[] = [];

                for (let i = 0; i < responseData.length - 1; i += 1) {
                  if (
                    responseData[i].role === 'user' &&
                    responseData[i + 1].role === 'assistant'
                  ) {
                    const userMsg = responseData[i];
                    const assistantMsg = responseData[i + 1];

                    newMessagePairs.push({
                      user: { ...userMsg },
                      assistant: { ...assistantMsg },
                      total_count:
                        userMsg.total_content_count +
                        assistantMsg.total_content_count,
                    });
                  }
                }
                setMinimapMessagePair(newMessagePairs);
                setTotalMessagePairs(newMessagePairs.length);

                setMinimapLoading(false);
              },
            );
          } else {
            await handleGetChatMinimap(
              { chat_room_Id: chatRoomId },
              (response) => {
                const responseData = response.data.reverse();

                const newMessagePairs: {
                  user: MinimapMessage;
                  assistant: MinimapMessage;
                  total_count: number;
                }[] = [];

                for (let i = 0; i < responseData.length - 1; i += 1) {
                  if (
                    responseData[i].role === 'user' &&
                    responseData[i + 1].role === 'assistant'
                  ) {
                    const userMsg = responseData[i];
                    const assistantMsg = responseData[i + 1];

                    newMessagePairs.push({
                      user: { ...userMsg },
                      assistant: { ...assistantMsg },
                      total_count:
                        userMsg.total_content_count +
                        assistantMsg.total_content_count,
                    });
                  }
                }
                setMinimapMessagePair(newMessagePairs);
                setTotalMessagePairs(newMessagePairs.length);

                setMinimapLoading(false);
              },
            );
          }
        } catch (error) {
          console.error('ERROR', error);
        }
      }
    };
    loadMinimapData();
  }, [chatRoomId, chatHistory]);

  useEffect(() => {
    if (messagesCount > 3) {
      setAddHitbox(false);
    }
  }, [messagesCount]);

  useEffect(() => {
    if (minimapRef.current) {
      setContainerHeight(minimapRef.current.offsetHeight);
    }
    const handleResize = () => {
      if (minimapRef.current) {
        setContainerHeight(minimapRef.current.offsetHeight);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const withScrollbar = () => {
    const topMargin = 65;
    const bottomMargin = 25;
    const availableHeight = containerHeight - topMargin - bottomMargin;

    const segmentHeight = 15;
    const positions = [];
    let totalLength = 0;

    if (minimapMessagePair === null) {
      positions.push({
        top: 0,
        height: segmentHeight,
      });
      return positions;
    }

    for (let i = 0; i < minimapMessagePair.length; i += 1) {
      totalLength += minimapMessagePair[i].total_count;
    }

    let offset = 0;

    for (let i = 0; i < minimapMessagePair.length; i += 1) {
      const height =
        (minimapMessagePair[i].total_count / totalLength) * availableHeight;

      const shareChatMargin = fromShareChat ? 10 : 0;

      positions.push({
        top: topMargin + offset + shareChatMargin,
        height: segmentHeight,
      });
      offset += height;
    }

    return positions;
  };

  const withoutScrollbar = () => {
    const segmentHeight = 15;
    const divPadding = isInChatWithDocs ? 75 : 40; // due to div padding + 5 to center
    const shareChatMargin = fromShareChat ? 30 : 0;
    const positions = [];
    for (let i = 0; i < totalMessages; i += 1) {
      positions.push({
        top:
          divPadding +
          shareChatMargin +
          (messageRefs.current[i]?.offsetTop || 50),
        height: segmentHeight,
      });
    }
    return positions;
  };

  // determine which method of calculation to use [withScrollbar or withoutScrollbar]
  const getSegmentPositions = () => {
    let isPageScrollable = false;

    if (chatContainerRef?.current) {
      const container = chatContainerRef.current;
      isPageScrollable = container.scrollHeight > container.clientHeight;
    } else {
      isPageScrollable =
        document.documentElement.scrollHeight > window.innerHeight;
    }

    if (isPageScrollable && !minimapLoading) {
      return withScrollbar();
    }

    return withoutScrollbar();
  };

  useLayoutEffect(() => {
    if (hoveredIndex !== null && bubbleRef.current) {
      const anchorTop = getSegmentPositions()[hoveredIndex]?.top || 0;
      const bubbleHeight = bubbleRef.current.offsetHeight;

      let bubbletop = anchorTop - 20; // current top position of bubble
      if (bubbletop + bubbleHeight > window.innerHeight) {
        bubbletop = window.innerHeight - bubbleHeight - 10;
      }
      setBubbleTop(bubbletop);
    }
  }, [hoveredIndex]);

  const getArrowPosition = () => {
    if (hoveredIndex === null) return 20;

    const segmentPosition = getSegmentPositions()[hoveredIndex];
    if (!segmentPosition) return 20;
    const segmentCenter = segmentPosition.top + segmentPosition.height / 2 - 8;
    const arrowTop = segmentCenter - bubbleTop;

    return arrowTop;
  };

  // Update selected index when currentlyVisibleIndex changes
  useEffect(() => {
    if (currentlyVisibleIndex !== null) {
      setSelectedIndex(currentlyVisibleIndex);
    }
  }, [currentlyVisibleIndex]);

  return (
    // Sticky Minimap
    <div
      ref={minimapRef}
      className="left-50 fixed top-0 z-50 flex h-screen w-16 flex-col items-center"
    >
      {/* Minimap segments */}
      <div className="relative h-full w-12 overflow-hidden rounded-sm">
        {(() => {
          // Approximate container height
          const positions = getSegmentPositions();

          return Array.from({ length: minimapMessagePair.length }).map(
            (_, index) => {
              const isHovered = index === hoveredIndex;
              const position = positions[index];
              const messagePair = minimapMessagePair[index];

              return (
                <div
                  key={`minimap-segment-${messagePair?.user?._id || index}`}
                  className="absolute cursor-pointer rounded-full transition-all"
                  style={{
                    top: `${position?.top || 0}px`, // add fallback to 0 to avoid undefined error
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    scrollToMessagePair(index);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIndex(index);
                    }
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  aria-label={`Navigate to message ${index + 1}`}
                >
                  <div
                    className={`flex items-center justify-center ${addHitbox ? 'p-[15px] pl-[0px] pt-[0px]' : 'p-[5px] pl-[0px] pt-[0px]'}`}
                  >
                    <div
                      className={`transition-all duration-200 ${
                        isHovered && selectedIndex !== index
                          ? 'h-[4px] w-[16px] scale-100 rounded-full bg-primary-500 opacity-80'
                          : ''
                      } ${
                        selectedIndex === index
                          ? 'h-[4px] w-[16px] scale-100 rounded-full bg-primary-500 opacity-100 shadow-sm'
                          : ''
                      } ${
                        !isHovered && selectedIndex !== index
                          ? 'h-[4px] w-[8px] rounded-full bg-[#B9B9B9] opacity-80'
                          : ''
                      }`}
                    />
                  </div>
                </div>
              );
            },
          );
        })()}
      </div>
      {/* Tooltip outside the constrained container */}
      {hoveredIndex !== null && minimapMessagePair[hoveredIndex] && (
        <div
          ref={bubbleRef}
          className="absolute left-10 z-10 w-[436px] rounded-md bg-message-preview-minimap p-2 text-sm shadow-lg"
          // to position chat bubble in alignment with the map
          style={{
            top: `${bubbleTop}px`,
          }}
        >
          <div
            key={minimapMessagePair[hoveredIndex].user._id}
            className="mb-2 flex items-start gap-2"
          >
            <Avatar className="h-4 w-4 !border-0">
              <AvatarImage src={imageUrl} alt="user" />
              <AvatarFallback>
                <Icon.ProfileAvatar />
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center justify-center gap-1">
              {!minimapMessagePair[hoveredIndex].user.content && (
                <div
                  className={cn(
                    'mt-0 flex h-4 w-[1.3rem] items-center',
                    minimapMessagePair[hoveredIndex].user.files?.[0]
                      ?.file_type === 'audio' && 'w-[1rem]',
                  )}
                >
                  <div className="[&>*]:!mt-[-2px]">
                    {videoType[
                      minimapMessagePair[hoveredIndex].user.files?.[0]
                        ?.file_type || 'video'
                    ] || <Icon.File className="size-4 text-[#3090FB]" />}
                  </div>
                </div>
              )}
              <p className="max-w-sm truncate pr-4 text-[12px] text-text-paragraph">
                {minimapMessagePair[hoveredIndex].user?.content
                  ? minimapMessagePair[hoveredIndex].user?.content
                  : minimapMessagePair[hoveredIndex].user.files?.[0].file_name}
              </p>
            </div>
          </div>

          <div
            key={minimapMessagePair[hoveredIndex].assistant._id}
            className="flex items-start gap-2"
          >
            <img
              // src="src/assets/New_Salina_WebP.webp"
              src={SalinaLogo}
              alt="Salina"
              className="mt-1 h-4 w-4"
            />
            <ReactMarkdown
              className="line-clamp-2"
              children={minimapMessagePair[hoveredIndex].assistant.content}
              remarkPlugins={[remarkGfm]}
              components={markDownElements({
                customP: 'text-text-paragraph leading-[1.8] text-[12px] my-0',
                customA: 'mb-6 text-[.5rem] leading-[1.5rem] underline',
                customH1: 'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                customH2:
                  'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                customH3: 'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                customH4: 'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                customUl: 'list-disc mb-6 text-[.5rem] leading-[1.5rem]',
                customeOl: 'list-decimal mb-6 text-[.5rem] leading-[1.5rem]',
                customLi:
                  'line whitespace-wrap break-words text-[.5rem] leading-[1.5rem] ml-0 mt-0',
                customPre: 'scrollbar p-4',
              })}
            />
          </div>

          {/* User Messages */}
          {/* {messagePairs[hoveredIndex].user.map((msg) => (
            <div key={msg.id} className="mb-2 flex items-start gap-2">
              <Avatar className="h-4 w-4 !border-0">
                <AvatarImage src={imageUrl} alt="user" />
                <AvatarFallback>
                  <Icon.ProfileAvatar />
                </AvatarFallback>
              </Avatar>
              <div className="flex items-center justify-center gap-1">
                {!msg.message && (
                  <div
                    className={cn(
                      'mt-0 flex h-4 w-[1.3rem] items-center',
                      msg.file?.[0]?.file_type === 'audio' && 'w-[1rem]',
                    )}
                  >
                    <div className="[&>*]:!mt-[-2px]">
                      {videoType[msg.file?.[0]?.file_type || 'video'] || (
                        <Icon.File className="size-4 text-[#3090FB]" />
                      )}
                    </div>
                  </div>
                )}
                <p className="line-clamp-2 text-[12px] text-text-paragraph">
                  {msg.message ? msg.message : msg.file?.[0]?.file_name}
                </p>
              </div>
            </div>
          ))} */}

          {/* Assistant Messages */}
          {/* {messagePairs[hoveredIndex].assistant.map((msg) => (
            <div key={msg.id} className="flex items-start gap-2">
              <img
                // src="src/assets/New_Salina_WebP.webp"
                src={SalinaLogo}
                alt="Salina"
                className="mt-1 h-4 w-4"
              />
              <ReactMarkdown
                className="line-clamp-2"
                children={msg.message}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP: 'text-text-paragraph leading-[1.8] text-[12px] my-0',
                  customA: 'mb-6 text-[.5rem] leading-[1.5rem] underline',
                  customH1:
                    'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                  customH2:
                    'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                  customH3:
                    'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                  customH4:
                    'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                  customUl: 'list-disc mb-6 text-[.5rem] leading-[1.5rem]',
                  customeOl: 'list-decimal mb-6 text-[.5rem] leading-[1.5rem]',
                  customLi:
                    'line whitespace-wrap break-words text-[.5rem] leading-[1.5rem] ml-0 mt-0',
                  customPre: 'scrollbar p-4',
                })}
              />
            </div>
          ))} */}

          <div
            className="absolute left-0 -translate-x-full -translate-y-1/2"
            style={{
              top: `${getArrowPosition()}px`,
            }}
          >
            <div
              className="h-0 w-0 border-y-8 border-r-8 border-y-transparent border-r-message-preview-minimap"
              // style={{
              //   borderRightColor: 'rgb(var(--color-message-preview-minimap))',
              // }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatMinimap;
