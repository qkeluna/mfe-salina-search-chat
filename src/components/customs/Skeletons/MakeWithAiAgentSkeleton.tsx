import { Skeleton } from '@/components/ui/skeleton';

const MakeWithAiAgentSkeleton = () => {
  return (
    <div className="w-full bg-card-main rounded-md px-5 py-4 flex items-start justify-start gap-3 border border-hover-card">
      <Skeleton progressAnimate className="size-4 rounded-full" />
      <div className="flex flex-col items-start justify-evenly gap-1 w-full">
        <div className="flex flex-col items-start mb-4 w-full gap-2">
          <Skeleton progressAnimate className="h-4 w-full" />
          <Skeleton progressAnimate className="h-7 w-full" />
        </div>
      </div>
    </div>
  );
};

export default MakeWithAiAgentSkeleton;
