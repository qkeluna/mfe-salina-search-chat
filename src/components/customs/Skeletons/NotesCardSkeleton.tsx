import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const NotesCardSkeleton = ({ duration = 1 }: { duration: number }) => {
  const [enableAnimation, setEnableAnimation] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEnableAnimation(true);
    }, duration * 100);

    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <SkeletonThemeProvider>
      <div className="flex min-h-[108px] w-auto flex-col items-start justify-between gap-3 rounded-md bg-single-file">
        <div className="w-full space-y-2 p-4 pb-0">
          <Skeleton height={16} width="40%" enableAnimation={enableAnimation} />
          <Skeleton
            height={16}
            width="100%"
            enableAnimation={enableAnimation}
          />
          <Skeleton
            height={16}
            width="100%"
            enableAnimation={enableAnimation}
          />
        </div>

        <div className="flex w-full items-center gap-2 p-2 px-4">
          <Skeleton
            circle
            width={24}
            height={24}
            enableAnimation={enableAnimation}
          />

          <div className="ml-auto w-[80px]">
            <Skeleton
              height={16}
              width="100%"
              enableAnimation={enableAnimation}
            />
          </div>
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default NotesCardSkeleton;
