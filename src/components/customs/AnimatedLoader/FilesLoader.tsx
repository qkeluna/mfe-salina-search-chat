import { Skeleton } from '@/components/ui/skeleton';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';

type Props = {
  dataLength: number;
  isMasonry?: boolean;
  arrayIndex?: number;
  isListLayout?: boolean;
};

// type Props =
//   | { isMasonry: false; dataLength: number; arrayIndex: number }
//   | { isMasonry: true; dataLength: number };

const FilesLoader = ({
  dataLength,
  isMasonry,
  arrayIndex,
  isListLayout,
}: Props) => {
  return (
    <>
      {isMasonry && !isListLayout && (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 3,
            1080: 4,
            1980: 5,
          }}
        >
          <Masonry gutter="1rem" className="">
            {Array.from({ length: dataLength }).map((_, idx) => {
              return (
                <div
                  key={`myFiles-skeleton-key-${Math.random() + idx} `}
                  className="w-full"
                  style={{
                    height: `${Math.floor(Math.random() * 11) + 10}rem`,
                  }}
                >
                  <Skeleton className="w-full h-full rounded-md" />
                </div>
                // <div
                //   key={`myFiles-skeleton-key-${Math.random() + idx} `}
                //   className=" bg-red-500/0 flex flex-col"
                // >
                //   <div className="h-[7rem]">
                //     <Skeleton className="w-full h-full rounded-md" />
                //   </div>
                //   <div className="mt-3">
                //     <LearnComponentSkeleton
                //       skeletonNumber={Math.floor(Math.random() * 4) + 3}
                //       parentClassName="p-0 mt-auto space-y-3"
                //       skeletonClassName="m-0"
                //     />
                //   </div>
                // </div>
              );
            })}
          </Masonry>
        </ResponsiveMasonry>
      )}

      {!isMasonry && !isListLayout && (
        <div
          key={`myFiles-skeletonf-key-${Math.random() + arrayIndex!} `}
          className="w-full"
          style={{
            height: `${Math.floor(Math.random() * 11) + 10}rem`,
          }}
        >
          <Skeleton className="w-full h-full rounded-md" />
        </div>
      )}

      {isListLayout &&
        !isMasonry &&
        Array.from({ length: dataLength }).map((_, idx) => {
          return (
            <div
              key={`myFiles-skeleton-key-${Math.random() + idx} `}
              className="w-full h-[4rem]"
            >
              <Skeleton className="w-full h-full rounded-md" />
            </div>
          );
        })}
    </>
  );
};

export default FilesLoader;
