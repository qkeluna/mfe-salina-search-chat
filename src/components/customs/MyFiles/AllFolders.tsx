/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { useEffect, useMemo, useState } from 'react';
import { useFolderStore } from '@/zustand/stores/folderStore';
// import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'react-router-dom';
import { FolderType, FoldersSort } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { FOLDERS_LIMIT } from '@/lib/constants';
import { motion } from 'framer-motion';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import SingleFolder from './SingleFolder';
// import DeleteModal from './DeleteModal';

type AllFoldersType = {
  folderType?: FolderType;
  isModal?: boolean;
};

const AllFolders = ({ folderType, isModal }: AllFoldersType) => {
  const { getInfiniteFolders } = useFolderService();
  const { setFolder, folder } = useFolderStore();

  const [searchParams] = useSearchParams();
  const activeSort = searchParams.get('sort');
  const activeSortType = searchParams.get('type');
  const query = searchParams.get('query');

  const [isShowless, setIsShowless] = useState(false);
  const [totalFolders, setTotalFolders] = useState(0);

  const {
    data: getAllFolders,
    refetch: refetchFolders,
    isRefetching: isRefechingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
    isLoading: isLoadingFolders,
    isFetchingNextPage,
    // hasPreviousPage,
    // fetchPreviousPage,
  } = getInfiniteFolders(
    {
      folder_type: folderType,
      limit: FOLDERS_LIMIT,
      folder_name: activeSortType! === 'folders' ? query! : '',
      page: 1,
      folder_sort:
        ((activeSort?.includes('name')
          ? `folder-${activeSort}`
          : activeSort) as FoldersSort) || 'date-created-desc',
    },
    true,
    'myFiles_infiniteFolders'
  );

  // const { ref: bottomRef, inView: bottomInview } = useInView({
  //   threshold: 0,
  // });

  const getFolderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      // if (isShowless) {
      //   return data.slice(0, FOLDERS_LIMIT);
      // }

      return data?.sort((a, b) => {
        const date1 = new Date(a.date_updated!).getTime();
        const date2 = new Date(b.date_updated!).getTime();

        return date2 - date1;
      });
    }
    return [];
  }, [getAllFolders]);

  const getNextFolderNumber = useMemo(() => {
    const total = getAllFolders?.pages[0].meta.pagination.total;
    const currentCount = getFolderData.length;
    const perPage = getAllFolders?.pages[0].meta.pagination.per_page;

    if (!total || !currentCount || !perPage) return 0;

    if (total - currentCount > perPage) return perPage;

    return total - currentCount;
  }, [getAllFolders]);

  const handleNextPage = () => {
    setIsShowless(true);
    if (hasNextPageFolders) {
      fetchNextPageFolders();
    }
  };

  useEffect(() => {
    const count = getAllFolders?.pages?.[0].meta?.pagination?.total;

    if (count) {
      setTotalFolders(count);
    }
    if (getAllFolders?.pages[0].data.length && !folder.hasFolders) {
      setFolder({ hasFolders: true });
    }
  }, [getAllFolders, folder.hasFolders]);

  useEffect(() => {
    setFolder({ refetch: refetchFolders });
  }, []);

  if (isLoadingFolders || (isRefechingFolders && !isFetchingNextPage)) {
    return (
      <ResponsiveMasonry
        className="w-full"
        columnsCountBreakPoints={{
          350: 1,
          750: 3,
          1080: 4,
          1500: 5,
          1980: 6,
        }}
      >
        <Masonry gutter="1rem" className="">
          {Array.from({
            length: Math.min(
              totalFolders || FOLDERS_LIMIT,
              isModal ? 5 : FOLDERS_LIMIT
            ),
          }).map((_, idx) => {
            return (
              <div
                key={`myFiles-skeleton-key-${Math.random() + idx} `}
                className="w-full"
                style={{ height: `2.5rem` }}
              >
                <Skeleton className="w-full h-full rounded-md" />
              </div>
              // <div
              //   key={`myFiles-skeleton-key-${Math.random() + idx} `}
              //   className="flex flex-col bg-red-500/0"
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
    );
  }

  return (
    <>
      {/* {folder.hasFolders && <p className="mb-4 text-xl font-medium">Folders</p>} */}
      <div className="">
        {/* {getFolderData.map((folderItem) => {
          return (
            <div key={folderItem._id} className="w-[15rem] inline-block">
              <SingleFolder {...folderItem} />
            </div>
          );
        })} */}

        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 3,
            1080: 4,
            1500: 5,
            1980: 6,
          }}
        >
          <Masonry gutter="1rem" className="">
            {getFolderData
              .slice(
                0,
                // eslint-disable-next-line no-nested-ternary
                isShowless ? getFolderData.length : isModal ? 5 : FOLDERS_LIMIT
              )
              .map((folderItem) => {
                return (
                  <motion.div
                    key={folderItem._id}
                    initial={{ opacity: 0, y: isShowless ? -20 : 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: isShowless ? 20 : -20 }}
                    transition={{ duration: 0.5 }}
                    className={cn('w-full inline-block')}
                  >
                    <SingleFolder {...folderItem} />
                  </motion.div>
                );
              })}

            {isFetchingNextPage &&
              Array.from({ length: getNextFolderNumber }).map((_, idx) => {
                return (
                  <div
                    key={`myFiles-skeleton-key-${Math.random() + idx} `}
                    className="w-full"
                    style={{ height: `2.5rem` }}
                  >
                    <Skeleton className="w-full h-full rounded-md" />
                  </div>
                );
              })}
          </Masonry>
        </ResponsiveMasonry>
      </div>

      {getFolderData && totalFolders > 15 && !isRefechingFolders && (
        <motion.div
          initial={{ opacity: 0, y: isShowless ? -20 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            id="show-less-button-folders"
            onClick={() => {
              handleNextPage();
              setIsShowless(!isShowless);
            }}
            variant="ghost"
            className="px-1.5 duration-500 transition-all mt-4"
          >
            <span className="flex items-center gap-1">
              {isShowless ? 'Show less' : 'Show more'}
              {isShowless ? (
                <MdKeyboardArrowUp size={15} />
              ) : (
                <MdKeyboardArrowDown size={15} />
              )}
            </span>
          </Button>
        </motion.div>
      )}
    </>
  );
};

export default AllFolders;
