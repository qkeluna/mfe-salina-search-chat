/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { useUpdateWorknote, useWorknote } from '@/hooks/useWorknote';
import { useQueryClient } from 'react-query';
import { DummyFile } from './DummyFile';

interface WorknoteDummyFileCardProps {
  worknoteId: string;
  isLoading?: boolean;
  streamingTitle?: string;
}

const WorknoteDummyFileCard = ({
  worknoteId,
  isLoading = false,
  streamingTitle,
}: WorknoteDummyFileCardProps) => {
  const { setActiveIcon, activeIcon } = useMainStore([
    'setActiveIcon',
    'activeIcon',
  ]);

  const { selectWorknote, isWorknoteSelected } = useWorknoteUI();
  const queryClient = useQueryClient();
  const updateWorknote = useUpdateWorknote();

  // ✅ Get title from Zustand store
  const worknoteTitle = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.title : null,
  );

  // ✅ Check if this is a temporary worknote ID
  const isTemporaryId = worknoteId?.startsWith('temp_');

  // Check if this specific worknote is being updated
  const isUpdating =
    queryClient.isMutating({
      mutationKey: ['updateWorknote'],
      predicate: (mutation) => {
        // Check if this specific worknote is being updated
        return mutation.options.variables?.id === worknoteId;
      },
    }) > 0;
  // ✅ Fetch worknote by ID passed via props (only for real IDs)
  const {
    data: worknoteData,
    isError,
    error,
  } = useWorknote(worknoteId || '', !!worknoteId && !isTemporaryId);

  const [showSkeleton, setShowSkeleton] = useState(true);
  const [, forceUpdate] = useState({});

  // Debug: Monitor worknoteData changes
  useEffect(() => {
    if (worknoteData?.data) {
      // eslint-disable-next-line no-console
      console.log(
        `🔄 WorknoteFileCard [${worknoteId}] - Data updated:`,
        worknoteData.data.title,
      );
    }
  }, [worknoteData?.data, worknoteId]);

  // ✅ Force re-render when Zustand title changes
  useEffect(() => {
    if (worknoteTitle) {
      // eslint-disable-next-line no-console
      console.log(
        `🔄 WorknoteFileCard [${worknoteId}] - Zustand title updated:`,
        worknoteTitle,
      );
      // Force a re-render to ensure component updates
      forceUpdate({});
    }
  }, [worknoteTitle, worknoteId]);

  // ✅ Compute title with proper priority logic
  const source = worknoteData?.data;

  // ✅ Emulate WorknoteDownloadFile pattern: Use Zustand title as primary source
  const fileName = React.useMemo(() => {
    // Same pattern as WorkNoteSidebar: worknoteTitle || worknoteData?.title || fallback
    return source?.title || worknoteTitle || 'Untitled Work Note';
  }, [worknoteTitle, source?.title]);

  // ✅ Auto-sync title changes to API
  useEffect(() => {
    // Only update if we have a valid worknote ID, it's not temporary, and title changed
    if (
      worknoteId &&
      !isTemporaryId &&
      worknoteTitle &&
      worknoteTitle !== 'Untitled Work Note' &&
      source?.title &&
      worknoteTitle !== source.title.replace(/ - \d{1,2}\/\d{1,2}\/\d{4}$/, '')
    ) {
      // Debounce the API call to avoid too many requests
      const timeoutId = setTimeout(async () => {
        try {
          // eslint-disable-next-line no-console
          console.log(
            `🔄 WorknoteFileCard [${worknoteId}] - Updating title via API:`,
            worknoteTitle,
          );

          await updateWorknote.mutateAsync({
            id: worknoteId,
            title: worknoteTitle,
          });

          // eslint-disable-next-line no-console
          console.log('✅ WorknoteFileCard - Title updated successfully');
        } catch (updateError) {
          // eslint-disable-next-line no-console
          console.error(
            '❌ WorknoteFileCard - Failed to update title:',
            updateError,
          );
        }
      }, 1000); // 1 second debounce

      return () => clearTimeout(timeoutId);
    }
    return undefined;
  }, [worknoteId, worknoteTitle, source?.title, isTemporaryId, updateWorknote]);

  // ✅ Display title with streaming priority (emulating WorknoteDownloadFile pattern)
  const displayTitle = React.useMemo(() => {
    // Priority 1: Streaming title (for real-time updates)
    if (streamingTitle) {
      return streamingTitle;
    }

    // Priority 2: Use fileName (which follows WorkNoteSidebar pattern)
    const cleanedFileName = fileName.replace(/ - \d{1,2}\/\d{1,2}\/\d{4}$/, '');

    return cleanedFileName;
  }, [streamingTitle, fileName]);

  // Enhanced debugging
  if (worknoteId) {
    // eslint-disable-next-line no-console
    console.log(`🔍 WorknoteFileCard [${worknoteId}] - Title sources:`, {
      streamingTitle,
      worknoteTitle,
      worknoteTitleType: typeof worknoteTitle,
      worknoteTitleLength: worknoteTitle?.length,
      sourceTitle: source?.title,
      fileName, // New: fileName following WorkNoteSidebar pattern
      finalDisplayTitle: displayTitle,
      isWorknoteTitleTruthy: !!worknoteTitle,
    });
  }

  // ✅ Build DummyFile object - emulating WorknoteDownloadFile pattern
  const file: DummyFile | null = React.useMemo(() => {
    // Debug: Log when file object is recreated
    // eslint-disable-next-line no-console
    console.log(
      `🔄 WorknoteFileCard [${worknoteId}] - Rebuilding file object with title:`,
      displayTitle,
    );

    // Handle temporary worknote IDs
    if (isTemporaryId) {
      return {
        file_id: worknoteId,
        file_name: streamingTitle || 'Generated Document',
        content: '',
        file_type: 'text',
        date_generated: new Date().toISOString(),
        version: 1,
        file_size: 0,
      };
    }

    // Handle streaming titles for existing worknotes
    if (!source && streamingTitle) {
      return {
        file_id: worknoteId,
        file_name: displayTitle,
        content: '',
        file_type: 'text',
        date_generated: new Date().toISOString(),
        version: 1,
        file_size: 0,
      };
    }

    if (!source) return null;

    return {
      file_id: source._id,
      file_name: displayTitle, // ✅ Use displayTitle (follows WorknoteDownloadFile pattern)
      content: source.content,
      file_type: 'text',
      date_generated: source.created_at,
      version: source.current_version,
      file_size: source.content.length,
    };
  }, [
    source, // ✅ Direct dependency on source
    displayTitle, // ✅ Direct dependency on computed title (following pattern)
    isTemporaryId,
    worknoteId,
    streamingTitle,
  ]);

  // Skeleton animation - hide when we have data or after timeout
  useEffect(() => {
    if (worknoteData?.data || streamingTitle || isTemporaryId) {
      // Hide skeleton immediately when we have data or for temporary IDs
      setShowSkeleton(false);
    }
  }, [worknoteData?.data, streamingTitle, isTemporaryId]);

  useEffect(() => {
    // Hide skeleton after timeout if no data
    const timer = setTimeout(() => setShowSkeleton(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleFileClick = () => {
    if (file) {
      // For temporary IDs, we still want to open the worknote sidebar
      // The WorknoteEditor will handle the temporary content
      selectWorknote(file.file_id);
      if (!activeIcon.includes('worknote')) {
        setActiveIcon([
          ...activeIcon.filter(
            (icon) => !['agents', 'files', 'notes'].includes(icon),
          ),
          'worknote',
        ]);
      }
    }
  };

  if (isError) {
    return (
      <div className="text-sm text-red-500">
        Error loading worknote: {(error as Error).message}
      </div>
    );
  }

  if (!file) return null;

  const isSelected = isWorknoteSelected(file.file_id);

  return (
    <div className="mt-4 flex w-full flex-col gap-2">
      <div
        key={file.file_id}
        onClick={handleFileClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleFileClick();
          }
        }}
        role="button"
        tabIndex={0}
        className={cn(
          'group mb-1 flex w-full cursor-pointer flex-col rounded-md bg-[rgb(var(--color-worknote-file-card))] text-text-paragraph transition-all duration-200 hover:shadow-md hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
        )}
        style={{
          borderWidth: '1.5px',
          borderColor: 'transparent',
        }}
      >
        <div className="flex h-[72px] w-full items-center justify-start p-2">
          {/* Left icon */}
          <div
            className={cn(
              'flex h-full w-[64px] flex-col items-center justify-center gap-[2px] rounded-[4px] bg-white px-[5px] pb-[0px] pt-[5px] dark:bg-neutral-800',
            )}
          >
            {videoType[file.file_type || 'video'] || (
              <>
                <div className="h-[20px] w-[20px]">
                  <Icon.File3
                    className={cn('text-text-paragraph dark:text-neutral-200')}
                  />
                </div>
                <span className="p-0 text-[12px] font-normal text-placeholder-dark dark:text-neutral-400">
                  DOC
                </span>
              </>
            )}
          </div>

          {/* Right content */}
          <div className="flex w-full items-center justify-between">
            <div className="ml-2 flex w-full flex-col items-start justify-start gap-1 px-2 py-4 text-text-paragraph">
              {(showSkeleton || isLoading || isUpdating) && !file ? (
                <div className="flex w-full flex-col gap-2">
                  <motion.div
                    animate={{ width: ['50%', '95%', '50%'] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="h-4 rounded-sm bg-white"
                  />
                  <motion.div
                    animate={{ width: ['65%', '85%', '65%'] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="h-3 rounded-sm bg-white"
                  />
                </div>
              ) : (
                <>
                  <span
                    className={cn(
                      'w-full text-sm font-medium',
                      isUpdating && 'animate-pulse opacity-70',
                    )}
                  >
                    {ellipseText(fileName || 'Untitled Work Note', 50)}
                    {isUpdating && (
                      <span className="ml-2 text-xs">Updating...</span>
                    )}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-light',
                      isSelected ? '' : 'text-placeholder-dark',
                    )}
                  >
                    {file.file_type &&
                      convertMimeToExtension(file.file_type) && (
                        <span className="font-light">Click to open</span>
                      )}
                    <span className="px-1 text-xs font-light">•</span>
                    <span className="text-xs font-light">Version</span>
                    {file.version && `  ${file.version}`}
                  </span>
                </>
              )}
            </div>

            {/* ✅ Chevron container also reacts when card is hovered */}
            <div
              className={cn(
                'mr-3 flex h-[40px] w-[45px] items-center justify-center rounded-[20px] bg-white text-gray-600 transition-all duration-500 group-hover:shadow-md dark:bg-neutral-700 dark:text-neutral-200 group-hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
              )}
            >
              <motion.div
                key={isSelected ? 'left' : 'right'} // triggers re-render on direction change
                initial={{ rotate: 180 }}
                animate={{ rotate: isSelected ? 0 : 360 }} // rotate full circle
                transition={{ duration: 0.5, ease: 'easeInOut' }} // slower rotation
                className="flex items-end justify-end"
              >
                {isSelected ? (
                  <ChevronLeft className="h-[20px] w-[20px]" />
                ) : (
                  <ChevronRight className="h-[20px] w-[20px]" />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorknoteDummyFileCard;
