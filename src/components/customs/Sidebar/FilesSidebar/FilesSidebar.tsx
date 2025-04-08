/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-named-as-default */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import Icon from '@/assets/icons/Icon';
import { Input } from '@/components/ui';
import { Separator } from '@/components/ui/separator';
import useMediaQuery from '@/hooks/useMediaQuery';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { IFiles, IFilesSideBar } from '@/lib/typings/IFile';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { AnimatePresence, motion } from 'framer-motion';
import { SearchIcon } from 'lucide-react';
import { DateTime } from 'luxon';
import { memo, useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useWebSocket } from '@/providers/WebsocketProvider';
import DropdownSort from '../../DropdownSort/DropdownSort';
import FileTypeSort from '../../MyFiles/FileTypeSort';
import SingleFile from './SingleFile';

interface FilesSidebarProps {
  fileSidebarData: any;
  refetch: () => void;
  chatHistoryRefetch?: () => void;
  parentClassname?: string;
}

const FilesSidebar = ({
  fileSidebarData,
  refetch,
  chatHistoryRefetch,
  parentClassname,
}: FilesSidebarProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { activeSortFiles } = useFileStore();
  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChat = pathname.includes('chat');

  const [searchParams] = useSearchParams();

  const {
    showFilesSidebar,
    showPdfViewer,
    showAgentSidebar,
    setShowFilesSidebar,
    setShowActivitySidebar,
  } = useMainStore([
    'showFilesSidebar',
    'showPdfViewer',
    'showAgentSidebar',
    'setShowFilesSidebar',
    'setShowActivitySidebar',
  ]);

  const { setShowNotes } = transcribeStore([
    // 'showNotes',
    'setShowNotes',
  ]);

  const { socket } = useWebSocket();

  // useEffect(() => {
  //   refetch();
  // }, [showNotes]);

  // console.log('fileSidebarData');

  const groupedByDate = useMemo(() => {
    return (
      fileSidebarData &&
      fileSidebarData.data.length > 0 &&
      fileSidebarData.data[0].files &&
      fileSidebarData.data[0].files.length > 0 &&
      fileSidebarData.data[0].files.reduce((acc: any, item: any) => {
        // const date = item.date_created.split(' ')[0]; // Extracting the date part
        const date = item.date_created.split('T')[0]; // Extracting the date part
        // console.log(`item: ${item}, date: ${date}`);

        const fileItem = { ...item, date_created: item.date_created };

        if (!acc[date]) {
          acc[date] = [fileItem];
        } else {
          acc[date].push(fileItem);
        }

        return acc;
      }, {})
    );
  }, [fileSidebarData]);

  useEffect(() => {
    if (Object.keys(groupedByDate).length > 0) {
      if (
        searchParams.get('sidebar') &&
        searchParams.get('sidebar') === 'true'
      ) {
        setShowFilesSidebar(true);
        setShowNotes(false);
        setShowActivitySidebar(false);
      }
    }
  }, [groupedByDate, searchParams]);

  const filteredData = useMemo(() => {
    // if (!searchQuery) return groupedByDate;

    const lowerCaseQuery = searchQuery.toLowerCase();

    const dates = Object.keys(groupedByDate);

    // latest date
    if (activeSortFiles === 'date-created-desc') {
      dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    }

    // oldest date
    if (activeSortFiles === 'date-created-asc') {
      dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    }

    return dates.reduce((acc, date) => {
      const filteredByName = groupedByDate[date] as IFiles[];

      if (activeSortFiles === 'name-asc') {
        filteredByName.sort((a, b) => {
          // Sort filenames in ascending order (a-z)
          return a.file_name
            .toLowerCase()
            .localeCompare(b.file_name.toLowerCase());
        });
      }
      if (activeSortFiles === 'name-desc') {
        filteredByName.sort((a, b) => {
          // sort in descending order (z-a)
          return b.file_name
            .toLowerCase()
            .localeCompare(a.file_name.toLowerCase());
        });
      }
      if (
        activeSortFiles === 'date-created-desc' ||
        activeSortFiles === 'date-created-asc'
      ) {
        filteredByName.sort((a, b) => {
          const timeA = new Date(a.date_created!).getTime();
          const timeB = new Date(b.date_created!).getTime();

          return activeSortFiles === 'date-created-desc'
            ? timeB - timeA
            : timeA - timeB;
        });
      }

      const makeEmptyName = filteredByName.map((file) => {
        return file.file_name === null
          ? { ...file, file_name: 'file name is missing' }
          : file;
      });

      const filteredFiles = makeEmptyName.filter((file) =>
        file.file_name?.toLowerCase().includes(lowerCaseQuery),
      );

      if (filteredFiles.length > 0) {
        // @ts-ignore
        acc[date] = filteredFiles;
      }

      return acc;
    }, {});
  }, [searchQuery, groupedByDate, activeSortFiles]);

  const isFileUsed = (fileId: string) => {
    const fileIdArray = fileSidebarData?.data[0]?.file_id;

    if (!fileIdArray) return false;

    if (Array.isArray(fileIdArray)) {
      return fileIdArray.some((f) => f.file_id === fileId && f.is_used);
    }

    return false;
  };

  return (
    <AnimatePresence mode="popLayout">
      {showFilesSidebar && (
        <motion.div
          className={cn(
            'bg-background-main border-l border-stroke-card text-text-paragraph h-[calc(100vh-60px)] w-[350px] min-w-0 flex flex-col gap-2 right-auto relative',
            parentClassname,
            (showAgentSidebar || (!isInDocument && showPdfViewer)) && 'hidden',
            (isPortrait || !isDesktopView) && 'absolute z-10 right-0',
          )}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: '0%' }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{
            duration: 0.5,
            type: 'spring',
            ease: 'easeOut',
            delay: 0,
          }}
        >
          <div className="flex px-3 pt-3 justify-between">
            {' '}
            <p className="font-semibold text-sm">Files</p>
            <FiX
              className="cursor-pointer"
              size={24}
              onClick={() => {
                setShowFilesSidebar(false);

                if (isInChat && !isInDocument) {
                  setShowActivitySidebar(true);
                }
              }}
            />
          </div>

          <div className="px-3 py-2 flex items-center gap-2">
            <div className="relative w-full">
              <Input
                id="search-input-filesidebar"
                type="search"
                value={searchQuery}
                placeholder="Search"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="!pl-10 w-full"
              />
              <div className="absolute top-1/2 left-2 -translate-y-1/2">
                <SearchIcon className="w-5" color="#7B7B80" />
              </div>
            </div>

            <div>
              <DropdownSort
                buttonClassName="w-fit border-none shadow-none hover:bg-hover-main bg-transparent text-icon-main p-2"
                buttonChildClass="justify-start"
                variant="ghost"
                icon={
                  <Icon.SortIcon className="h-5 w-5 ml-auto text-icon-main" />
                }
                sortChildren={
                  <FileTypeSort
                    itemNumber={Object.entries(filteredData).length}
                    location="files-sidebar"
                  />
                }
              />
            </div>
          </div>
          {/* <Checkbox className="h-5 w-5 " /> */}

          <div className="scrollbar px-4 bg-red-500/0 h-full space-y-5 border-t border-stroke-card pt-2">
            {Object.entries(filteredData).map(([date, files], idx) => {
              return (
                <div className="bg-red-500/0" key={`file-side-bar-key-${idx}`}>
                  <p className="font-semibold text-sm">
                    {toTitleCase(
                      DateTime.fromISO(date || '')
                        .plus({ hour: 8 })
                        .toRelativeCalendar() || '',
                    )}
                  </p>
                  <div className="flex flex-col gap-2">
                    <Separator className="my-1 invisible" />
                    {(files as IFilesSideBar[]).map((item) => {
                      const isUsed = isFileUsed(item._id);

                      setTimeout(() => {
                        socket.emit('join_room', item._id);
                      }, 1000);
                      // console.log('hello');

                      return (
                        <SingleFile
                          key={`${item._id}-single-file-for-sidebar`}
                          item={item}
                          chatRoomId={fileSidebarData.data[0]._id}
                          refetchChatRoom={refetch}
                          chatHistoryRefetch={chatHistoryRefetch}
                          isUsed={isUsed}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default memo(FilesSidebar);
