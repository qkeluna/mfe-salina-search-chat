/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { RedditNew, SalinaBot, YoutubeNew } from '@/assets/icons';
import Arxiv from '@/assets/icons/Arxiv';
import WikipediaLogo from '@/assets/icons/WikipediaLogo';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { PopoverClose } from '@radix-ui/react-popover';
import SubHeading from '../Typography/SubHeading';

interface ContentItems {
  key: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  disabled?: boolean;
}

const SearchContent = () => {
  const {
    setSelectedSearchSource,
    setSearchPopoverOpen,
    selectedSearchSource,
  } = useMainStore([
    'setSelectedSearchSource',
    'setSearchPopoverOpen',
    'selectedSearchSource',
  ]);
  const { payloads, setPayloads } = useChatStore(['payloads', 'setPayloads']);
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  const contentItems: Array<ContentItems> = [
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

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {contentItems.map((item) => (
        <PopoverClose asChild>
          <div
            className={`flex flex-col items-start justify-start gap-2 max-w-[145px] px-4 py-2 ${
              item.disabled
                ? 'cursor-not-allowed bg-home-card/40'
                : 'cursor-pointer hover:bg-home-card'
            } ${
              selectedSearchSource &&
              selectedSearchSource.key === item.key &&
              'bg-home-card'
            } rounded-md`}
            key={item.key}
            onClick={() => {
              if (!item.disabled) {
                setSelectedSearchSource(item);

                if (!pathname.includes('home')) {
                  setSearchParams(
                    (prev) => {
                      prev.set('source', `${item.key}`);
                      return prev;
                    },
                    { replace: true },
                  );
                }

                setSearchPopoverOpen(false);
                setPayloads({
                  ...payloads,
                  selected_focus: item.key,
                  is_ai_search: item.key !== 'salina',
                });
              }
            }}
          >
            {item.icon}
            <SubHeading level={5} className="font-semibold">
              {item.title}
            </SubHeading>
            <SubHeading level={6}>{item.description}</SubHeading>
          </div>
        </PopoverClose>
      ))}
    </div>
  );
};

export default SearchContent;
