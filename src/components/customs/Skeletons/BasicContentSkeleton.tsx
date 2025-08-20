import { cn } from '@/lib/utils';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const BasicContentSkeleton = ({ height = 4 }: { height: number }) => {
  return (
    <SkeletonThemeProvider>
      <div
        className={cn(
          'flex cursor-pointer flex-col justify-between rounded-md border border-stroke-card bg-card-main p-4',
          height && `h-[${height}px]`,
        )}
      >
        {/* Title */}
        <div className="flex items-center justify-between">
          <Skeleton height={16} width={180} />
        </div>

        {/* Last opened and actions */}
        <div className="flex items-center justify-between">
          <Skeleton height={10} width={120} />
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default BasicContentSkeleton;
