import Skeleton from 'react-loading-skeleton';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const ActiveNoteCardSkeleton = () => {
  const { pathname } = useLocation();
  const transcriptionroute = pathname.includes('transcriptions');
  const documentroute = pathname.includes('document');
  const chatroute = pathname.includes('chat');

  return (
    <SkeletonThemeProvider>
      <div
        className={cn(
          'flex h-[100vh] flex-col gap-10 px-40 pt-10 xl:px-60',
          (transcriptionroute || documentroute || chatroute) &&
            'flex flex-col px-0 xl:px-2',
        )}
      >
        <Skeleton height={48} width="100%" />
        <Skeleton height={80} width="100%" />
        <Skeleton height="100%" width="100%" />
      </div>
    </SkeletonThemeProvider>
  );
};

export default ActiveNoteCardSkeleton;
