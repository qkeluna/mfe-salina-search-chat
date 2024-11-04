import { Skeleton } from '@/components/ui/skeleton';

const PopularAgentCardSkeleton = () => {
  return (
    <div className="border-stroke-card bg-card-main w-auto rounded-md p-4 cursor-pointer flex flex-col items-start justify-start gap-3 border">
      <Skeleton progressAnimate className="h-12 w-12 rounded-full" />
      <div className="flex flex-col items-start justify-start gap-2 w-full">
        <Skeleton progressAnimate className="h-4 w-full" />
        <Skeleton progressAnimate className="h-4 w-full" />
      </div>
      <div className="flex items-center justify-between w-full gap-6">
        <Skeleton progressAnimate className="h-4 w-full" />
        <Skeleton progressAnimate className="h-4 w-full" />
      </div>
    </div>
  );
};

export default PopularAgentCardSkeleton;
