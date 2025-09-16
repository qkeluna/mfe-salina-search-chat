import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const PopularAgentCardSkeleton = ({ duration = 1 }: { duration?: number }) => {
  const [enableAnimation, setEnableAnimation] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEnableAnimation(true);
    }, duration * 100);

    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <SkeletonThemeProvider>
      <div className="flex w-full flex-col gap-1 rounded-md border border-stroke-card/20 bg-card-main px-5 py-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton
              circle
              width={24}
              height={24}
              enableAnimation={enableAnimation}
            />
            <Skeleton
              height={16}
              width={100}
              enableAnimation={enableAnimation}
            />
          </div>

          <div className="justify-end">
            <Skeleton
              circle
              width={16}
              height={16}
              enableAnimation={enableAnimation}
            />
          </div>
        </div>

        {/* Title and description */}
        <div className="ml-10 flex flex-col gap-1">
          <Skeleton
            height={16}
            width="100%"
            count={2}
            enableAnimation={enableAnimation}
          />
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default PopularAgentCardSkeleton;
