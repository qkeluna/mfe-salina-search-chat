import { Skeleton } from '@/components/ui/skeleton';

const SuggestedRepliesSkeleton = () => {
  return (
    <div className="my-4 flex flex-col gap-2">
      <Skeleton className="mb-4 h-6 w-1/2" />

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
