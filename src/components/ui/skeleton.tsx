import { cn } from '@/lib/utils';

type Props = {
  progressAnimate?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

const Skeleton = ({ className, progressAnimate, ...props }: Props) => {
  return (
    <div
      className={cn(
        'rounded-sm bg-[#E8E8E8] dark:bg-slate-50/10',
        progressAnimate ? 'progress-animation' : 'animate-pulse',
        className,
      )}
      {...props}
    />
  );
};

export { Skeleton };
