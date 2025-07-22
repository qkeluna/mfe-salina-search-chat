/* eslint-disable no-underscore-dangle */
import { Skeleton } from '@/components/ui/skeleton';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { userVideoInfoService } from '@/dataServices/salina';
import { FILE_TYPES } from '@/lib/constants';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IFolderFile } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { MdErrorOutline } from 'react-icons/md';
import { useMutation } from 'react-query';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import Heading from '../Typography/Heading';

interface Props {
  selectedFile: IFolderFile;
}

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

  // Render functions to display pdf and video
  const renderPdfViewer = () => {
    if (!selectedFile._id) {
      return (
        <p className="bg-accent-main/25 text-accent-main font-semibold text-xs flex items-center gap-2 p-2 rounded-md">
          <MdErrorOutline size={16} />
          Failed to load file due to missing file ID
        </p>
      );
    }

    if (isLoadingFile) {
      return <Skeleton className="w-full h-full rounded-md" />;
    }

    if (loadedFileId === selectedFile._id && activePdfID?.file?.url) {
      return (
        <iframe
          className="w-full h-[calc(100vh-220px)] !border-0 !outline-0 !bg-background-main scrollbar rounded-md"
          title="PDF Viewer"
          src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
            activePdfID.file.url,
          )}#page=${activePdfID.page}&pagemode=none`}
        />
      );
    }

    return <Skeleton className="w-full h-full rounded-md" />;
  };

  const renderVideoPlayer = () => {
    if (!selectedFile.process_id) {
      return (
        <p className="bg-accent-main/25 text-accent-main font-semibold text-xs flex items-center gap-2 p-2 rounded-md">
          <MdErrorOutline size={16} />
          Failed to load {selectedFile.file_type} due to missing process ID
        </p>
      );
    }

    if (isLoadingVideo) {
      return <Skeleton className="w-full h-full rounded-md" />;
    }

    if (loadedVideoId === selectedFile.process_id) {
      return <VideoUploadPlayer key={selectedFile.process_id} />;
    }

    return <Skeleton className="w-full h-full rounded-md" />;
  };

  const displayFile = (file_type: string | undefined) => {
    if (!file_type) {
      return (
        <p className="bg-accent-main/25 text-accent-main font-semibold text-xs flex items-center gap-2 p-2 rounded-md">
          <MdErrorOutline size={16} />
          Failed to load file due to missing file type
        </p>
      );
    }

    if (FILE_TYPES.includes(file_type)) {
      return renderPdfViewer();
    }

    if (file_type === 'video' || file_type === 'audio') {
      return renderVideoPlayer();
    }

    return (
      <p className="bg-accent-main/25 text-accent-main font-semibold text-xs flex items-center gap-2 p-2 rounded-md">
        <MdErrorOutline size={16} />
        Unsupported file type
      </p>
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

  return (
    <div className="flex flex-col p-4 gap-4 w-full">
      <Heading level={4} className="font-semibold text-xl max-w-[90%]">
        {selectedFile.file_name}
      </Heading>

      <p className="text-placeholder-dark text-xs">
        <span className="uppercase">{selectedFile.file_type} • </span>
        {bytesToMB(Number(selectedFile.file_size))}MB
      </p>

      <div
        className={cn('w-full h-[calc(100vh-220px)]', isVideo && 'h-[350px]')}
      >
        {displayFile(selectedFile.file_type)}
      </div>
    </div>
  );
};

export default SelectedFileModal;
