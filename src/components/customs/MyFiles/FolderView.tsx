/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { useFileServices } from '@/dataServices/bebot/getFiles';
import { GetFilesPayload } from '@/lib/typings/IFile';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useParams, useSearchParams } from 'react-router-dom';
import FilesLoader from '../AnimatedLoader/FilesLoader';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import SingleFile from './SingleFile';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';

const FolderView = () => {
  const { modalConfig } = useMainStore(['modalConfig']);
  const { getFolders } = useFolderService();
  const { folderIdPath } = useParams();
  const { setFolder, folder } = useFolderStore();
  const { setSingleFile, singleFile, isListLayout } = useFileStore();
  const { addMyFilesModalOpen } = useMyFilesStore();
  const { getInifiniteFiles } = useFileServices();
  const [searchParams] = useSearchParams();
  const activeSort: GetFilesPayload['sort'] =
    (searchParams.get('sort') as GetFilesPayload['sort']) ||
    'date-created-desc';
  const fileNameSort = searchParams.get('query');
  const fileTypeSort = searchParams.get('type');
  const folderId = searchParams.get('fid');
  const fid = addMyFilesModalOpen ? folderId : folderIdPath;

  const { ref: bottomRef, inView: bottomInview } = useInView({
    threshold: 0,
  });

  const {
    data: foldersData,
    refetch: singleFolderRefetch,
    isLoading: isFolderDataLoading,
  } = getFolders(
    {
      _id: fid!,
      limit: 1,
    },
    !!fid,
  );

  const {
    data: infiniteFiles,
    isLoading: getFilesLoading,
    isRefetching: isRefecthingFiles,
    hasNextPage: isFilehasNextPage,
    fetchNextPage: fetchFilesNextPage,
    refetch: refetchFilesInsideFolders,
    isFetchingNextPage,
  } = getInifiniteFiles({
    keyName: 'single_folder_files',
    payload: {
      folder_id: foldersData?.data[0]._id,
      page: 1,
      limit: 10,
      sort: activeSort || 'date-created-desc',
      platform: 'unified',
      file_name: fileNameSort!,
      file_type: fileTypeSort!,
    },
    isEnabled: !!foldersData?.data[0]._id,
    staleTime: 0,
  });

  const getFilesData = useMemo(() => {
    if (!infiniteFiles) return;

    const data = infiniteFiles.pages.flatMap((queryPage) => queryPage.data);

    return data;
  }, [infiniteFiles]);

  const getNextFiles = useMemo(() => {
    const total = infiniteFiles?.pages[0].metadata.pagination.total;
    const currentCount = getFilesData?.length;
    const perPage = infiniteFiles?.pages[0].metadata.pagination.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount >= perPage) return perPage;

    return total - currentCount || 10;
  }, [infiniteFiles]);

  useEffect(() => {
    if (isFilehasNextPage && bottomInview && !isRefecthingFiles) {
      fetchFilesNextPage();
    }
  }, [bottomInview]);

  useEffect(() => {
    setFolder({ refetch: singleFolderRefetch });
    setSingleFile({ refetch: refetchFilesInsideFolders });
  }, []);

  useEffect(() => {
    if (getFilesData?.length !== 0) {
      setSingleFile({ hasFiles: true });
      return;
    }

    setSingleFile({ hasFiles: false });
  }, [getFilesData]);

  useEffect(() => {
    setFolder({ folderName: foldersData?.data[0].folder_name! });
  }, [
    modalConfig.modalOpen,
    foldersData,
    singleFile.isOpenModal,
    folder.isOpenModal,
  ]);

  if (getFilesLoading || (isRefecthingFiles && !isFetchingNextPage)) {
    if (isListLayout) {
      return (
        <div className="space-y-2">
          <FilesLoader
            isListLayout
            dataLength={Math.min(getFilesData?.length || 15, 15)}
          />
        </div>
      );
    }

    if (addMyFilesModalOpen) {
      return (
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }, (_, index) => (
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
        dataLength={Math.min(getFilesData?.length || 15, 15)}
      />
    );
  }

  if (!getFilesData?.length && !isFolderDataLoading) {
    return (
      <div className="ltter flex h-[10rem] items-center justify-center bg-red-600/0 text-[1.1rem]">
        Empty Folder
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap">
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
                  <CardHoverWrapper
                    key={file._id}
                    className="w-full"
                    ref={index === getFilesData.length - 1 ? bottomRef : null}
                  >
                    <SingleFile
                      filesLenght={getFilesData.length}
                      refetch={isRefecthingFiles}
                      {...file}
                    />
                  </CardHoverWrapper>
                );
              })}

              {isFetchingNextPage &&
                Array.from({ length: getNextFiles }).map((_, idx) => {
                  return (
                    <FilesLoader
                      isMasonry={false}
                      dataLength={getNextFiles}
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
                className={cn('visible w-full')} // isRefecthingFiles && 'visible'
              >
                <div className="space-y-2">
                  <FilesLoader isListLayout dataLength={getNextFiles} />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div ref={bottomRef} className={cn('invisible')}>
        loader
      </div>
    </>
  );
};

export default FolderView;
