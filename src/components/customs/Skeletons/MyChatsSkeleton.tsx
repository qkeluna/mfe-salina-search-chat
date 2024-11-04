import { Skeleton } from '@/components/ui/skeleton';

const MyChatsSkeleton = () => {
  return (
    <div className="w-full bg-red-500/0 h-full rounded-md px-5 py-4 cursor-pointer flex items-start justify-start gap-3 border border-stroke-card">
      <div className="flex flex-col h-full items-start justify-around gap-1 w-full">
        <div className="flex justify-between items-start mb-1 w-full gap-2">
          <Skeleton progressAnimate className="h-4 w-full" />
          <Skeleton
            progressAnimate
            className="aspect-square w-4 rounded-full"
          />
        </div>
        <div className="w-full">
          <Skeleton progressAnimate className="h-4 w-full" />
        </div>
        <div className="flex items-start justify-start w-full">
          <Skeleton progressAnimate className="h-4 w-full" />
          <Skeleton progressAnimate className="h-4 w-full" />
        </div>
      </div>
    </div>
  );
};

export default MyChatsSkeleton;
