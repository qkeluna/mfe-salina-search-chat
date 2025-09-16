import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const ChatDashboardSkeleton = ({
  count = 4,
  isProject = false,
  duration = 1,
}: {
  count: number;
  isProject?: boolean;
  duration?: number;
}) => {
  const [enableAnimation, setEnableAnimation] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEnableAnimation(true);
    }, duration * 100);

    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <SkeletonThemeProvider>
      <div className="flex cursor-pointer flex-col rounded-md border border-stroke-card bg-card-main p-4">
        {/* Title */}
        <div className="flex items-center justify-between">
          <Skeleton height={16} width={180} enableAnimation={enableAnimation} />

          {isProject && (
            <Skeleton
              height={16}
              width={16}
              circle
              enableAnimation={enableAnimation}
            />
          )}
        </div>

        {/* Description */}
        <div className="my-2 w-full">
          <Skeleton
            height={16}
            width="100%"
            count={count}
            enableAnimation={enableAnimation}
          />
        </div>

        {/* Last opened and actions */}
        <div className="flex items-center justify-between">
          <Skeleton height={10} width={120} enableAnimation={enableAnimation} />

          {!isProject && (
            <Skeleton
              height={16}
              width={16}
              circle
              enableAnimation={enableAnimation}
            />
          )}
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default ChatDashboardSkeleton;
