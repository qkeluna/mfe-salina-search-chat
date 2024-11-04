import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { scrapedLinkSchema } from '@/schema/bebot';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import SourceCard from '../../Chat/SourceCard';
import Heading from '../../Typography/Heading';

interface Props {
  scrapedLinks: Array<z.infer<typeof scrapedLinkSchema>>;
}

const ChatScrapedLinks = ({ scrapedLinks }: Props) => {
  const { setOpenSourceModal } = useMainStore(['setOpenSourceModal']);
  const { chat, setChat } = useChatStore(['chat', 'setChat']);
  return (
    <div className="my-4">
      <Heading className="font-semibold mb-4" level={6}>
        Sources
      </Heading>
      <div className="w-full grid grid-cols-3 gap-2">
        <Link
          to={scrapedLinks[0]?.links}
          target="_blank"
          title={scrapedLinks[0]?.title}
        >
          <SourceCard>
            <span className="text-xs leading-normal">
              {ellipseText(scrapedLinks[0]?.title, 25)}
            </span>
            <div className="flex flex-wrap items-center justify-start gap-1">
              <Avatar className="h-4 w-4 !border-0">
                <AvatarImage
                  asChild
                  src={`https://www.google.com/s2/favicons?sz=128&domain=${scrapedLinks[0]?.source}`}
                >
                  <img
                    src={`https://www.google.com/s2/favicons?sz=128&domain=${scrapedLinks[0]?.source}`}
                    alt=""
                  />
                </AvatarImage>
                <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                  {getInitials(scrapedLinks[0]?.source || '')}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs leading-normal">
                {ellipseText(toTitleCase(scrapedLinks[0]?.website_name), 8)} - 1
              </span>
            </div>
          </SourceCard>
        </Link>
        <Link
          to={scrapedLinks[1]?.links}
          target="_blank"
          title={scrapedLinks[1]?.title}
        >
          <SourceCard>
            <span className="text-xs leading-normal">
              {ellipseText(scrapedLinks[0]?.title, 25)}
            </span>
            <div className="flex flex-wrap items-center justify-start gap-1">
              <Avatar className="h-4 w-4 !border-0">
                <AvatarImage
                  asChild
                  src={`https://www.google.com/s2/favicons?sz=128&domain=${scrapedLinks[1]?.source}`}
                >
                  <img
                    src={`https://www.google.com/s2/favicons?sz=128&domain=${scrapedLinks[1]?.source}`}
                    alt=""
                  />
                </AvatarImage>
                <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                  {getInitials(scrapedLinks[1]?.source)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs leading-normal">
                {ellipseText(toTitleCase(scrapedLinks[1]?.website_name), 8)} - 2
              </span>
            </div>
          </SourceCard>
        </Link>

        <SourceCard
          onClick={() => {
            setChat({ ...chat, chatScrapedLinks: scrapedLinks.slice(2) });
            setOpenSourceModal(true);
          }}
        >
          <div className="flex flex-wrap items-center justify-evenly gap-2">
            {scrapedLinks?.slice(4)?.map((item: any) => (
              <Avatar
                key={`scrape-links${item.title}`}
                className="h-4 w-4 !border-0"
              >
                <AvatarImage
                  asChild
                  src={`https://www.google.com/s2/favicons?sz=128&domain=${item?.source}`}
                >
                  <img
                    src={`https://www.google.com/s2/favicons?sz=128&domain=${item?.source}`}
                    alt=""
                  />
                </AvatarImage>
                <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                  {getInitials(item?.source)}
                </AvatarFallback>
              </Avatar>
            ))}
          </div>
          <span className="text-xs">{`View ${
            scrapedLinks.slice(2).length
          } more`}</span>
        </SourceCard>
      </div>
    </div>
  );
};

export default ChatScrapedLinks;
