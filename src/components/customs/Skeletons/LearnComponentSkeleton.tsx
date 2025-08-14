/* eslint-disable react/no-array-index-key */
import { cn } from '@/lib/utils';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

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
    <SkeletonThemeProvider>
      <div className={cn('h-[100%] p-10', parentClassName)}>
        {Array.from({ length: skeletonNumber }).map((_, idx) => {
          return (
            <Skeleton
              key={`learn-skeleton-key-${Math.random() + idx}`}
              className={cn('mt-10', skeletonClassName)}
              height={24}
              width="100%"
            />
          );
        })}
      </div>
    </SkeletonThemeProvider>
  );
};

export default LearnComponentSkeleton;
