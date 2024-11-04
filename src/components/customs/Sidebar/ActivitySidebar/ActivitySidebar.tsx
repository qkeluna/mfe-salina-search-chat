/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
import { CheckCalendar } from '@/assets/icons/CheckCalendar';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { TimelineLayout } from '@/components/ui/timeline-layout';
import { getInitials } from '@/lib/helpers/getInitials';
import { ActivityItem } from '@/lib/typings/IBebotChatHistory';
import { CheckCircledIcon, DashboardIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import { z } from 'zod';
import { activityMetadataSchema } from '@/schema/bebot';
import { AiIdea } from '@/assets/icons/AiIdea';
import { Badge } from '@/components/ui/badge';
import { getFqdn } from '@/lib/helpers/getFqdn';
import WebSearch from '@/assets/icons/WebSearch';
import { cn } from '@/lib/utils';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { SearchIcon } from 'lucide-react';
import ActivityCard from './ActivityCard';
import { SourceCard } from './SourceCard';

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
}

const ActivitySidebar = ({
  timelineData,
  sources,
  activities,
  isPrevious,
  isLastMessage,
}: Props) => {
  const [showSources, setShowSources] = useState(false);
  const [showMiniSources, setShowMiniSources] = useState(false);
  const [allMiniSources, setAllMiniSources] = useState<
    Array<{
      url: string;
      website_name: string;
    }>
  >([]);
  const [showMiniQueries, setShowMiniQueries] = useState<boolean>(false);
  const [allMiniQueries, setAllMiniQueries] = useState<string[][]>([]);

  const activitiesData: ActivityItem[] = activities
    ? activities
        .map((activity, index) => {
          const getQueries = activity.activity
            .toLowerCase()
            .includes('information sources')
            ? activity.steps.map((step) => step.queries).flat()
            : [];

          const getSources = activity.activity
            .toLowerCase()
            .includes('source materials')
            ? activity.steps.map((step) => step.sources).flat()
            : [];

          return {
            id: index,
            title: activity.activity,
            description: (
              <div className="flex flex-col gap-1.5 ml-4 mt-1">
                {getSources && getSources.length > 0 && (
                  <>
                    <div className="flex-wrap gap-1 flex">
                      {getSources.slice(0, 5).map((source) => {
                        const sourceDetails = sources?.find(
                          (src) => src.links === source.url
                        );

                        return (
                          <HoverCard key={`scrape-links-${source.url}`}>
                            <HoverCardTrigger>
                              <Badge
                                className="rounded-full w-fit cursor-pointer hover:bg-hover-main border-stroke-card"
                                variant="outline"
                                onClick={() =>
                                  window.open(source.url, '_blank')
                                }
                              >
                                <Avatar
                                  key={`scrape-links${source.website_name}`}
                                  className="h-4 w-4 !border-0"
                                >
                                  <AvatarImage
                                    asChild
                                    src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                      source?.url
                                    )}`}
                                  >
                                    <img
                                      src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                        source?.url
                                      )}`}
                                      alt=""
                                    />
                                  </AvatarImage>
                                  <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                                    {getInitials(source?.website_name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs font-normal mx-1">
                                  {source.website_name}
                                </span>
                              </Badge>
                            </HoverCardTrigger>
                            {sourceDetails ? (
                              <HoverCardContent className="flex flex-col gap-1">
                                <div className="flex items-center gap-1">
                                  <Avatar
                                    key={`scrape-links${sourceDetails.website_name}-${sourceDetails.title}`}
                                    className="h-4 w-4 !border-0"
                                  >
                                    <AvatarImage
                                      asChild
                                      src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                        sourceDetails?.links
                                      )}`}
                                    >
                                      <img
                                        src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                          sourceDetails?.links
                                        )}`}
                                        alt=""
                                      />
                                    </AvatarImage>
                                    <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                                      {getInitials(sourceDetails?.website_name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-xs font-normal mx-1">
                                    {source.website_name}
                                  </span>
                                </div>
                                <h3 className="text-sm font-semibold">
                                  {sourceDetails.title}
                                </h3>
                                <p className="text-xs line-clamp-6">
                                  {sourceDetails.content}
                                </p>
                              </HoverCardContent>
                            ) : null}
                          </HoverCard>
                        );
                      })}
                    </div>

                    <Button
                      variant="link"
                      size="sm"
                      className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
                      onClick={() => {
                        setShowMiniSources(true);
                        setAllMiniSources(getSources);
                      }}
                    >
                      View all sources
                    </Button>
                  </>
                )}

                {getQueries && getQueries.length > 0 && (
                  <>
                    <div className="flex-wrap gap-1 flex max-w-[218px]">
                      {getQueries.flatMap((queryGroup, groupIndex) =>
                        queryGroup.slice(0, 2).map((query, queryIndex) => (
                          <Badge
                            key={`query-${groupIndex}-${queryIndex}`}
                            className="rounded-md hover:bg-hover-main mt-1 border-stroke-card"
                            variant="outline"
                          >
                            <div className="flex items-center gap-3">
                              <SearchIcon
                                size={16}
                                className="text-[#7B7B80] flex-shrink-0"
                              />
                              <p className="text-xs font-normal">{query}</p>
                            </div>
                          </Badge>
                        ))
                      )}
                    </div>

                    <Button
                      variant="link"
                      size="sm"
                      className="text-left p-0 text-xs m-0 h-fit ml-0.5 text-text-paragraph"
                      onClick={() => {
                        setShowMiniQueries(true);
                        setAllMiniQueries(getQueries);
                      }}
                    >
                      View all queries
                    </Button>
                  </>
                )}
              </div>
            ),
            icon: activity.activity.includes('complete') ? (
              <CheckCircledIcon
                className="-ml-[4.5px] -mt-1"
                color="#32D291"
                height={26}
                width={26}
              />
            ) : activity.activity.includes('Generating your answer') ||
              activity.activity.includes('Generating answer') ? (
              <AiIdea className="-ml-[2px] size-[18px]" />
            ) : index === 0 ? (
              <WebSearch className="-ml-[4px] size-[18px]" />
            ) : undefined,
          };
        })
        .filter(
          (item, index, self) =>
            index === self.findIndex((t) => t.title === item.title)
        )
    : [];

  return (
    <div
      className={cn(
        'w-[394px] bg-home-card py-10 px-6 space-y-4 sticky top-0 overflow-y-auto scrollbar',
        isLastMessage && 'h-[calc(100vh-61px)]'
      )}
    >
      <ActivityCard
        // type="tasks"
        headerTitle={
          <div className="flex items-center gap-2">
            <CheckCalendar />
            <span className="font-semibold text-base text-text-paragraph">
              Tasks
            </span>
          </div>
        }
        children={
          <div className="flex flex-col ">
            <TimelineLayout
              items={
                timelineData.length > 0 && !isPrevious
                  ? timelineData
                  : activitiesData
              }
              isTimeline={timelineData.length > 0 && !isPrevious}
            />
          </div>
        }
        hasSources={!!(sources && sources.length > 0)}
      />
      {sources && sources.length > 0 && (
        <ActivityCard
          // type="sources"
          // hasSources
          headerTitle={
            <div className="flex items-center gap-2">
              <DashboardIcon height={22} width={22} />
              <span className="font-semibold text-base">Sources</span>
            </div>
          }
          children={
            <div className="flex flex-col my-4 gap-2 text-[#3E3E46]">
              <SourceCard
                key="source-001"
                children={
                  <a
                    href={sources[0].links}
                    target="_blank"
                    className="flex flex-col items-start justify-start gap-1 w-full"
                    rel="noreferrer"
                  >
                    <span className="text-sm font-semibold">
                      {sources[0].title}
                    </span>
                    <span className="font-medium text-xs flex items-center gap-1">
                      <Avatar
                        key={`scrape-links${sources[0].title}`}
                        className="h-4 w-4 !border-0"
                      >
                        <AvatarImage
                          asChild
                          src={`https://www.google.com/s2/favicons?sz=128&domain=${sources[0]?.source}`}
                        >
                          <img
                            src={`https://www.google.com/s2/favicons?sz=128&domain=${sources[0]?.source}`}
                            alt=""
                          />
                        </AvatarImage>
                        <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                          {getInitials(sources[0]?.source)}
                        </AvatarFallback>
                      </Avatar>
                      {sources[0].website_name}
                    </span>
                    <p className="line-clamp-4 text-xs w-full">
                      {sources[0].content}
                    </p>
                  </a>
                }
              />
              <SourceCard
                key="source-002"
                children={
                  <a
                    className="flex flex-col items-start justify-start gap-1 w-full"
                    href={sources[1].links}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="text-sm font-semibold">
                      {sources[1].title}
                    </span>
                    <span className="font-medium text-xs flex items-center gap-1">
                      <Avatar
                        key={`scrape-links${sources[1].title}`}
                        className="h-4 w-4 !border-0"
                      >
                        <AvatarImage
                          asChild
                          src={`https://www.google.com/s2/favicons?sz=128&domain=${sources[1]?.source}`}
                        >
                          <img
                            src={`https://www.google.com/s2/favicons?sz=128&domain=${sources[1]?.source}`}
                            alt=""
                          />
                        </AvatarImage>
                        <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                          {getInitials(sources[1]?.source)}
                        </AvatarFallback>
                      </Avatar>
                      {sources[1].website_name}
                    </span>
                    <p className="line-clamp-4 text-xs w-full">
                      {sources[1].content}
                    </p>
                  </a>
                }
              />
              <Button
                variant="link"
                className="text-left p-0 text-xs m-0 h-fit text-text-paragraph"
                onClick={() => setShowSources(true)}
              >
                View all sources
              </Button>
            </div>
          }
        />
      )}

      <Dialog open={showSources} onOpenChange={(e) => setShowSources(e)}>
        <DialogContent className="overflow-y-auto scrollbar h-[80dvh] text-text-paragraph border-stroke-card">
          <DialogTitle>Sources</DialogTitle>
          {sources &&
            sources.length > 0 &&
            sources.map((source, index) => (
              <SourceCard
                key={`source-${index}`}
                children={
                  <a
                    className="flex flex-col items-start justify-start gap-1"
                    href={source.links}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="text-sm font-semibold">
                      {source.title}
                    </span>
                    <span className="font-medium text-xs flex items-center gap-1">
                      <Avatar
                        key={`scrape-links${source.title}`}
                        className="h-4 w-4 !border-0"
                      >
                        <AvatarImage
                          asChild
                          src={`https://www.google.com/s2/favicons?sz=128&domain=${source?.source}`}
                        >
                          <img
                            src={`https://www.google.com/s2/favicons?sz=128&domain=${source?.source}`}
                            alt=""
                          />
                        </AvatarImage>
                        <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                          {getInitials(source?.source)}
                        </AvatarFallback>
                      </Avatar>
                      {source.website_name}
                    </span>
                    <p className="line-clamp-4 text-xs">{source.content}</p>
                  </a>
                }
              />
            ))}
        </DialogContent>
      </Dialog>

      <Dialog
        open={showMiniSources}
        onOpenChange={(e) => setShowMiniSources(e)}
      >
        <DialogContent className="border-stroke-card">
          <DialogTitle>Sources</DialogTitle>
          {allMiniSources.length > 0 && (
            <div className=" gap-2">
              {allMiniSources.map((source) => {
                const sourceDetails = sources?.find(
                  (src) => src.links === source.url
                );

                return (
                  <HoverCard key={`scrape-links-${source.url}`}>
                    <HoverCardTrigger>
                      <Badge
                        className="rounded-full m-1 cursor-pointer hover:bg-hover-mai border-stroke-card"
                        variant="outline"
                        key={source.url}
                        onClick={() => window.open(source.url, '_blank')}
                      >
                        <Avatar
                          key={`scrape-links${source.website_name}`}
                          className="h-4 w-4 !border-0"
                        >
                          <AvatarImage
                            asChild
                            src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                              source?.url
                            )}`}
                          >
                            <img
                              src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                source?.url
                              )}`}
                              alt=""
                            />
                          </AvatarImage>
                          <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                            {getInitials(source?.website_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-normal mx-1">
                          {source.website_name}
                        </span>
                      </Badge>
                    </HoverCardTrigger>
                    {sourceDetails ? (
                      <HoverCardContent className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Avatar
                            key={`scrape-links${sourceDetails.website_name}-${sourceDetails.title}`}
                            className="h-4 w-4 !border-0"
                          >
                            <AvatarImage
                              asChild
                              src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                sourceDetails?.links
                              )}`}
                            >
                              <img
                                src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(
                                  sourceDetails?.links
                                )}`}
                                alt=""
                              />
                            </AvatarImage>
                            <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                              {getInitials(sourceDetails?.website_name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-normal mx-1">
                            {source.website_name}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold">
                          {sourceDetails.title}
                        </h3>
                        <p className="text-xs line-clamp-6">
                          {sourceDetails.content}
                        </p>
                      </HoverCardContent>
                    ) : null}
                  </HoverCard>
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
          <DialogTitle>Queries</DialogTitle>
          {allMiniQueries.length > 0 && (
            <div className="gap-2">
              {allMiniQueries.flatMap((queryGroup, groupIndex) =>
                queryGroup.map((query, queryIndex) => (
                  <Badge
                    key={`query-${groupIndex}-${queryIndex}`}
                    className="rounded-md hover:bg-hover-main my-1 border-stroke-card"
                    variant="outline"
                  >
                    <div className="flex items-center gap-3">
                      <SearchIcon
                        size={16}
                        className="text-[#7B7B80] flex-shrink-0"
                      />
                      <p className="text-xs font-normal">{query}</p>
                    </div>
                  </Badge>
                ))
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ActivitySidebar;
