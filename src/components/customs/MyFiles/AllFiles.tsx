/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
// import DocLoader from '@/assets/lottie-files/lottie-doc-loader.json';
// import { FileUpload, Link } from '@/components/customs/ChatWithVideo';
import { useFileServices } from '@/dataServices/bebot/getFiles';
import { FILES_LIMIT } from '@/lib/constants';
import { GetFilesPayload } from '@/lib/typings/IFile';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useSearchParams } from 'react-router-dom';
import FilesLoader from '../AnimatedLoader/FilesLoader';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import SingleFile from './SingleFile';

const AllFiles = () => {
  const [searchParams] = useSearchParams();

  const { setSingleFile, isListLayout, singleFile } = useFileStore();
  const { addMyFilesModalOpen } = useMyFilesStore();

  const activeSort = searchParams.get('sort');

  const fileNameSort = searchParams.get('query');
  const fileTypeSort = searchParams.get('type');

  const { getInifiniteFiles } = useFileServices();

  const {
    data: infiniteFiles,
    isLoading: getFilesLoading,
    isRefetching: isRefecthingFiles,
    hasNextPage: isFilehasNextPage,
    fetchNextPage: fetchFilesNextPage,
    refetch: refetchAllFiles,
    isFetchingNextPage,
  } = getInifiniteFiles({
    keyName: 'all_files_myfiles',
    payload: {
      page: 1,
      limit: FILES_LIMIT,
      sort:
        ((activeSort?.includes('name')
          ? `file-${activeSort}`
          : activeSort) as GetFilesPayload['sort']) || 'date-created-desc',
      platform: 'unified',
      file_name: fileNameSort!,
      file_type: fileTypeSort || 'all',
    },
  });

  // 'all_files_myfiles', {
  //   page: 1,
  //   limit: FILES_LIMIT,
  //   sort:
  //     ((activeSort?.includes('name')
  //       ? `file-${activeSort}`
  //       : activeSort) as GetFilesPayload['sort']) || 'date-created-desc',
  //   platform: 'unified',
  //   file_name: fileNameSort!,
  //   file_type: fileTypeSort || 'all',

  const getFilesData = useMemo(() => {
    if (!infiniteFiles) return [];

    const data = infiniteFiles.pages.flatMap((queryPage) => queryPage.data);

    return data;
  }, [infiniteFiles]);

  // const getNextFiles = useMemo(() => {
  //   const total = infiniteFiles?.pages[0].meta.pagination.total;
  //   const currentCount = getFilesData?.length;
  //   const perPage = infiniteFiles?.pages[0].meta.pagination.per_page;

  //   if (!total || !currentCount || !perPage) return 0;

  //   if (total - currentCount > perPage) return perPage;

  //   return total - currentCount;
  // }, [infiniteFiles]);

  const { ref: bottomRef, inView: bottomInview } = useInView({
    threshold: 0.5,
  });

  useEffect(() => {
    if (getFilesData?.length !== 0 && !singleFile.hasFiles) {
      setSingleFile({ hasFiles: true });
    }
  }, [getFilesData, singleFile.hasFiles]);

  useEffect(() => {
    if (isFilehasNextPage && bottomInview && !isFetchingNextPage) {
      fetchFilesNextPage();
    }
  }, [bottomInview]);

  useEffect(() => {
    setSingleFile({ refetch: refetchAllFiles });
  }, []);

  if (getFilesLoading || (isRefecthingFiles && !isFetchingNextPage)) {
    if (isListLayout) {
      return (
        <div className="space-y-2">
          <FilesLoader
            isListLayout
            dataLength={Math.min(
              getFilesData?.length || FILES_LIMIT,
              FILES_LIMIT,
            )}
          />
        </div>
      );
    }

    if (addMyFilesModalOpen) {
      return (
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 15 }, (_, index) => (
            <SkeletonComponent
              key={`skeleton-${index}`}
              height={240}
              width="100%"
            />
          ))}
        </div>
      );
    }
    return (
      <FilesLoader
        isMasonry
        dataLength={Math.min(getFilesData?.length || FILES_LIMIT, FILES_LIMIT)}
      />
    );
  }
  return (
    <div className="">
      {!getFilesData?.length && !getFilesLoading && !isRefecthingFiles && (
        <div className="flex h-[5rem] w-full items-center justify-center bg-red-500/0 text-text-paragraph">
          <p>No Available Files</p>
        </div>
      )}

      {!isListLayout && (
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
            {/* <div className="w-[100%] inline-block"></div> */}
            {getFilesData?.map((file, index) => {
              return (
                <div
                  ref={index === getFilesData.length - 5 ? bottomRef : null}
                  key={file._id}
                  className={cn(
                    'inline-block w-[100%]',
                    // flex-[1_1_auto] max-w-[20rem]
                    isListLayout && 'w-full',
                  )}
                  // className="w-full"
                >
                  <SingleFile
                    filesLenght={getFilesData.length}
                    refetch={isRefecthingFiles}
                    {...file}
                  />
                </div>
              );
            })}

            {isFetchingNextPage &&
              !addMyFilesModalOpen &&
              Array.from({ length: 5 }).map((_, idx) => {
                return (
                  <FilesLoader
                    key={`my-files-fetching-next-page-loader-${idx}`}
                    dataLength={5}
                    arrayIndex={idx}
                  />
                );
              })}
          </Masonry>
        </ResponsiveMasonry>
      )}

      {isListLayout && (
        <>
          {getFilesData?.map((file, index) => {
            return (
              <div
                ref={index === getFilesData.length - 1 ? bottomRef : null}
                key={file._id}
                className={cn(
                  'w-[100%]',
                  // flex-[1_1_auto] max-w-[20rem]
                  isListLayout && 'w-full',
                )}
                // className="w-full"
              >
                <SingleFile refetch={isRefecthingFiles} {...file} />
              </div>
            );
          })}

          {isFetchingNextPage && (
            <div
              // ref={bottomRef}
              className={cn('visible')} // isRefecthingFiles && 'visible'
            >
              <div className="space-y-2">
                <FilesLoader isListLayout dataLength={5} />
              </div>
            </div>
          )}
        </>
      )}
      {addMyFilesModalOpen && isFetchingNextPage && (
        <div className="mt-4 flex w-full gap-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonComponent
              key={`skeleton-${index}`}
              height={160}
              width="100%"
            />
          ))}
        </div>
      )}

      {!isFilehasNextPage && getFilesData.length !== 0 && (
        <p className="mt-4 text-center text-[.9rem] text-text-paragraph">{`You've reached the end. `}</p>
      )}

      {!isFetchingNextPage && (
        <div ref={bottomRef} className="invisible h-10">
          refetch at bottom my Files
        </div>
      )}
    </div>
  );
};

export default AllFiles;
