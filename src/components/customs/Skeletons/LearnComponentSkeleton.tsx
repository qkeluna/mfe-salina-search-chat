/* eslint-disable react/no-array-index-key */
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type LearnComponentSkeletonProps = {
  skeletonNumber: number;
  skeletonClassName?: string;
  parentClassName?: string;
};

const LearnComponentSkeleton = ({
  skeletonNumber,
  skeletonClassName,
  parentClassName,
}: LearnComponentSkeletonProps) => {
  return (
    <div className={cn('h-[100%] p-10', parentClassName)}>
      {Array.from({ length: skeletonNumber }).map((_, idx) => {
        return (
          <Skeleton
            key={`learn-skeleton-key-${Math.random() + idx}`}
            className={cn('h-4 mt-10', skeletonClassName)}
          />
        );
      })}
    </div>
  );
};

export default LearnComponentSkeleton;
