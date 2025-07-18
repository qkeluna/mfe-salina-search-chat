// import { ellipseText } from '@/lib/helpers/ellipseText';
import { Button } from '@/components/ui';
import { markDownElements } from '@/hooks/useMarkDown';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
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
  const makewithairoute = pathname.includes('makewithai');
  const isInSentenceRoute = pathname.includes('/sentence');
  const { theme } = useTheme();

  return (
    <Button
      disabled={disabled}
      id={`${id}`}
      variant="outline"
      className={cn(
        'rounded-md w-[min(36rem,100%)] whitespace-normal h-fit text-left text-xs font-medium px-4 py-2 bg-background-main border border-stroke-card hover:bg-hover-main group',
        (makewithairoute || isInSentenceRoute) && 'w-full',
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          'flex justify-between items-center w-full gap-4 text-text-paragraph font-normal',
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
