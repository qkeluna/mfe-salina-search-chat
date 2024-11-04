import { Skeleton } from '@/components/ui/skeleton';

const AgentCardSkeleton = () => {
  return (
    <div className="w-full bg-input-and-foreground-main rounded-md px-5 py-4 cursor-pointer flex items-start justify-start gap-3 border">
      <Skeleton progressAnimate className="h-12 w-12 rounded-full" />
      <div className="flex flex-col items-start justify-evenly gap-1 w-full">
        <div className="flex flex-col items-start mb-1 w-full gap-2">
          <Skeleton progressAnimate className="h-4 w-[25%]" />
          <Skeleton progressAnimate className="h-4 w-full" />
        </div>
        <div className="flex items-center justify-start gap-3 w-full">
          <Skeleton progressAnimate className="h-4 w-[10%]" />
          <Skeleton progressAnimate className="h-4 w-[10%]" />
        </div>
      </div>
    </div>
  );
};

export default AgentCardSkeleton;
