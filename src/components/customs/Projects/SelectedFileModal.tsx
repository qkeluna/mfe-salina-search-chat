/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { userVideoInfoService } from '@/dataServices/salina';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
import { FILE_TYPES } from '@/lib/constants';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IFolderFile } from '@/lib/typings/IBebotFolder';
import { INoteObject } from '@/lib/typings/IProject';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useRef, useState } from 'react';
import { MdErrorOutline } from 'react-icons/md';
import { useMutation } from 'react-query';
import ActiveNoteCard from '../Notes/ActiveNoteCard';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import Heading from '../Typography/Heading';
import WorknoteViewer from './WorknoteViewer';

// Union type for selected item - can be either a file or note
type SelectedItem =
  | (IFolderFile & { itemType: 'file' })
  | (INoteObject & { itemType: 'note' });

interface Props {
  selectedItem: SelectedItem;
}

const ErrorMessage = ({
  file_type,
  message,
}: {
  file_type: string;
  message?: string;
}) => {
  let missingFile: string;

  if (file_type === 'note') {
    missingFile = 'note';
  } else if (file_type === 'video' || file_type === 'audio') {
    missingFile = 'process';
  } else {
    missingFile = 'file';
  }

  return (
    <p className="flex items-center gap-2 rounded-md bg-accent-main/25 p-2 text-xs font-semibold text-accent-main">
      <MdErrorOutline size={16} />
      {message ||
        `Failed to load ${file_type} due to missing ${missingFile} ID`}
    </p>
  );
};

