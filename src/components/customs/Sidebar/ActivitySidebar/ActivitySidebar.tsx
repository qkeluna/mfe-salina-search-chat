/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { TimelineLayout } from '@/components/ui/timeline-layout';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { processDoneKeywords } from '@/lib/constants';
import { getActivityIcon, renderValue } from '@/lib/helpers/activityHelper';
import { containsKeywords } from '@/lib/helpers/boolHelpers';
import { getFqdn, getImageUrl } from '@/lib/helpers/getFqdn';
import {
  ActivityItem,
  FileItem,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { activityMetadataSchema } from '@/schema/bebot';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import ActivityCard from './ActivityCard';
import ActivityTrackerItem from './ActivityTrackerItem';
import ReferenceHoverCard from './ReferenceHoverCard';

interface Props {
  timelineData: ActivityItem[];
  sources?: {
    content: string;
    source: string;
    links: string;
    title: string;
    website_name: string;
  }[];
  activities?: Array<z.infer<typeof activityMetadataSchema>>;
  isPrevious: boolean;
  isLastMessage?: boolean;
  messages?: MessageType[];
  inChatHistory?: boolean;
  file?: FileItem[];
  isRequestPending?: boolean; // check until streaming is done
}

// custom data type for question data
interface QuestionData {
  main_question?: string;
  sub_questions?: string[];
  [key: string]: any;
}

const ActivitySidebar = ({
  timelineData,
  sources,
  activities,
  isPrevious,
  isLastMessage,
  messages,
  inChatHistory,
  file,
  isRequestPending,
}: Props) => {
  // States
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
    related_terms?: Array<Record<string, string[]>>;
    isFor: 'queries' | 'terms';
    activity_index?: number;
  }>({
    items: [],
    isFor: 'queries',
  });
  const [totalDuration, setTotalDuration] = useState(0);

  // Stores
  const { salinaToken } = useAuthStore();
  const { timers, setTimers, updateTimer } = useChatroomStore();
  const {
    isDoneGeneratingActivity,
    setIsDoneGeneratingActivity,
    chat,
    setActivityDuration,
    setSelectedSources,
  } = useChatStore([
    'isDoneGeneratingActivity',
    'setIsDoneGeneratingActivity',
    'chat',
    'setActivityDuration',
    'setSelectedSources',
  ]);
  const { setActiveIcon } = useMainStore(['setActiveIcon']);

  // Services
  const { updateActivityMetadata } = chatHistoryService();

  // Refs
  const lastUpdateTime = useRef(Date.now());
  const prevTimelineLength = useRef(timelineData.length);

  const isRelatedTermsData = (data: any) => {
    return Object.keys(data).includes('related_terms');
  };

  const isFunctionCallData = (data: any) => {
    return (
      'function_call' in data || 'inference' in data || 'model_used' in data
    );
  };

  // Processes elements from the provided data and generates an array of JSX elements.
  const processElements = (data: any, dataIndex: number) => {
    const elements: JSX.Element[] = [];

    if (typeof data === 'object' && 'files' in data) {
      return data.files.map((file: FileItem) => {
        return (
          <ActivityTrackerItem
            key={`data-${file.file_id}`}
            file={{
              file_name: file.file_name,
              file_type: file.file_type,
              file_id: file.file_id!,
              ...(file.score != null && { score: file.score }),
            }}
          />
        );
      });
    }

    Object.entries(data as unknown as QuestionData).forEach(([key, value]) => {
      if (
        key === 'main_question' &&
        (data as unknown as QuestionData).sub_questions?.includes(
          value as string,
        )
      ) {
        return;
      }

      const rendered = renderValue(value, key);
      if (rendered.elements) {
        elements.push(...rendered.elements);
      } else if (rendered.text) {
        elements.push(
          <ActivityTrackerItem
            key={`data-${key}`}
            query={{
              queryText: rendered.text,
              index: dataIndex,
            }}
          />,
        );
      }
    });

    return elements;
  };

  // Groups queries into items and related terms based on the data type
  const filterQueries = (data: any, allQueries: string[]) => {
    let items: string[] = [];
    let relatedTerms: string[] = [];

    if (isFunctionCallData(data)) {
      items = allQueries;
    } else if (isRelatedTermsData(data)) {
      items = allQueries.filter((text) => text.endsWith('?'));
      relatedTerms = allQueries.filter((text) => !text.endsWith('?'));
    } else {
      items = allQueries;
    }

    return { items, relatedTerms };
  };

  // Render avatar for source
  const renderSourceAvatar = (
    url: string,
    website_name: string,
    size = 'h-6 w-6',
  ) => {
    const baseUrl = `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${getFqdn(url)}&size=128`;

    return (
      <Avatar
        key={`source-avatar-${website_name}-${url}`}
        className={cn(size, '!border !border-stroke-card')}
      >
        <AvatarImage
          src={getImageUrl(baseUrl, salinaToken.access_token)}
          alt={website_name}
        />
        <AvatarFallback className="bg-background-main text-xs text-icon-main">
          {website_name?.charAt(0)?.toUpperCase() || '?'}
        </AvatarFallback>
      </Avatar>
    );
  };

  const activitiesData: ActivityItem[] = activities
    ? activities
        .map((activity, index) => {
          // get queries array
          const getQueries = activity.steps
            .filter((step) => 'queries' in step && Array.isArray(step.queries))
            .flatMap(
              (step) => (step as unknown as { queries: string[] }).queries,
            );

          // get related_terms array
          const getRelatedTerms = activity.steps
            .filter((step) => 'related_terms' in step && step.related_terms)
            .map((step) => step.related_terms);

          // get sources array
          const getSources = activity.steps
            .filter((step) => 'sources' in step && Array.isArray(step.sources))
            .flatMap(
              (step) =>
                (
                  step as unknown as {
                    sources: {
                      url: string;
                      website_name: string;
                      title: string;
                      content: string;
                    }[];
                  }
                ).sources,
            );

          // get all contents of data object
          const getData = activity.steps
            .filter((step) => 'data' in step && step.data)
            .map((step) => (step as unknown as { data: string }).data);

          return {
            id: index,
            title: activity.activity,
            description: (
              <div className="ml-4 mt-1 flex flex-col gap-1.5">
                {getSources && getSources.length > 0 && (
                  <>
                    <div className="flex flex-wrap gap-1">
                      {getSources.slice(0, 5).map((source) => {
                        const sourceDetails = sources?.find(
                          (src) => src.links === source.url,
                        );

                        return (
                          <ActivityTrackerItem
                            key={`source-${source.url}`}
                            source={sourceDetails}
                          />
                        );
                      })}
                    </div>

                    {getSources.length > 5 && (
                      <Button
                        variant="link"
                        size="sm"
                        className="m-0 ml-0.5 h-fit p-0 text-left text-xs text-text-paragraph"
                        onClick={() => {
                          setShowMiniSources(true);
                          setAllMiniSources(getSources);
                        }}
                      >
                        View all sources ({getSources.length})
                      </Button>
                    )}
                  </>
                )}

                {getQueries && getQueries.length > 0 && (
                  <>
                    <div className="flex flex-wrap gap-1">
                      {getQueries
                        .flat()
                        .slice(0, 2)
                        .map((query, queryIndex) => {
                          return (
                            <ActivityTrackerItem
                              key={`query-${queryIndex}`}
                              query={{ queryText: query, index: queryIndex }}
                            />
                          );
                        })}
                    </div>

                    {getQueries.flat().length > 0 && (
                      <Button
                        variant="link"
                        size="sm"
                        className="m-0 ml-0.5 h-fit p-0 text-left text-xs text-text-paragraph"
                        onClick={() => {
                          setShowMiniQueries(true);
                          setAllMiniQueries({
                            items: getQueries.flat(),
                            related_terms: getRelatedTerms,
                            isFor: 'terms',
                            activity_index: index,
                          });
                        }}
                      >
                        {getQueries.flat().length > 2 &&
                          `View all queries (${getQueries.flat().length})`}
                      </Button>
                    )}
                  </>
                )}

                {getData && getData.length > 0 && (
                  <div className="flex w-full flex-wrap gap-1">
                    {getData.map((data, dataIndex) => {
                      const elements = processElements(data, dataIndex);

                      return (
                        <div
                          key={`data-${dataIndex}`}
                          className="w-full text-xs font-normal"
                        >
                          {isRelatedTermsData(data)
                            ? elements.slice(0, 2)
                            : elements.slice(0, 1)}

                          {elements.length >
                            (isRelatedTermsData(data) ? 2 : 1) && (
                            <Button
                              variant="link"
                              size="sm"
                              className="m-0 ml-0.5 mt-2 h-fit p-0 text-left text-xs text-text-paragraph"
                              onClick={() => {
                                setShowMiniQueries(true);
                                const allQueries = elements.map(
                                  (element: any) =>
                                    element.props.query.queryText,
                                );
                                const { items } = filterQueries(
                                  data,
                                  allQueries,
                                );

                                setAllMiniQueries({
                                  items,
                                  isFor: 'queries',
                                });
                              }}
                            >
                              View all items
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ),
            icon: getActivityIcon(activity.activity, activities, index),
          };
        })
        .filter(
          (item, index, self) =>
            index === self.findIndex((t) => t.title === item.title),
        )
    : [];

  const getDisplayTime = (index: number) => {
    if (
      timelineData.length > 0 &&
      index === timelineData.length - 1 &&
      containsKeywords(timelineData[index].title, processDoneKeywords)
    ) {
      return totalDuration.toFixed(4);
    }
    return timers[index]?.toFixed(4) || '0.0000';
  };

  const handleUpdateActivityMetadata = async () => {
    if (!timelineData || !isDoneGeneratingActivity) return;

    const titleFromTimeline = new Set(timelineData.map((item) => item.title));

    const latestAssistantMessage = messages
      ?.filter((message) => message.type === 'assistant')
      .slice(-1)[0];

    if (latestAssistantMessage?.id !== '1') {
      const updatedActivities = latestAssistantMessage?.metadata?.activities
        .filter((activity) => titleFromTimeline.has(activity.activity))
        .map((activity, index) => {
          return {
            ...activity,
            duration: getDisplayTime(index),
          };
        });

      await updateActivityMetadata({
        metadata: {
          activities: updatedActivities || [],
        },
        chat_id: latestAssistantMessage?.id || '',
      });

      setIsDoneGeneratingActivity(false);

      if (chat?.refetch) {
        chat.refetch();
      }
    }
  };

  useEffect(() => {
    const difference = timelineData.length - timers.length;

    if (difference > 0) {
      setTimers([...timers, ...new Array(difference).fill(0)]);
    } else if (difference < 0) {
      setTimers(timers.slice(0, timelineData.length));
    }

    prevTimelineLength.current = timelineData.length;
    lastUpdateTime.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = (now - lastUpdateTime.current) / 1000;
      lastUpdateTime.current = now;

      let newTotalDuration = 0;

      timers.forEach((time, index) => {
        if (
          index === timers.length - 1 &&
          timelineData[index] &&
          !containsKeywords(
            timelineData[index].title.toLowerCase(),
            processDoneKeywords,
          )
        ) {
          updateTimer(index, time + delta);
          newTotalDuration += time + delta;
        } else {
          newTotalDuration += time;
        }
      });

      setActivityDuration(newTotalDuration.toFixed(2));

      if (
        timelineData.length > 0 &&
        containsKeywords(
          timelineData[timelineData.length - 1].title.toLowerCase(),
          processDoneKeywords,
        )
      ) {
        setTotalDuration(newTotalDuration);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [timelineData, timers, setTimers, updateTimer]);

  useEffect(() => {
    if (totalDuration > 0 && isDoneGeneratingActivity) {
      handleUpdateActivityMetadata();
    }
  }, [totalDuration, isDoneGeneratingActivity, messages]);

  return (
    <div
      className={cn(
        'scrollbar scrollbar-hide sticky top-0 my-6 w-[394px] space-y-4 overflow-y-auto bg-home-card px-6 py-10',
        isLastMessage && 'h-[calc(100vh-61px)]',
        inChatHistory && 'static h-fit w-full bg-transparent p-0',
      )}
    >
      <ActivityCard
        isRequestPending={isRequestPending}
        isLastMessage={isLastMessage}
        file={file}
        isInChatHistory={inChatHistory}
        type="tasks"
        headerTitle={
          <div className="flex items-center gap-2">
            <Icon.CheckCalendar />
            <span className="text-base font-semibold text-text-paragraph">
              Tasks
            </span>
          </div>
        }
        children={
          <div className="flex w-full flex-col">
            <TimelineLayout
              items={
                timelineData.length > 0 && !isPrevious
                  ? timelineData
                  : activitiesData
              }
              isTimeline={timelineData.length > 0 && !isPrevious}
              getDisplayTime={getDisplayTime}
              activities={activities}
              isInChatHistory={inChatHistory}
            />
          </div>
        }
      />

      {sources && sources.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2 overflow-x-auto">
            {sources.slice(0, 3).map((source, index) => (
              <ReferenceHoverCard
                key={`source-${index}`}
                content={{
                  title: source.title,
                  content: source.content,
                  websiteName: source.website_name,
                  href: source.links,
                }}
              >
                <div className="min-w-0 flex-1">
                  <ActivityTrackerItem source={source} isSourceCard />
                </div>
              </ReferenceHoverCard>
            ))}
          </div>

          {sources.length > 3 && (
            <Button
              variant="link"
              className="m-0 h-fit p-0 text-left hover:no-underline"
              onClick={() => {
                setActiveIcon(['sources']);
                setSelectedSources(sources);
              }}
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {sources.slice(0, 3).map((source, index) => (
                    <div key={`avatar-${index}`} className="relative">
                      {renderSourceAvatar(
                        source.links || '',
                        source.website_name || '',
                        'h-6 w-6',
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-xs text-text-paragraph hover:underline">
                  Sources ({sources.length})
                </span>
              </div>
            </Button>
          )}
        </div>
      )}

      <Dialog
        open={showMiniSources}
        onOpenChange={(e) => setShowMiniSources(e)}
      >
        <DialogContent className="gap-2 border-stroke-card">
          <DialogTitle>
            Sources
            {allMiniSources &&
              allMiniSources.length > 0 &&
              ` (${allMiniSources.length})`}
          </DialogTitle>
          {allMiniSources.length > 0 && (
            <div className="flex w-full flex-wrap gap-1">
              {allMiniSources.map((source) => {
                const sourceDetails = sources?.find(
                  (src) => src.links === source.url,
                );

                return (
                  <ActivityTrackerItem
                    key={`source-${source.url}`}
                    source={sourceDetails}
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
                  <div className="flex flex-col gap-1">
                    {allMiniQueries.items.flat().map((query, queryIndex) => (
                      <ActivityTrackerItem
                        key={`query-${queryIndex}`}
                        query={{ queryText: query, index: queryIndex }}
                        isMiniQuery
                        isModalOpen={showMiniQueries}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {allMiniQueries.related_terms &&
              allMiniQueries.related_terms.length > 0 && (
                <div>
                  <DialogTitle>
                    Related Terms (
                    {allMiniQueries.related_terms.reduce(
                      (total, relatedTermsObj) => {
                        return (
                          total +
                          Object.values(relatedTermsObj).reduce(
                            (groupTotal, terms) =>
                              groupTotal +
                              (Array.isArray(terms) ? terms.length : 0),
                            0,
                          )
                        );
                      },
                      0,
                    )}
                    )
                  </DialogTitle>
                  <div className="mt-2 flex flex-col gap-1 overflow-hidden">
                    {allMiniQueries.related_terms.map((relatedTermsObj) =>
                      Object.entries(relatedTermsObj).map(
                        ([groupKey, terms]) => {
                          const termArray = Array.isArray(terms) ? terms : [];
                          const concatenatedTerms = termArray.join(', ');

                          return (
                            <ActivityTrackerItem
                              key={groupKey}
                              query={{
                                queryText: concatenatedTerms,
                                index:
                                  parseInt(groupKey.replace('t', ''), 10) || 0,
                              }}
                              isMiniQuery
                              isModalOpen={showMiniQueries}
                            />
                          );
                        },
                      ),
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

export default ActivitySidebar;
