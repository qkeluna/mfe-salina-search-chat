/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { useFolderService } from '@/dataServices/bebot/folder';
import { FOLDERS_LIMIT } from '@/lib/constants';
import { FolderType, FoldersSort } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useSearchParams } from 'react-router-dom';
import SingleFolder from './SingleFolder';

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

  // Valid folder sort values
  const validFolderSorts: FoldersSort[] = [
    'date-created-asc',
    'date-created-desc',
    'file-name-asc',
    'file-name-desc',
    'page-number-desc',
    'page-number-asc',
  ];

  // Function to get valid folder sort or default
  const getValidFolderSort = (sort: string | null): FoldersSort => {
    if (!sort) return 'date-created-desc';

    // Check if the sort value is already valid
    if (validFolderSorts.includes(sort as FoldersSort)) {
      return sort as FoldersSort;
    }

    // Handle name-based sorts by converting to file-name format
    if (sort.includes('name')) {
      const direction = sort.includes('asc') ? 'asc' : 'desc';
      const fileNameSort = `file-name-${direction}` as FoldersSort;
      return fileNameSort;
    }

    // If no valid conversion possible, return default
    return 'date-created-desc';
  };

  const {
    data: getAllFolders,
    refetch: refetchFolders,
    isRefetching: isRefechingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
    isLoading: isLoadingFolders,
    isFetchingNextPage,
  } = getInfiniteFolders(
    {
      folder_type: folderType,
      limit: FOLDERS_LIMIT,
      folder_name: activeSortType! === 'folders' ? query! : '',
      page: 1,
      sort: getValidFolderSort(activeSort),
    },
    true,
    'myFiles_infiniteFolders',
  );

  const getFolderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      return data?.sort((a, b) => {
        const date1 = new Date(a.date_updated!).getTime();
        const date2 = new Date(b.date_updated!).getTime();

        return date2 - date1;
      });
    }
    return [];
  }, [getAllFolders]);

  const getNextFolderNumber = useMemo(() => {
    const total = getAllFolders?.pages[0].metadata.total;
    const currentCount = getFolderData.length;
    const perPage = getAllFolders?.pages[0].metadata.per_page;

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
    const count = getAllFolders?.pages?.[0].metadata?.total;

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
              isModal ? 5 : FOLDERS_LIMIT,
            ),
          }).map((_, idx) => {
            return (
              <div
                key={`myFiles-skeleton-key-${Math.random() + idx} `}
                className="w-full"
                style={{ height: `2.5rem` }}
              >
                <Skeleton className="h-full w-full rounded-md" />
              </div>
            );
          })}
        </Masonry>
      </ResponsiveMasonry>
    );
  }

  return (
    <>
      <div className="">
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
                isShowless ? getFolderData.length : isModal ? 5 : FOLDERS_LIMIT,
              )
              .map((folderItem) => {
                return (
                  <motion.div
                    key={folderItem._id}
                    initial={{ opacity: 0, y: isShowless ? -20 : 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: isShowless ? 20 : -20 }}
                    transition={{ duration: 0.5 }}
                    className={cn('inline-block w-full')}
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
                    <Skeleton className="h-full w-full rounded-md" />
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
            className="mt-4 px-1.5 transition-all duration-500"
          >
            <span className="flex items-center gap-1 text-text-paragraph">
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
