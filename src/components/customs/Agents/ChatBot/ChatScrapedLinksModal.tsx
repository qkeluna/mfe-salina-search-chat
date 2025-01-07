/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import SourceCard from '@/components/customs/Chat/SourceCard';
import Heading from '@/components/customs/Typography/Heading';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import '@/styles/scrollbar.css';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Link } from 'react-router-dom';

const ChatScrapedLinksModal = () => {
  const { openSourceModal, setOpenSourceModal } = useMainStore([
    'openSourceModal',
    'setOpenSourceModal',
  ]);
  const { chat } = useChatStore(['chat']);
  return (
    <Dialog
      open={openSourceModal}
      onOpenChange={(open) => setOpenSourceModal(open)}
    >
      <DialogContent className="w-[35rem] max-h-[80vh] p-4 overflow-y-auto scrollbar">
        <div className="flex flex-col">
          <Heading className="font-semibold mb-4" level={6}>
            Sources
          </Heading>
          <div className="grid grid-cols-3 w-full gap-2">
            {chat.chatScrapedLinks &&
              chat.chatScrapedLinks.map((item, index) => (
                <Link to={item.links} target="_blank" title={item.title}>
                  <SourceCard>
                    <span className="text-xs leading-normal">
                      {ellipseText(item.title, 25)}
                    </span>
                    <div className="flex items-center justify-start gap-1">
                      <Avatar className="h-4 w-4 !border-0">
                        <AvatarImage
                          asChild
                          src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                        >
                          {item.source.includes('tiktok') ? (
                            <Icon.Tiktok width={16} height={16} />
                          ) : (
                            <img
                              src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                              alt=""
                            />
                          )}
                        </AvatarImage>
                        <AvatarFallback className="flex items-center justify-center bg-white w-full border">
                          {getInitials(item.source)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs leading-normal">
                        {ellipseText(toTitleCase(item.website_name), 8)} -{' '}
                        {index + 3}
                      </span>
                    </div>
                  </SourceCard>
                </Link>
              ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChatScrapedLinksModal;
