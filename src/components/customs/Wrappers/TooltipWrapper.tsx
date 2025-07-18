import {
  Tooltip,
  TooltipContent,
  TooltipContentProps,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { PropsWithChildren } from 'react';

type Props = {
  content: string;
  contentClassname?: string;
  side?: 'left' | 'right' | 'top' | 'bottom';
  hidden?: boolean;
  disableTooltip?: boolean;
  tooltipTriggerClassname?: string;
  tooltipContentProps?: TooltipContentProps;
} & PropsWithChildren;

const TooltipWrapper = ({
  content,
  children,
  contentClassname,
  side,
  hidden,
  disableTooltip,
  tooltipTriggerClassname,
  tooltipContentProps,
}: Props) => {
  return (
    <TooltipProvider delayDuration={1}>
      <Tooltip>
        <TooltipTrigger
          className={cn('w-full', tooltipTriggerClassname, hidden && 'hidden')}
          asChild
        >
          {children}
        </TooltipTrigger>
        <TooltipContent
          side={side}
          className={cn('max-w-[250px]', disableTooltip && 'hidden')}
          {...tooltipContentProps}
        >
          <p className={cn('', contentClassname)}>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default TooltipWrapper;
