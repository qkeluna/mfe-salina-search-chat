import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';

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
                  <SkeletonComponent height="100%" width="100%" />
                </div>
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
          <SkeletonComponent height="100%" width="100%" />
        </div>
      )}

      {isListLayout &&
        !isMasonry &&
        Array.from({ length: dataLength }).map((_, idx) => {
          return (
            <div
              key={`myFiles-skeleton-key-${Math.random() + idx} `}
              className="w-full"
            >
              <SkeletonComponent height={64} width="100%" />
            </div>
          );
        })}
    </>
  );
};

export default FilesLoader;
