import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

const ActiveNoteCardSkeleton = () => {
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const documentroute = pathname.includes('document');
  const chatroute = pathname.includes('chat');
  return (
    <div
      className={cn(
        'xl:px-60 px-40 pt-10 gap-10 flex flex-col h-[100vh]',
        (makewithairoute || documentroute || chatroute) &&
          'xl:px-2 px-0 flex flex-col',
      )}
    >
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="flex-1  w-full" />
    </div>
  );
};

export default ActiveNoteCardSkeleton;
