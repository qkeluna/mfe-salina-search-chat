import { RedditNew, SalinaBot, YoutubeNew } from '@/assets/icons';
import Arxiv from '@/assets/icons/Arxiv';
import WikipediaLogo from '@/assets/icons/WikipediaLogo';
import { Icon } from '@iconify/react';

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
    icon: <SalinaBot className="size-4" />,
    title: 'Salina Assistant',
    description: 'General-purpose assistant bot',
  },
  {
    key: 'any',
    icon: <Icon icon="noto:globe-showing-americas" className="h-4 w-4" />,
    title: 'Web Search',
    description: `Uncover the web's secrets`,
  },
  {
    key: 'academic',
    icon: (
      <div className="h-[15px] w-[30px] rounded-full flex items-center justify-center">
        <Arxiv />
      </div>
    ),
    title: 'Arxiv',
    description: 'Dive into the future of research',
  },
  {
    key: 'reddit',
    icon: <RedditNew />,
    title: 'Reddit',
    description: `Explore the internet's heartbeat`,
  },
  {
    key: 'youtube',
    icon: <YoutubeNew />,
    title: 'Youtube',
    description: 'Embark on a visual journey',
  },
  {
    key: 'wikipedia',
    icon: (
      <div className="h-4 w-4 rounded-full  flex items-center justify-center">
        <WikipediaLogo className="size-full" />
      </div>
    ),
    title: 'Wikipedia',
    description: 'Unleash the power of brevity',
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
