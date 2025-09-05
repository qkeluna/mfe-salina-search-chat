// import { ellipseText } from '@/lib/helpers/ellipseText';
import { Button } from '@/components/ui';
import { markDownElements } from '@/hooks/useMarkDown';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Icon } from '@iconify/react';
import ReactMarkdown from 'react-markdown';
import { useLocation } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

interface Props {
  item: string;
  id: string;
  onClick: () => void;
  disabled?: boolean;
}
const AnimatedButton = ({ item, onClick, id, disabled }: Props) => {
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes(
    MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA,
  );
  const isInSentenceRoute = pathname.includes('/sentence');
  const { theme } = useTheme();

  return (
    <Button
      disabled={disabled}
      id={`${id}`}
      variant="outline"
      className={cn(
        'group h-fit w-[min(36rem,100%)] whitespace-normal rounded-md border border-stroke-card bg-background-main px-4 py-2 text-left text-xs font-medium hover:bg-hover-main',
        (makewithairoute || isInSentenceRoute) && 'w-full',
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          'flex w-full items-center justify-between gap-4 font-normal text-text-paragraph',
          theme === 'light' && 'text-[#333333] hover:text-text-paragraph',
        )}
      >
        <ReactMarkdown
          children={item}
          remarkPlugins={[remarkGfm]}
          components={markDownElements({
            customP: 'my-0 break-words text-xs text-text-paragraph',
          })}
        />

        <Icon
          icon="fluent:send-24-filled"
          className="h-4 w-4 flex-shrink-0 text-stroke-card group-hover:text-icon-main"
        />
      </div>
    </Button>
  );
};

export default AnimatedButton;
