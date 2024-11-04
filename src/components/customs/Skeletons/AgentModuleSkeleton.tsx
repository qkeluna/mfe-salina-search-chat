import { Skeleton } from '@/components/ui/skeleton';

const AgentModuleSkeleton = () => {
  return (
    <div className="w-auto relative cursor-pointer flex flex-col items-start justify-start gap-3">
      <Skeleton progressAnimate className="h-12 w-12 rounded-full" />
      <div className="flex flex-col items-start justify-start gap-2 w-full">
        <Skeleton progressAnimate className="h-4 w-full" />
        <Skeleton progressAnimate className="h-4 w-full" />
      </div>
      <div className="flex items-center justify-between w-full gap-6">
        <Skeleton progressAnimate className="h-4 w-full" />
        <Skeleton progressAnimate className="h-4 w-full" />
      </div>
      <div className="flex flex-col items-center justify-between w-full gap-6 mt-10">
        <Skeleton progressAnimate className="h-8 w-full" />
      </div>
      <div className="flex flex-col items-center justify-between w-full gap-6 mt-16">
        <Skeleton progressAnimate className="h-10 w-full" />
        <Skeleton progressAnimate className="h-10 w-full" />
        <Skeleton progressAnimate className="h-10 w-full" />
        <Skeleton progressAnimate className="h-10 w-full" />
      </div>
    </div>
  );
};

export default AgentModuleSkeleton;
