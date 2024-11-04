import { Skeleton } from '@/components/ui/skeleton';

const NotesCardSkeleton = () => {
  return (
    <div className="w-auto border rounded-md border-stroke-card cursor-pointer flex flex-col items-start justify-between gap-3 min-h-[108px] ">
      {/* <Skeleton className="h-12 w-12 rounded-full" /> */}
      <div className="flex flex-col items-start justify-start gap-2 w-full p-2">
        {/* <Skeleton className="h-4 w-full" /> */}
        <Skeleton progressAnimate className="h-4 w-full" />
        <Skeleton progressAnimate className="h-4 w-1/2" />
      </div>
      <div className="flex items-center justify-between w-full gap-2 border-t border-stroke-card p-2 ">
        <div className="flex items-center justify-between gap-2">
          <Skeleton progressAnimate className="h-6 w-6 rounded-full" />
          <Skeleton progressAnimate className="h-4 w-12" />
        </div>
        <Skeleton progressAnimate className="w-full h-4" />
      </div>
    </div>
  );
};

export default NotesCardSkeleton;
