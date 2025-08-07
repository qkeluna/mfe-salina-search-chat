/* eslint-disable no-underscore-dangle */
import { Skeleton } from '@/components/ui/skeleton';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { userVideoInfoService } from '@/dataServices/salina';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
import { FILE_TYPES } from '@/lib/constants';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IFolderFile } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useRef, useState } from 'react';
import { MdErrorOutline } from 'react-icons/md';
import { useMutation } from 'react-query';
import ActiveNoteCard from '../Notes/ActiveNoteCard';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import Heading from '../Typography/Heading';

interface Props {
  selectedFile: IFolderFile;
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

const SelectedFileModal = ({ selectedFile }: Props) => {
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

  // Render functions to display pdf, video, and note
  const renderPdfViewer = () => {
    if (!selectedFile._id) {
      return <ErrorMessage file_type={selectedFile.file_type || ''} />;
    }

    if (isLoadingFile) {
      return <Skeleton className="h-full w-full rounded-md" />;
    }

    if (loadedFileId === selectedFile._id && activePdfID?.file?.url) {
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

    return <Skeleton className="h-full w-full rounded-md" />;
  };

  const renderVideoPlayer = () => {
    if (!selectedFile.process_id) {
      return <ErrorMessage file_type={selectedFile.file_type || ''} />;
    }

    if (isLoadingVideo) {
      return <Skeleton className="h-full w-full rounded-md" />;
    }

    if (loadedVideoId === selectedFile.process_id) {
      return <VideoUploadPlayer key={selectedFile.process_id} />;
    }

    return <Skeleton className="h-full w-full rounded-md" />;
  };

  const renderNoteViewer = () => {
    if (!selectedFile._id) {
      return <ErrorMessage file_type="note" />;
    }

    return (
      <div className="h-[calc(100vh-220px)] w-full overflow-hidden rounded-md bg-background-main">
        <ActiveNoteCard noteid={selectedFile._id} close={() => {}} />
      </div>
    );
  };

  // Display file based on file type
  const displayFile = (file_type: string | undefined) => {
    if (!file_type) {
      return <ErrorMessage file_type="file" />;
    }

    if (FILE_TYPES.includes(file_type)) {
      return renderPdfViewer();
    }

    if (file_type === 'video' || file_type === 'audio') {
      return renderVideoPlayer();
    }

    if (file_type === 'note') {
      return renderNoteViewer();
    }

    return (
      <ErrorMessage file_type={file_type} message="Unsupported file type" />
    );
  };

  // Load PDF file when selectedFile changes
  useEffect(() => {
    const loadPdfFile = async () => {
      setIsVideo(false);

      if (
        !selectedFile._id ||
        !FILE_TYPES.includes(selectedFile.file_type || '')
      ) {
        return;
      }

      if (loadedFileId === selectedFile._id) return;

      setIsLoadingFile(true);
      try {
        const params = { file_id: selectedFile._id };
        const res = await getUrlMutation(params);

        if (res.data.length >= 1) {
          setActivePdfID({ file: res.data[0], page: 1 });
          setLoadedFileId(selectedFile._id);
        }
      } catch (error) {
        setLoadedFileId(null);
      } finally {
        setIsLoadingFile(false);
      }
    };

    loadPdfFile();
  }, [
    selectedFile._id,
    selectedFile.file_type,
    loadedFileId,
    getUrlMutation,
    setActivePdfID,
  ]);

  // Load video file when selectedFile changes
  useEffect(() => {
    const loadVideoFile = async () => {
      setIsVideo(true);

      if (
        !selectedFile.process_id ||
        (selectedFile.file_type !== 'video' &&
          selectedFile.file_type !== 'audio')
      ) {
        return;
      }

      if (loadedVideoId === selectedFile.process_id) return;

      setIsLoadingVideo(true);
      try {
        await getVideoInfoMutation({ _id: selectedFile.process_id });
        setLoadedVideoId(selectedFile.process_id);
      } catch (error) {
        setLoadedVideoId(null);
      } finally {
        setIsLoadingVideo(false);
      }
    };

    loadVideoFile();
  }, [
    selectedFile.process_id,
    selectedFile.file_type,
    loadedVideoId,
    getVideoInfoMutation,
  ]);

  // Reset states when file changes
  useEffect(() => {
    setLoadedFileId(null);
    setLoadedVideoId(null);
    setVideoLink('');
    setIsLoadingFile(false);
    setIsLoadingVideo(false);
  }, [selectedFile._id, setVideoLink]);

  // Send theme when theme changes
  useEffect(() => {
    if (pdfRef.current) {
      sendThemeToIframe(pdfRef);
    }
  }, [theme, sendThemeToIframe]);

  return (
    <div className="flex w-full flex-col gap-4 bg-input-and-foreground-main p-4">
      {selectedFile.file_type !== 'note' && (
        <>
          <Heading level={4} className="max-w-[90%] text-xl font-semibold">
            {selectedFile.file_name}
          </Heading>

          <p className="text-xs text-placeholder-dark">
            <span className="uppercase">{selectedFile.file_type} • </span>
            {bytesToMB(Number(selectedFile.file_size))}MB
          </p>
        </>
      )}

      <div
        className={cn(
          'h-[calc(100vh-220px)] w-full',
          isVideo && 'h-[350px]',
          selectedFile.file_type === 'note' && 'h-[calc(100vh-180px)]',
        )}
      >
        {displayFile(selectedFile.file_type)}
      </div>
    </div>
  );
};

export default SelectedFileModal;
