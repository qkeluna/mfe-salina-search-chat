/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unstable-nested-components */
import Icon from '@/assets/icons/Icon';
import CustomCode from '@/components/customs/CustomElements/CustomCode';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { getFqdn, getImageUrl } from '@/lib/helpers/getFqdn';
import { getInitials } from '@/lib/helpers/getInitials';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { SearchIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import { SourceCard } from './SourceCard';

interface ItemProps {
  query?: {
    queryText: string;
    index: number;
  };
  source?: {
    url?: string;
    source?: string;
    website_name?: string;
    title?: string;
    content?: string;
    links?: string;
  };
  isMiniQuery?: boolean;
  isModalOpen?: boolean;
  isSourceCard?: boolean;

  file?: {
    file_name: string;
    file_type: string;
    file_id: string;
    score?: string;
  };
}

const ActivityTrackerItem = ({
  query,
  source,
  isModalOpen,
  isSourceCard,
  file,
}: ItemProps) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [searchParams] = useSearchParams();
  const rid = searchParams.get('rid');

  const { salinaToken } = useAuthStore();

  const formatMarkdownText = (text: string) => {
    if (text.includes('"function_name"')) {
      const parts = text.split('```');
      const textArea = parts[0];

      // Check if parts[1] exists
      if (parts.length > 1 && parts[1]) {
        const codeBlock = parts[1].replace('json', '').trim();
        return `${textArea}\n\`\`\`json\n${codeBlock.trim()}\n\`\`\``;
      }

      try {
        JSON.parse(text);
        return `\`\`\`json\n${text}\n\`\`\``;
      } catch {
        return text;
      }
    }
    return text;
  };

  const renderMarkdown = () => {
    return (
      <ReactMarkdown
        children={formatMarkdownText(query?.queryText || '')}
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children, ...props }) => (
            <p className="text-xs font-normal text-text-paragraph" {...props}>
              {children}
            </p>
          ),
          code: ({ node, children, ...props }) => {
            const isInline =
              node &&
              node.position &&
              node.position.start.line === node.position.end.line;

            return (
              <CustomCode
                inline={isInline}
                chatId={rid || ''}
                className="scrollbar custom-code border-none bg-[#e7ebef]"
                {...props}
              >
                {children}
              </CustomCode>
            );
          },
          pre: ({ children, ...props }) => (
            <pre className="scrollbar my-2" {...props}>
              {children}
            </pre>
          ),
        }}
      />
    );
  };

  const renderAvatar = (url: string, website_name: string) => {
    const baseUrl = `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${getFqdn(url)}&size=128`;

    return (
      <Avatar
        key={`scrape-links-${website_name}-${url}`}
        className="h-4 w-4 !border-0"
      >
        <AvatarImage
          asChild
          src={getImageUrl(baseUrl, salinaToken.access_token)}
        >
          <img
            src={getImageUrl(baseUrl, salinaToken.access_token)}
            alt={`${website_name} favicon`}
          />
        </AvatarImage>
        <AvatarFallback className="flex w-full items-center justify-center border bg-background-main">
          {getInitials(website_name || '')}
        </AvatarFallback>
      </Avatar>
    );
  };

  const formatScore = (score: string): string => {
    if (score.includes('%')) {
      return score;
    }

    return `${score}%`;
  };

  const getScoreColor = (score: string): string => {
    const scoreAsNumber = parseFloat(score);

    if (scoreAsNumber > 70) return 'text-[#32D291]';
    if (scoreAsNumber >= 50) return 'text-[#FBCC42]';
    return 'text-[#E05044]';
  };

  useEffect(() => {
    if (isModalOpen) {
      setIsTruncated(false);
    } else if (textRef.current) {
      const { scrollHeight, clientHeight } = textRef.current;
      setIsTruncated(scrollHeight > clientHeight);
    }
  }, [query?.queryText, isModalOpen]);

  if (file) {
    return (
      <div className="flex w-full items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2 p-2">
          <div
            className={cn(
              'mt-0 flex h-4 w-[1.3rem] items-center',
              file.file_type === 'audio' && 'w-[1rem]',
            )}
          >
            <div className="[&>*]:!mt-0">
              {videoType[file.file_type || 'video'] || (
                <Icon.File className="size-4 text-[#3090FB]" />
              )}
            </div>
          </div>

          <p className="min-w-0 truncate">{file.file_name}</p>
        </div>

        {file.score && (
          <p
            className={cn(
              'shrink-0 px-2 text-xs font-normal',
              getScoreColor(file.score),
            )}
          >
            {formatScore(file.score)}
          </p>
        )}
      </div>
    );
  }

  if (query) {
    return (
      <Badge
        key={`query-${query.index}`}
        className={cn(
          'mt-1 w-full max-w-full rounded-md border-stroke-main hover:bg-hover-main/60',
          // isMiniQuery ? 'max-w-full' : 'max-w-[225px]',
        )}
        variant="outline"
      >
        <div className="flex w-full items-center gap-3">
          <SearchIcon
            size={16}
            className="flex-shrink-0 text-placeholder-dark"
          />

          {isTruncated ? (
            <HoverCard key={`query-p-${query.index}`}>
              <HoverCardTrigger>
                <p
                  ref={textRef}
                  className={cn(
                    'text-xs font-normal leading-[22px] text-text-paragraph',
                    !isModalOpen && 'line-clamp-3',
                  )}
                >
                  {query.queryText}
                </p>
              </HoverCardTrigger>
              <HoverCardContent className="flex flex-col gap-1">
                {renderMarkdown()}
              </HoverCardContent>
            </HoverCard>
          ) : (
            <div className="flex flex-col gap-4 overflow-x-auto">
              {renderMarkdown()}
            </div>
          )}
        </div>
      </Badge>
    );
  }

  if (source) {
    const url = source.links || source.url || '';

    if (isSourceCard) {
      return (
        <SourceCard
          children={
            <a
              className="flex w-full flex-col items-start justify-start gap-2"
              href={source.links}
              target="_blank"
              rel="noreferrer"
            >
              <span className="line-clamp-1 text-sm font-medium">
                {source.title}
              </span>
              <span className="flex items-center gap-1 text-xs font-normal">
                {renderAvatar(url, source.website_name || '')}
                {source.website_name}
              </span>
              <p className="line-clamp-2 w-full text-xs font-normal leading-[1.6]">
                {source.content}
              </p>
            </a>
          }
        />
      );
    }

    return (
      <HoverCard key={`scrape-links-${url}`}>
        <HoverCardTrigger>
          <Badge
            className="cursor-pointer rounded-full border-stroke-main hover:bg-hover-main/60"
            variant="outline"
            onClick={() => window.open(url, '_blank')}
          >
            {renderAvatar(url, source.website_name || '')}
            <span className="mx-1 text-xs font-normal">
              {source.website_name}
            </span>
          </Badge>
        </HoverCardTrigger>

        {source.title && source.content ? (
          <HoverCardContent className="flex flex-col gap-2 p-4">
            <h3 className="text-xs font-semibold leading-5">{source.title}</h3>
            <div className="flex items-center gap-1">
              {renderAvatar(url, source.website_name || '')}
              <span className="mx-1 text-xs font-normal">
                {source.website_name}
              </span>
            </div>
            <p className="line-clamp-6 text-xs leading-5">{source.content}</p>
          </HoverCardContent>
        ) : url && source.website_name && !source.title && !source.content ? (
          <HoverCardContent className="flex flex-col gap-2 p-4">
            <h3 className="text-xs font-semibold leading-5">
              {source.website_name}
            </h3>
            <div className="flex items-center gap-1">
              {renderAvatar(url, source.website_name || '')}
              <span className="mx-1 text-xs font-normal">
                {source.website_name}
              </span>
            </div>
            <p className="line-clamp-6 text-xs leading-5">{source.url}</p>
          </HoverCardContent>
        ) : null}
      </HoverCard>
    );
  }

  return null;
};

export default ActivityTrackerItem;
