import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const MyChatsSkeleton = ({
  className,
  delay = 100,
}: {
  className?: string;
  delay?: number;
}) => {
  return (
    <Skeleton
      className={cn('h-full w-full rounded-md', className)}
      style={{ animationDelay: `${delay}ms` }}
    />
  );
};

export default MyChatsSkeleton;
