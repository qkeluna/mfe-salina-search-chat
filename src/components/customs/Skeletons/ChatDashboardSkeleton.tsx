import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const ChatDashboardSkeleton = ({
  count = 4,
  isProject = false,
}: {
  count: number;
  isProject?: boolean;
}) => {
  return (
    <SkeletonThemeProvider>
      <div className="flex cursor-pointer flex-col rounded-md border border-stroke-card bg-card-main p-4">
        {/* Title */}
        <div className="flex items-center justify-between">
          <Skeleton height={16} width={180} />

          {isProject && <Skeleton height={16} width={16} circle />}
        </div>

        {/* Description */}
        <div className="my-2 w-full">
          <Skeleton height={16} width="100%" count={count} />
        </div>

        {/* Last opened and actions */}
        <div className="flex items-center justify-between">
          <Skeleton height={10} width={120} />

          {!isProject && <Skeleton height={16} width={16} circle />}
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default ChatDashboardSkeleton;
