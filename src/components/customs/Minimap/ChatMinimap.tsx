import Icon from '@/assets/icons/Icon';
import SalinaLogo from '@/assets/New_Salina_WebP.webp';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { markDownElements } from '@/hooks/useMarkDown';
import { getUserAvatar } from '@/lib/helpers/getUserAvatar';
import { videoType } from '@/lib/static/videoType';
import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type ChatMinimapProps = {
  messagesCount: number;
  messagePairs: {
    user: MessageType[];
    assistant: MessageType[];
  }[];
  onSelectMessage: (index: number) => void;
  currentlyVisibleIndex: number | null;
  messageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  chatContainerRef?: React.RefObject<HTMLDivElement>;
};

const ChatMinimap = ({
  messagesCount,
  messagePairs,
  onSelectMessage,
  currentlyVisibleIndex,
  messageRefs,
  chatContainerRef,
}: ChatMinimapProps) => {
  const { setHighlightedMessagePairIndex } = useChatroomStore();
  const { user, salinaToken } = useAuthStore();

  const minimapRef = useRef<HTMLDivElement | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [containerHeight, setContainerHeight] = useState(0);

  const totalMessages = messagesCount;

  const [bubbleTop, setBubbleTop] = useState(0);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [addHitbox, setAddHitbox] = useState(true);

  const imageUrl = useMemo(() => {
    return getUserAvatar(user.profile_image, salinaToken.access_token);
  }, [user.profile_image, salinaToken.access_token]);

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
    const segmentHeight = 15; // Fixed small height for all segments
    const topMargin = 65;
    const bottomMargin = 25;
    const availableHeight = containerHeight - topMargin - bottomMargin;
    const positions = [];

    const messagePairHeights = [];
    let totalContentHeight = 0;

    for (let i = 0; i < totalMessages; i += 1) {
      const ref = messageRefs.current[i];
      if (ref) {
        const height = ref.offsetHeight;
        messagePairHeights.push(height);
        totalContentHeight += height;
      } else {
        messagePairHeights.push(100);
        totalContentHeight += 100;
      }
    }

    // Calculate proportional positions based on cumulative heights
    for (let i = 0; i < totalMessages; i += 1) {
      let cumulativeHeight = messageRefs.current[i]?.offsetTop || 0;
      const proportionalPosition =
        totalContentHeight > 0
          ? (cumulativeHeight / totalContentHeight) * availableHeight
          : (i / (totalMessages - 1)) * availableHeight;

      positions.push({
        top: topMargin + proportionalPosition,
        height: segmentHeight,
      });

      cumulativeHeight += messagePairHeights[i];
    }
    return positions;
  };

  const withoutScrollbar = () => {
    const segmentHeight = 15;
    const divPadding = 25; // due to div padding + 5 to center
    const positions = [];
    for (let i = 0; i < totalMessages; i += 1) {
      positions.push({
        top: divPadding + (messageRefs.current[i]?.offsetTop || 50),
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

    if (isPageScrollable) {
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
      className="left-50 fixed top-0 z-50 flex hidden h-screen w-16 flex-col items-center"
    >
      {/* Minimap segments */}
      <div className="relative h-full w-12 overflow-hidden rounded-sm">
        {(() => {
          // Approximate container height
          const positions = getSegmentPositions();

          return Array.from({ length: messagesCount }).map((_, index) => {
            const isHovered = index === hoveredIndex;
            const position = positions[index];
            const messagePair = messagePairs[index];

            return (
              <div
                key={`minimap-segment-${messagePair?.user[0]?.id || index}`}
                className="absolute cursor-pointer rounded-full transition-all"
                style={{
                  top: `${position.top}px`,
                }}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onSelectMessage(index);
                  // Trigger highlighting for 1 second
                  setHighlightedMessagePairIndex(index);
                  setTimeout(() => {
                    setHighlightedMessagePairIndex(null);
                  }, 1000);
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
                  className={`flex items-center justify-center ${addHitbox ? 'p-[15px] pl-[0px] pt-[0px]' : ''}`}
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
          });
        })()}
      </div>
      {/* Tooltip outside the constrained container */}
      {hoveredIndex !== null && messagePairs[hoveredIndex] && (
        <div
          ref={bubbleRef}
          className="absolute left-10 z-10 w-[436px] rounded-md bg-message-preview-minimap p-2 text-sm shadow-lg"
          // to position chat bubble in alignment with the map
          style={{
            top: `${bubbleTop}px`,
          }}
        >
          {/* User Messages */}
          {messagePairs[hoveredIndex].user.map((msg) => (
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
          ))}

          {/* Assistant Messages */}
          {messagePairs[hoveredIndex].assistant.map((msg) => (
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
          ))}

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
