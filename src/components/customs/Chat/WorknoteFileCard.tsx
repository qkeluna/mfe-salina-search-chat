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

import { useWorknote } from '@/hooks/useWorknote';
import { useQueryClient } from 'react-query';
import { DummyFile } from './DummyFile';

interface WorknoteDummyFileCardProps {
  worknoteId: string;
  isLoading?: boolean;
  streamingTitle?: string;
  versionNumber?: number; // ✅ NEW: Version number from chat message
  messageContent?: string; // ✅ NEW: Store the content for this version
  messageCreatedAt?: string; // ✅ NEW: Message creation timestamp to determine version
}

const WorknoteDummyFileCard = ({
  worknoteId,
  isLoading = false,
  streamingTitle,
  versionNumber,
  messageContent,
  messageCreatedAt,
}: WorknoteDummyFileCardProps) => {
  const { setActiveIcon, activeIcon } = useMainStore([
    'setActiveIcon',
    'activeIcon',
  ]);

  const { selectWorknote, isWorknoteSelected } = useWorknoteUI();
  const queryClient = useQueryClient();

  // ✅ Get title from Zustand store
  const worknoteTitle = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId]?.title : null,
  );

  // ✅ Check if this is a temporary worknote ID
  const isTemporaryId = worknoteId?.startsWith('temp_');

  // ✅ Store the version number when first loaded (to preserve it even if API version changes)
  // ✅ FIX: Don't initialize with versionNumber - let API be the source of truth
  // This ensures we capture the LATEST version after backend increments it
  const [capturedVersion, setCapturedVersion] = useState<number | undefined>(
    undefined,
  );

  // ✅ Track if we should use versionNumber from props (for metadata-based versioning)
  const [shouldUsePropsVersion, setShouldUsePropsVersion] = useState(false);

  // ✅ FIX: If versionNumber prop is provided and changes, use it (from document metadata)
  // This handles cases where backend includes version in the document block
  useEffect(() => {
    if (versionNumber !== undefined && versionNumber > 0) {
      setCapturedVersion(versionNumber);
      setShouldUsePropsVersion(true);
    }
  }, [versionNumber]);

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
    isFetching,
  } = useWorknote(worknoteId || '', !!worknoteId && !isTemporaryId);

  const [showSkeleton, setShowSkeleton] = useState(true);

  // ✅ NEW: Calculate version based on message timestamp and edit history
  // This helps determine which version the message represents after page refresh
  const calculateVersionFromTimestamp = React.useCallback(():
    | number
    | undefined => {
    if (!messageCreatedAt || !worknoteData?.data?.edit_history) {
      return undefined;
    }

    const messageDate = new Date(messageCreatedAt);
    const editHistory = worknoteData.data.edit_history;

    // Sort edit history by version number (ascending)
    const sortedHistory = [...editHistory].sort(
      (a, b) => a.version_number - b.version_number,
    );

    // Find the highest version that existed at or before the message was created
    // Using reduce instead of for loop to avoid iterator/generator issues
    const versionAtCreation = sortedHistory.reduce((version, entry) => {
      const entryDate = new Date(entry.timestamp);
      return entryDate <= messageDate ? entry.version_number : version;
    }, 1);

    return versionAtCreation;
  }, [messageCreatedAt, worknoteData?.data?.edit_history]);

  // ✅ Capture the version from API when data is fully loaded (not during fetching)
  // Priority order:
  // 1. versionNumber from props (if provided) - handled by useEffect above
  // 2. Version calculated from message timestamp + edit history (for page refresh)
  // 3. Current version from API (for newly created/edited worknotes, after backend saves)
  useEffect(() => {
    // ✅ Skip if we're already using version from props (document metadata)
    if (shouldUsePropsVersion) return;

    // ✅ CRITICAL: Capture version when data loads AND when it updates from refetch
    // Remove the `!capturedVersion` condition to allow recapturing after refetch
    if (!isFetching && worknoteData?.data) {
      // For NEW messages (no messageCreatedAt yet), always use current_version from API
      // This ensures we get the LATEST version after backend increments it
      if (!messageCreatedAt) {
        const apiVersion = worknoteData.data.current_version;
        // Only update if it's different (to avoid unnecessary re-renders)
        if (apiVersion !== capturedVersion) {
          setCapturedVersion(apiVersion);
        }
        return;
      }

      // For EXISTING messages (after page refresh), use timestamp-based calculation
      const calculatedVersion = calculateVersionFromTimestamp();

      if (calculatedVersion && calculatedVersion !== capturedVersion) {
        setCapturedVersion(calculatedVersion);
      } else if (!calculatedVersion && !capturedVersion) {
        // Fallback to API version if timestamp calculation fails
        setCapturedVersion(worknoteData.data.current_version);
      }
    }
  }, [
    isFetching,
    worknoteData?.data,
    worknoteData?.data?.current_version, // ✅ ADD THIS: React to current_version changes
    calculateVersionFromTimestamp,
    shouldUsePropsVersion,
    messageCreatedAt,
    capturedVersion, // Keep this to avoid infinite loops
  ]);

  // ✅ Compute title with proper priority logic
  const source = worknoteData?.data;

  // ✅ Compute fileName: Priority is Zustand title > API title > fallback
  // This ensures real-time display of title changes from WorkNoteSidebar
  // WorkNoteSidebar handles all API updates, this component only displays
  const fileName = React.useMemo(() => {
    // Priority 1: Zustand title (updated immediately by WorkNoteSidebar)
    if (worknoteTitle && worknoteTitle !== 'Untitled Work Note') {
      return worknoteTitle;
    }
    // Priority 2: API title (after successful save)
    if (source?.title) {
      return source.title;
    }
    // Priority 3: Fallback
    return 'Untitled Work Note';
  }, [worknoteTitle, source?.title]);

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

  // ✅ Build DummyFile object - emulating WorknoteDownloadFile pattern
  // CRITICAL: Each file card must retain its original version number from when it was created
  // This allows users to switch between different versions using different file cards
  const file: DummyFile | null = React.useMemo(() => {
    // Handle temporary worknote IDs
    if (isTemporaryId) {
      return {
        file_id: worknoteId,
        file_name: streamingTitle || 'Generated Document',
        content: messageContent || '',
        file_type: 'text',
        date_generated: new Date().toISOString(),
        version: versionNumber || 1, // ✅ Use provided version number
        file_size: messageContent?.length || 0,
      };
    }

    // Handle streaming titles for existing worknotes
    if (!source && streamingTitle) {
      return {
        file_id: worknoteId,
        file_name: displayTitle,
        content: messageContent || '',
        file_type: 'text',
        date_generated: new Date().toISOString(),
        version: versionNumber || 1, // ✅ Use provided version number
        file_size: messageContent?.length || 0,
      };
    }

    if (!source) return null;

    // ✅ CRITICAL FIX: Version priority order:
    // Priority:
    // 1. capturedVersion (captured ONCE when API data loads after refetch)
    // 2. versionNumber (from document metadata in chat message)
    // 3. source.current_version (fallback from API)
    //
    // How it works:
    // - User has version 5 selected → edits via chat
    // - Backend creates version 6 and returns it
    // - Chat.tsx triggers queryClient.refetchQueries(['worknote', worknoteId])
    // - File card's useWorknote hook fetches the latest data
    // - capturedVersion captures the NEW version 6 from worknoteData.data.current_version
    // - File card displays version 6
    const cardVersion =
      capturedVersion ?? versionNumber ?? source.current_version;

    return {
      file_id: source._id,
      file_name: displayTitle, // ✅ Use displayTitle (follows WorknoteDownloadFile pattern)
      content: messageContent || source.content, // ✅ Prefer messageContent from chat
      file_type: 'text',
      date_generated: source.created_at,
      version: cardVersion, // ✅ Use captured version as-is (API should provide correct version)
      file_size: (messageContent || source.content).length,
    };
  }, [
    source, // ✅ Direct dependency on source
    displayTitle, // ✅ Direct dependency on computed title (following pattern)
    isTemporaryId,
    worknoteId,
    streamingTitle,
    versionNumber, // ✅ NEW dependency - version from chat message
    capturedVersion, // ✅ NEW dependency - captured version when first loaded
    messageContent, // ✅ NEW dependency - content from chat message
  ]);

  // Skeleton animation - hide when we have data or after timeout
  useEffect(() => {
    if (worknoteData?.data || streamingTitle || isTemporaryId) {
      // Hide skeleton immediately when we have streaming title or data
      setShowSkeleton(false);
    }
  }, [worknoteData?.data, streamingTitle, isTemporaryId]);

  useEffect(() => {
    // Hide skeleton after shorter timeout if we have streaming title
    const timeout = streamingTitle ? 100 : 1000;
    const timer = setTimeout(() => setShowSkeleton(false), timeout);
    return () => clearTimeout(timer);
  }, [streamingTitle]);

  const { initializeWorknote } = useWorknoteEditStore((state) => ({
    initializeWorknote: state.initializeWorknote,
  }));

  const handleFileClick = () => {
    if (file) {
      // ✅ Initialize worknote with the specific version this card represents
      // This ensures clicking different cards switches to the correct version
      const versionToLoad = file.version; // This uses cardVersion from the file object

      if (messageContent && versionToLoad) {
        // Initialize the worknote with the specific version content from this chat message
        initializeWorknote(
          file.file_id,
          messageContent,
          versionToLoad,
          file.file_name,
        );
      } else if (versionToLoad) {
        // If no messageContent, still initialize with the version number
        // The editor will fetch the content for this version
        initializeWorknote(
          file.file_id,
          '', // Empty content, will be loaded from API
          versionToLoad,
          file.file_name,
        );
      }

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
              {(showSkeleton || isLoading || isUpdating) &&
              !file &&
              !streamingTitle ? (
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
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex w-full flex-col gap-1"
                >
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
                    {file?.file_type &&
                      convertMimeToExtension(file.file_type) && (
                        <span className="font-light">Click to open</span>
                      )}
                    <span className="px-1 text-xs font-light">•</span>
                    <span className="text-xs font-light">Version</span>
                    {file?.version && `  ${file.version}`}
                  </span>
                </motion.div>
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