const SelectedFileModal = ({ selectedItem }: Props) => {
  const { setActivePdfID, activePdfID } = useMainStore([
    'setActivePdfID',
    'activePdfID',
  ]);
  const { setVideoLink } = transcribeStore(['setVideoLink']);

  const [loadedFileId, setLoadedFileId] = useState<string | null>(null);
  const [loadedVideoId, setLoadedVideoId] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState<boolean>(false);
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState<boolean>(false);

  const { getURL } = bebotUploadService();
  const { mutateAsync: getUrlMutation } = useMutation(getURL);
  const { getUserVideoInfo } = userVideoInfoService();
  const { mutateAsync: getVideoInfoMutation } = useMutation(getUserVideoInfo);
  const { handleIframeLoad, sendThemeToIframe } = usePDFjsHandler();
  const { theme } = useTheme();

  const pdfRef = useRef<HTMLIFrameElement>(null);

  // Type guards
  const isFile = (
    item: SelectedItem,
  ): item is IFolderFile & { itemType: 'file' } => {
    return item.itemType === 'file';
  };

  const isNote = (
    item: SelectedItem,
  ): item is INoteObject & { itemType: 'note' } => {
    return item.itemType === 'note';
  };

  // Render functions to display pdf, video, and note
  const renderPdfViewer = () => {
    if (!isFile(selectedItem) || !selectedItem._id) {
      return (
        <ErrorMessage
          file_type={
            isFile(selectedItem) ? selectedItem.file_type || '' : 'file'
          }
        />
      );
    }

    if (isLoadingFile) {
      return <SkeletonComponent height="100%" width="100%" />;
    }

    if (loadedFileId === selectedItem._id && activePdfID?.file?.url) {
      return (
        <iframe
          ref={pdfRef}
          className="scrollbar h-[calc(100vh-220px)] w-full rounded-md !border-0 !bg-background-main !outline-0"
          title="PDF Viewer"
          src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
            activePdfID.file.url,
          )}#page=${activePdfID.page}&pagemode=none`}
          onLoad={() => handleIframeLoad(pdfRef)}
        />
      );
    }

    return <SkeletonComponent height="100%" width="100%" />;
  };

  const renderVideoPlayer = () => {
    if (!isFile(selectedItem) || !selectedItem.process_id) {
      return (
        <ErrorMessage
          file_type={
            isFile(selectedItem) ? selectedItem.file_type || '' : 'video'
          }
        />
      );
    }

    if (isLoadingVideo) {
      return <SkeletonComponent height="100%" width="100%" />;
    }

    if (loadedVideoId === selectedItem.process_id) {
      return <VideoUploadPlayer key={selectedItem.process_id} />;
    }

    return <SkeletonComponent height="100%" width="100%" />;
  };

  const renderNoteViewer = () => {
    if (!selectedItem._id) {
      return <ErrorMessage file_type="note" />;
    }

    return (
      <div className="h-[calc(100vh-180px)] w-full overflow-hidden rounded-md bg-background-main">
        <ActiveNoteCard noteid={selectedItem._id} close={() => {}} />
      </div>
    );
  };

  const renderWorknoteViewer = () => {
    if (!isFile(selectedItem) || selectedItem.file_type !== 'worknote') {
      return <ErrorMessage file_type="worknote" />;
    }

    // // Check if worknote_data exists
    // if (!worknoteFile.worknote_data) {
    //   return (
    //     <ErrorMessage
    //       file_type="worknote"
    //       message="Worknote data not available"
    //     />
    //   );
    // }
    const wkid = '68d5edf3f14fcd11624b3ae3';
    if (!selectedItem._id) {
      return <ErrorMessage file_type="worknote" />;
    }

    return (
      <div className="h-[calc(100vh-180px)] w-full overflow-hidden rounded-md bg-background-main">
        <WorknoteViewer worknoteId={wkid} />
      </div>
    );
  };

  // Display content based on item type and file type
  const displayContent = () => {
    // Handle notes
    if (isNote(selectedItem)) {
      return renderNoteViewer();
    }

    // Handle files
    if (isFile(selectedItem)) {
      const { file_type } = selectedItem;

      if (!file_type) {
        return <ErrorMessage file_type="file" />;
      }

      if (file_type === 'worknote') {
        return renderWorknoteViewer();
      }

      if (FILE_TYPES.includes(file_type)) {
        return renderPdfViewer();
      }

      if (file_type === 'video' || file_type === 'audio') {
        return renderVideoPlayer();
      }

      return (
        <ErrorMessage file_type={file_type} message="Unsupported file type" />
      );
    }

    return <ErrorMessage file_type="unknown" message="Unknown item type" />;
  };

  // Load PDF file when selectedItem changes
  useEffect(() => {
    const loadPdfFile = async () => {
      setIsVideo(false);

      if (
        !isFile(selectedItem) ||
        !selectedItem._id ||
        !FILE_TYPES.includes(selectedItem.file_type || '')
      ) {
        return;
      }

      if (loadedFileId === selectedItem._id) return;

      setIsLoadingFile(true);
      try {
        const params = { file_id: selectedItem._id };
        const res = await getUrlMutation(params);

        if (res.data.length >= 1) {
          setActivePdfID({ file: res.data[0], page: 1 });
          setLoadedFileId(selectedItem._id);
        }
      } catch (error) {
        setLoadedFileId(null);
      } finally {
        setIsLoadingFile(false);
      }
    };

    loadPdfFile();
  }, [
    selectedItem._id,
    isFile(selectedItem) ? selectedItem.file_type : null,
    loadedFileId,
    getUrlMutation,
    setActivePdfID,
  ]);

  // Load video file when selectedItem changes
  useEffect(() => {
    const loadVideoFile = async () => {
      setIsVideo(true);

      if (
        !isFile(selectedItem) ||
        !selectedItem.process_id ||
        (selectedItem.file_type !== 'video' &&
          selectedItem.file_type !== 'audio')
      ) {
        return;
      }

      if (loadedVideoId === selectedItem.process_id) return;

      setIsLoadingVideo(true);
      try {
        await getVideoInfoMutation({ _id: selectedItem.process_id });
        setLoadedVideoId(selectedItem.process_id);
      } catch (error) {
        setLoadedVideoId(null);
      } finally {
        setIsLoadingVideo(false);
      }
    };

    loadVideoFile();
  }, [
    isFile(selectedItem) ? selectedItem.process_id : null,
    isFile(selectedItem) ? selectedItem.file_type : null,
    loadedVideoId,
    getVideoInfoMutation,
  ]);

  // Reset states when item changes
  useEffect(() => {
    setLoadedFileId(null);
    setLoadedVideoId(null);
    setVideoLink('');
    setIsLoadingFile(false);
    setIsLoadingVideo(false);
  }, [selectedItem._id, setVideoLink]);

  // Send theme when theme changes
  useEffect(() => {
    if (pdfRef.current) {
      sendThemeToIframe(pdfRef);
    }
  }, [theme, sendThemeToIframe]);

  // Get display information based on item type
  const getDisplayInfo = () => {
    if (isNote(selectedItem)) {
      return {
        title: selectedItem.title,
        subtitle: `Note • ${selectedItem.tags.length} tags`,
        isNote: true,
      };
    }
    if (isFile(selectedItem)) {
      return {
        title: selectedItem.file_name,
        subtitle: `${selectedItem.file_type?.toUpperCase()} • ${bytesToMB(Number(selectedItem.file_size))}MB`,
        isNote: false,
      };
    }
    return {
      title: 'Unknown Item',
      subtitle: 'Unknown type',
      isNote: false,
    };
  };

  const displayInfo = getDisplayInfo();

  return (
    <div className="flex w-full flex-col gap-4 p-4">
      {!displayInfo.isNote && (
        <>
          <Heading level={4} className="max-w-[90%] text-xl font-semibold">
            {displayInfo.title}
          </Heading>

          <p className="text-xs text-placeholder-dark">
            {displayInfo.subtitle}
          </p>
        </>
      )}

      <div
        className={cn(
          'h-[calc(100vh-220px)] w-full',
          isVideo && 'h-[350px]',
          displayInfo.isNote && 'h-[calc(100vh-180px)]',
        )}
      >
        {displayContent()}
      </div>
    </div>
  );
};

export default SelectedFileModal;
