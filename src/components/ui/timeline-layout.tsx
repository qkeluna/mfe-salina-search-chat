/* eslint-disable react/no-array-index-key */
import {
  Timeline,
  TimelineConnector,
  TimelineHeader,
  TimelineItem,
  TimelineTitle,
} from '@/components/ui/timeline';
import {
  processDoneKeywords,
  processGeneratingKeywords,
} from '@/lib/constants';
import { containsKeywords } from '@/lib/helpers/boolHelpers';
import { cn } from '@/lib/utils';
import { activityMetadataSchema } from '@/schema/bebot';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useRef, useState } from 'react';
import { GiThink } from 'react-icons/gi';
import { z } from 'zod';
import { AnimatedLoader } from '../customs/AnimatedLoader/AnimatedLoader';
import TooltipWrapper from '../customs/Wrappers/TooltipWrapper';

interface TimelineElement {
  id: number;
  title: string;
  date?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

interface TimelineLayoutProps {
  items: TimelineElement[]; // Replace any[] with the actual type of items.
  isTimeline?: boolean;
  getDisplayTime?: (elapsedTime: number) => string;
  activities?: Array<z.infer<typeof activityMetadataSchema>>;
  isInChatHistory?: boolean;
}

export const TimelineLayout = ({
  items,
  isTimeline,
  getDisplayTime,
  activities,
  isInChatHistory,
}: TimelineLayoutProps) => {
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [truncatedItems, setTruncatedItems] = useState<boolean[]>([]);

  const { isDoneGeneratingActivity } = useChatStore([
    'isDoneGeneratingActivity',
  ]);

  useEffect(() => {
    // Initialize the refs array with the correct length
    spanRefs.current = spanRefs.current.slice(0, items.length);

    // Check each item for truncation
    const truncated = items.map((_, index) => {
      const el = spanRefs.current[index];
      return el ? el.scrollWidth > el.clientWidth : false;
    });

    setTruncatedItems(truncated);
  }, [items]);

  const regex = /\[THINKING\]:\s*(.*)/s;

  return (
    <Timeline className="w-full">
      {items.length > 0 &&
        items.map((item, index) => {
          const isFirstItem = index === 0;
          const isLastItem = index === items.length - 1;
          const isSecondLastItem = index === items.length - 2;

          const match = item.title.match(regex);

          const isProcessing =
            isLastItem &&
            !containsKeywords(
              item.title,
              processDoneKeywords,
              processGeneratingKeywords,
            );

          const isGeneratingReply =
            isSecondLastItem &&
            containsKeywords(item.title, processGeneratingKeywords);

          return (
            <TimelineItem
              key={`timeline-item-${index}`}
              className="pb-0 w-full"
            >
              {isProcessing && !isFirstItem && (
                <AnimatedLoader
                  className="absolute left-[24px] -translate-x-1/2 text-[#32D291]"
                  height={18}
                  width={18}
                />
              )}

              {/* This is to hide connector when it contains a custom icon and it is processing */}
              {!isFirstItem &&
                !isProcessing &&
                !isLastItem &&
                !isGeneratingReply && <TimelineConnector />}

              <TimelineHeader
                key={`timeline-${index}`}
                style={{
                  marginBottom: 0,
                }}
                className={`w-full ${
                  processGeneratingKeywords.some((keyword) =>
                    item.title.includes(keyword),
                  ) && 'mt-0.5'
                }`}
              >
                {(isFirstItem || index >= items.length - 2) && (
                  <span className="size-4 -mt-1">{item.icon}</span>
                )}
                <TimelineTitle
                  className={cn(
                    'flex flex-col w-full',
                    !isProcessing &&
                      !(isFirstItem || index >= items.length - 2) &&
                      'ml-8',
                  )}
                >
                  {isTimeline && getDisplayTime ? (
                    <p
                      className={cn('text-[#858585] text-xxs', match && 'my-1')}
                    >
                      {match ? (
                        <p className="text-xs bg-hover-main text-text-paragraph w-fit rounded-md px-2 py-1 capitalize">
                          {isDoneGeneratingActivity
                            ? `Thought for ${getDisplayTime(index)}s`
                            : `Thinking ${getDisplayTime(index)}s`}
                        </p>
                      ) : (
                        getDisplayTime(index)
                      )}
                    </p>
                  ) : (
                    <p
                      className={cn('text-[#858585] text-xxs', match && 'my-1')}
                    >
                      {match ? (
                        <div className="text-[.6rem] bg-hover-main text-text-paragraph w-fit rounded-md px-2 py-1 flex items-center gap-1">
                          {/* <HiOutlineLightBulb className="size-3" />
                          <Sparkles className="size-3" />
                          <Sparkle className="size-3" />
                          <RiLightbulbFlashLine className="size-3" /> */}
                          <GiThink className="size-3" />

                          <p className="capitalize ">
                            Thought for{' '}
                            {activities?.[index]?.duration ?? '0.00'}s
                          </p>
                        </div>
                      ) : (
                        activities?.[index]?.duration ?? '0.00'
                      )}
                    </p>
                  )}

                  <TooltipWrapper
                    side="top"
                    content={item.title}
                    disableTooltip={!truncatedItems[index]}
                  >
                    <p
                      ref={(el) => {
                        spanRefs.current[index] = el;
                      }}
                      className={cn(
                        'truncate w-full text-xs max-w-[250px]',
                        isInChatHistory && 'max-w-none text-wrap',
                      )}
                    >
                      {match ? (
                        <div className="flex flex-col gap-2">
                          {/* <p className="text-xs bg-hover-main text-text-paragraph w-fit rounded-md px-2 py-1 capitalize">
                            Thinking
                          </p> */}
                          <p className="text-xs">
                            {match[1].replace(/\s*\[END OF THINKING\]/g, '')}
                          </p>
                        </div>
                      ) : (
                        item.title
                      )}
                    </p>
                  </TooltipWrapper>
                </TimelineTitle>
              </TimelineHeader>
              <div className={`text-xs ${isTimeline ? 'ml-8' : 'ml-4'}`}>
                {item.description && item.description}
              </div>
            </TimelineItem>
          );
        })}
    </Timeline>
  );
};
