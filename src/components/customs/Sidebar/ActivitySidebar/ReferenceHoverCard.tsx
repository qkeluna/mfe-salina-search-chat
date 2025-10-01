import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { renderAvatar } from '@/lib/helpers/activityHelper';
import { HoverContentProps } from '@/lib/typings/IBebotChatHistory';
import { useAuthStore } from '@/zustand/stores/authStore';
import * as HoverCardPrimitive from '@radix-ui/react-hover-card';

const ReferenceHoverCard = ({
  children,
  content,
}: {
  children: React.ReactNode;
  content: HoverContentProps | null;
}) => {
  const { salinaToken } = useAuthStore();

  if (!content) return children;

  return (
    <div className="inline-block">
      <HoverCard openDelay={300} closeDelay={150}>
        <HoverCardTrigger>{children}</HoverCardTrigger>
        <HoverCardPrimitive.Portal>
          <HoverCardContent
            className="flex flex-col gap-2 border-none bg-popup-menu p-4 px-2"
            align="start"
          >
            <div className="flex flex-col gap-2 px-1">
              <h3 className="truncate text-sm font-bold leading-5">
                {content.title}
              </h3>

              {content.websiteName && (
                <div className="flex items-center gap-1">
                  {renderAvatar(
                    content.href || '',
                    content.websiteName,
                    salinaToken.access_token,
                  )}
                  <span className="text-xs font-normal">
                    {content.websiteName}
                  </span>
                </div>
              )}
            </div>

            <p className="scrollbar flex max-h-[120px] w-full flex-col overflow-y-auto">
              {content.content}
            </p>
          </HoverCardContent>
        </HoverCardPrimitive.Portal>
      </HoverCard>
    </div>
  );
};

export default ReferenceHoverCard;
