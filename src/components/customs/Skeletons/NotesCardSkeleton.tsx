import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const NotesCardSkeleton = () => {
  return (
    <SkeletonThemeProvider>
      <div className="flex min-h-[108px] w-auto flex-col items-start justify-between gap-3 rounded-md border border-stroke-card">
        <div className="w-full space-y-2 p-4 pb-0">
          <Skeleton height={16} width="40%" />
          <Skeleton height={16} width="100%" />
          <Skeleton height={16} width="100%" />
        </div>

        <div className="flex w-full items-center gap-2 border-t border-stroke-card p-2 px-4">
          <Skeleton circle width={24} height={24} />

          <div className="ml-auto w-[80px]">
            <Skeleton height={16} width="100%" />
          </div>
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default NotesCardSkeleton;
