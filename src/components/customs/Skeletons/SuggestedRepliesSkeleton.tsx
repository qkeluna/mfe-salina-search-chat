import { Skeleton } from '@/components/ui/skeleton';

const SuggestedRepliesSkeleton = () => {
  return (
    <div className="flex flex-col gap-2 my-4">
      <Skeleton className="h-6 w-1/2 mb-4" />

      <div className="flex flex-col items-start justify-evenly gap-2">
        <Skeleton className="h-8 w-[min(36rem,100%)]" />
        <Skeleton className="h-8 w-[min(36rem,100%)]" />
        <Skeleton className="h-8 w-[min(36rem,100%)]" />
        <Skeleton className="h-8 w-[min(36rem,100%)]" />
      </div>
    </div>
  );
};

export default SuggestedRepliesSkeleton;
