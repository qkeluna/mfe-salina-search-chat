import Icon from '@/assets/icons/Icon';
import { Icon as Iconify } from '@iconify/react';

interface ContentItems {
  key: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  disabled?: boolean;
}

export const CONTENT_ITEMS: Array<ContentItems> = [
  {
    key: 'salina',
    icon: <Icon.SalinaBot className="size-4" />,
    title: 'Salina Assistant',
    description: 'AI assistant for everyday tasks',
  },
  {
    key: 'any',
    icon: <Iconify icon="noto:globe-showing-americas" className="h-4 w-4" />,
    title: 'Web Search',
    description: `Search the internet for answers`,
  },
  {
    key: 'academic',
    icon: (
      <div className="flex h-[15px] w-[30px] items-center justify-center rounded-full">
        <Icon.Arxiv />
      </div>
    ),
    title: 'Arxiv',
    description: 'Find academic papers and research',
  },
  {
    key: 'reddit',
    icon: <Icon.RedditNew />,
    title: 'Reddit',
    description: `Browse discussions and communities`,
  },
  {
    key: 'youtube',
    icon: <Icon.YoutubeNew />,
    title: 'Youtube',
    description: 'Search for videos and content',
  },
  {
    key: 'wikipedia',
    icon: (
      <div className="flex h-4 w-4 items-center justify-center rounded-full">
        <Icon.WikipediaLogo className="size-full" />
      </div>
    ),
    title: 'Wikipedia',
    description: 'Look up facts and encyclopedic information',
  },
  // {
  //   key: 'tiktok',
  //   icon: (
  //     <div className="h-4 w-4 rounded-full  flex items-center justify-center">
  //       <Tiktok />
  //     </div>
  //   ),
  //   title: 'TikTok',
  //   description: 'Sparking trends and creativity in seconds',
  // },
];
