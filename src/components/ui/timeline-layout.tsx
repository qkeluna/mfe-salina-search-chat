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
  processGeneratingResponseKeywords,
} from '@/lib/constants';
import { containsKeywords } from '@/lib/helpers/boolHelpers';
import { z } from 'zod';
import { activityMetadataSchema } from '@/schema/bebot';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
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

  return (
    <Timeline className="w-full">
      {items.length > 0 &&
        items.map((item, index) => {
          const isFirstItem = index === 0;
          const isLastItem = index === items.length - 1;
          const isSecondLastItem = index === items.length - 2;

          const isProcessing =
            isLastItem &&
            !containsKeywords(
              item.title,
              processDoneKeywords,
              processGeneratingKeywords,
            );

          const isGeneratingReply =
            isSecondLastItem &&
            containsKeywords(item.title, processGeneratingResponseKeywords);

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
                    <span className="text-[#858585] text-xxs">
                      {getDisplayTime(index)}s
                    </span>
                  ) : (
                    <span className="text-[#858585] text-xxs">
                      {activities?.[index]?.duration ?? '0.00'}s
                    </span>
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
                        isInChatHistory && 'max-w-[500px]',
                      )}
                    >
                      {item.title}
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
