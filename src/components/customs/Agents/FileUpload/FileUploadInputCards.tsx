/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { InfoCircleFilled } from '@/assets/icons';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { buboyFileUploadService } from '@/dataServices/buboy/fileUpload';
import useUploadVideo from '@/hooks/useUploadVideo';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { getFileTypeIcons } from '@/lib/helpers/getFileTypeIcon';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { videoFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import useInstructBotFileStore, {
  CustomFile,
} from '@/zustand/stores/instructBotFileStore';
import { Dot } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
import ProgressBar from '../../ProgressBar/ProgressBar';

interface Props {
  item: CustomFile;
  index: number;
}

const FileUploadInputCards = ({ item, index }: Props) => {
  const {
    deleteFileAttachment,
    addFile,
    isFileUploadProgressError,
    isFileDeleting,
    setIsUploadingVideo,
    fileErrorMessage,
    removeS3urlByIndex,
    fileAttachment,
  } = useInstructBotFileStore();
  const { getUploadUrl, abortUpload } = buboyFileUploadService();
  const { handleChunkVideo } = useUploadVideo();

  const [handleHover, setHandleHover] = useState(false);
  const [progressBar, setProgressBar] = useState(0);
  const [videoStatusMessage, setVideoStatusMessage] = useState('');
  const [abortFile, setAbortFile] = useState(false);

  const removeFileExtension = (fileName: string) => {
    return fileName.replace(/\.[^/.]+$/, '');
  };

  const handleUploadVideo = async () => {
    setIsUploadingVideo(true);
    try {
      const response = await getUploadUrl({
        file_size: item.size,
        file_type: convertMimeToExtension(item?.type).toLowerCase(),
        chunk_size: 1024 * 1024 * 10,
      });

      addFile(index, response.file_path, response.upload_id);

      handleChunkVideo(
        item,
        response.presigned_url,
        response,
        setProgressBar,
        setAbortFile,
        setVideoStatusMessage,
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleAbortUpload = async () => {
    try {
      await abortUpload({
        file_path: item.filePath!,
        upload_id: item.uploadId!,
      });

      const videoFileIndexes = fileAttachment
        .map((file, idx) => (videoFileTypeChecker(file?.name) ? idx : -1))
        .filter((idx) => idx !== -1);

      const videoIndex = videoFileIndexes.indexOf(index);
      removeS3urlByIndex(videoIndex);

      deleteFileAttachment(index);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const handleUpload = async () => {
      if (videoFileTypeChecker(item?.name)) {
        handleUploadVideo();
      }
    };

    // Check if fileList has changed and call handleUpload
    if (item) {
      handleUpload();
    }
  }, [item]);

  useEffect(() => {
    if (abortFile) {
      handleAbortUpload();
    }
  }, [abortFile]);

  useEffect(() => {
    if (progressBar === 100) {
      setIsUploadingVideo(false);
    }
  }, [progressBar]);

  useEffect(() => {
    // abort or delete file from s3 if user closes or navigates away from the page
    const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
      event.preventDefault();
      await handleAbortUpload();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [item]);

  return (
    <div>
      {progressBar !== 100 && videoFileTypeChecker(item?.name) ? (
        <div
          key={`upload-file-card-${item.name}`}
          className="flex flex-col gap-1 p-2 border border-stroke-card bg-white mt-2 rounded-md max-w-[300px]"
        >
          <div className="flex items-start gap-2">
            <span>{getFileTypeIcons(item.name)}</span>

            <div className="relative flex flex-col w-full text-xs font-semibold">
              <p className="break-all line-clamp-1">
                {removeFileExtension(item.name)}
              </p>

              <p className="flex items-center">
                <span className="text-xs font-normal">
                  {convertMimeToExtension(item?.type)}
                </span>
                <Dot />
                <span className="text-xs font-normal">
                  {bytesToMB(item?.size)} mb
                </span>
              </p>
            </div>
          </div>

          {isFileUploadProgressError ? (
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5 ml-1">
                <div className="text-xs text-red-500">Upload Failed</div>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <div className="w-4 h-4 p-0 m-0 ">
                      <InfoCircleFilled
                        height={16}
                        width={16}
                        color="#033158"
                        className="cursor-pointer"
                      />
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="px-2 py-1 w-80" align="start">
                    {videoStatusMessage || fileErrorMessage}
                  </HoverCardContent>
                </HoverCard>
              </div>
              <div
                className={cn(
                  'text-xs cursor-pointer text-red-500 underline',
                  isFileDeleting && 'pointer-events-none opacity-50',
                )}
                onClick={() => {
                  if (videoFileTypeChecker(item?.name)) {
                    handleAbortUpload();
                  } else {
                    deleteFileAttachment(index);
                  }
                }}
              >
                Delete
              </div>
            </div>
          ) : (
            <div className="flex flex-col w-full">
              {/* <p className="w-full px-1 text-xs truncate ">
                {progressBar.transcriptStatus ||
                  'Reeling in those sweet, sweet words 🎥🔍'}
              </p> */}
              <div className="flex items-center justify-between px-1">
                <ProgressBar
                  className="border-none"
                  innerClassName={cn(
                    'bg-red-500',
                    progressBar < 50 && 'bg-[#FBCC42]',
                    progressBar >= 50 && 'bg-[#3090FB]',
                    progressBar === 100 && 'bg-[#32D291]',
                  )}
                  progress={`${progressBar || 0}`}
                  hasStatus
                  statusClassname="text-xs"
                />
                {/* <p>{progressBar || 0}</p> */}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          key={`upload-file-card-${item.name}`}
          className="flex flex-col gap-1 p-2 border border-stroke-card bg-white mt-2 rounded-md max-w-[300px]"
          onMouseEnter={() => setHandleHover(true)}
          onMouseLeave={() => setHandleHover(false)}
        >
          <div className="flex items-start gap-2">
            <span>{getFileTypeIcons(item.name)}</span>

            <div className="relative flex flex-col w-full text-xs font-semibold">
              <p className="break-all line-clamp-1">
                {removeFileExtension(item.name)}
              </p>

              <p className="flex items-center">
                <span className="text-xs font-normal">
                  {convertMimeToExtension(item?.type)}
                </span>
                <Dot />
                <span className="text-xs font-normal">
                  {bytesToMB(item?.size)} mb
                </span>
              </p>
            </div>

            <div
              className={cn(
                'cursor-pointer ',
                isFileDeleting && 'pointer-events-none opacity-50',
                handleHover && 'bg-gray-200 duration-300 rounded-full',
              )}
              onClick={() => {
                if (videoFileTypeChecker(item?.name)) {
                  handleAbortUpload();
                } else {
                  deleteFileAttachment(index);
                }
              }}
            >
              <IoClose size={20} className="text-textPrimary-400/60" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploadInputCards;
