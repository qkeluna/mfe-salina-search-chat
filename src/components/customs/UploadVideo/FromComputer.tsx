/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import SelectedVideo from '@/components/customs/UploadVideo/SelectedVideo';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import TranscoderVModel from '@/core/service/Transcoder';
import { Transcoder } from '@/core/viewModel/Transcoder';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { convertFilesToUploadedFileProps } from '@/lib/helpers/fileConverter';
import {
  fileTypeChecker,
  secondsToDuration,
  uploadFileTypeChecker,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { modalLang } from '@/lib/lang/modalLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { UploadCardProps, UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { ClockIcon } from 'lucide-react';
import { ChangeEvent, DragEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStopwatch } from 'react-timer-hook';
import AnimatedText from '../AnimatedLoader/AnimatedText';
import FileUploadInputCard from '../Transcoder/FileUploadInputCard';
import BodyText from '../Typography/BodyText';

interface Props {
  setActiveMode: (mode: 'none' | 'upload' | 'link') => void;
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  maxFilesCanUpload?: number;
  uploadFrom?: 'chat' | 'project' | 'myFiles';
}

// * just add multipleFiles in props of this component to accept multiple files
const FromComputer = ({
  maxFilesCanUpload = 1,
  setActiveMode,
  canUploadDocuments,
  canUploadVideos,
  uploadFrom,
}: Props) => {
  const { createProcessIdMutation } = useUploadVideo();

  const { mutate: createProcessIdMutate, isLoading: isCreatingProcessId } =
    createProcessIdMutation();
  // const { setIsUploadToManifest, isUploadToManifest } = useFileStore();

  const { user } = useAuthStore();

  const { closeModal } = useMainStore(['closeModal']);
  const { setUploadFileModalOpen, setUploadVideoModalOpen } = useChatStore([
    'setUploadFileModalOpen',
    'setUploadVideoModalOpen',
  ]);

  const {
    resetState,
    isVerifyingLink,
    setUploadToApp,
    uploadToApp,
    addUploadedFile,
  } = useUploadStore();

  const { addOperation, removeOperation } = useCriticalOperationsStore();

  const { minutes, seconds, start, reset } = useStopwatch();

  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);
  const [extractedDuration, setExtractedDuration] = useState<number | null>(
    null,
  );
  const [isConvertingVideo, setIsConvertingVideo] = useState(false);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  const ResumableUpload: Transcoder = useMemo(
    () =>
      new TranscoderVModel({
        onError: () => {
          closeModal();
          toast({
            title: 'Error',
            description: 'Failed to load ffmpeg, please try again.',
            variant: 'destructive',
            duration: 3000,
          });
        },
      }),
    [],
  );

  /**
   * Checks if a file can be uploaded based on various conditions.
   *
   * @param {File} file - The file to be checked for upload.
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */

  const uploadChecker = (file: File) => {
    if (files.length >= maxFilesCanUpload && maxFilesCanUpload !== 1) {
      return; // add some error message if necessary
    }

    const isAlreadyUploaded = files.filter(
      (uploaded: IVid) => uploaded.title === file.name,
    ).length;

    if (isAlreadyUploaded) {
      setError(modalLang.uploadVideo.err.upload.exist);
      return;
    }

    // Reset files if not allowing multiple files
    if (maxFilesCanUpload === 1) {
      setFiles([]);
    }

    // Check if the file is a video and video uploads are allowed
    if (videoFileTypeChecker(file.name) && canUploadVideos) {
      handleVideoFileUpload(file);
      setError('');
      return;
    }

    // Check if the file is a document and document uploads are allowed
    if (fileTypeChecker(file.name) && canUploadDocuments) {
      handleFileUpload(file); // Upload the document file
      setError('');
      return;
    }

    // If none of the above conditions are met, set an error for invalid file type
    setError(modalLang.uploadVideo.err.upload.fileType);
  };

  const handleFileUpload = (file: any) => {
    const newFile: UploadedFileProps = {
      title: file.name,
      id: Math.random() * 999,
      type: 'file',
      duration: '',
      file,
    };

    newFile.to_be_summarized = true;

    setFiles((prev) => [...prev, newFile]);
  };

  // Extract video duration using the Transcoder service
  const extractDuration = async (file: File): Promise<number> => {
    try {
      const duration = await ResumableUpload.extractDuration(file);
      setExtractedDuration(duration);
      return duration;
    } catch (err) {
      console.error('Error extracting duration:', err);
      return 0;
    }
  };

  const handleVideoConversion = async (file: File): Promise<Uint8Array> => {
    const conversionOperationId = `transcoding_conversion_${file.name}_${Date.now()}`;

    addOperation({
      id: conversionOperationId,
      type: 'transcoding',
      description: `Converting ${file.name} to MP4`,
      startedAt: Date.now(),
    });

    try {
      const convertedData = await ResumableUpload.convertToMp4(
        file,
        (progress: number) => {
          console.warn(`Conversion progress: ${Math.round(progress * 100)}%`);
        },
      );

      removeOperation(conversionOperationId);

      return convertedData;
    } catch (err) {
      console.error('Conversion failed:', err);
      removeOperation(conversionOperationId);

      throw err;
    }
  };

  /**
   * Video file that can be uploaded will be handled here. this will set the video file to be pushed to the state.
   *
   * @param {File} file
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */

  const handleVideoFileUpload = async (file: File) => {
    // handleReset();
    // setUploadVideo({ file });

    let processedFile = file;
    let processDuration: number | null = null;

    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';

    // check if the file extension should be converted to mp4
    if (modalLang.uploadVideo.convertFormats.includes(fileExtension)) {
      try {
        // setStatusFn({
        //   success: true,
        //   message: 'Initializing process',
        // });

        start();
        setIsConvertingVideo(true);

        processDuration = await extractDuration(file);
        setExtractedDuration(processDuration);

        const convertedData = await handleVideoConversion(file);

        // create a Blob from the Uint8Array then create a File from the Blob
        const convertedBlob = new Blob([new Uint8Array(convertedData)], {
          type: 'video/mp4',
        });
        const newFileName = file.name.replace(/\.[^/.]+$/, '.mp4');
        processedFile = new File([convertedBlob], newFileName, {
          type: 'video/mp4',
        });

        if (!processedFile || processedFile.size === 0) {
          throw new Error('Conversion produced invalid file');
        }

        // setUploadVideo({ file: processedFile });

        // uncomment to test download the converted video
        // const downloadUrl = URL.createObjectURL(processedFile);
        // const a = document.createElement('a');
        // a.href = downloadUrl;
        // a.download = processedFile.name || 'converted-video.mp4';
        // document.body.appendChild(a);
        // a.click();
        // document.body.removeChild(a);
        // URL.revokeObjectURL(downloadUrl);

        // seTtranscodingProgress(0);
        // setIsTranscoding(false);
        setIsConvertingVideo(false);

        reset(undefined, false);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to process video file';
        setError(errorMessage);
        setIsConvertingVideo(false);

        reset(undefined, false);
        return;
      }
    }

    // Validate duration
    let videoDuration = processDuration;

    if (!videoDuration) {
      const videoUrl = URL.createObjectURL(processedFile);
      const video = document.createElement('video');
      video.src = videoUrl;

      await new Promise<void>((resolve) => {
        video.onloadedmetadata = () => {
          videoDuration = video.duration;
          URL.revokeObjectURL(videoUrl);
          setExtractedDuration(videoDuration);
          resolve();
        };
        video.onerror = () => {
          URL.revokeObjectURL(videoUrl);
          resolve();
        };
      });
    }

    if (!videoDuration || videoDuration < 30) {
      setError(
        'Please ensure that the video duration is a minimum of 30 seconds or longer.',
      );
      return;
    }

    // Create video entry with processed file
    const videoUrl = URL.createObjectURL(processedFile);
    const newVid: UploadedFileProps = {
      title: processedFile.name,
      id: Math.random() * 999,
      blobLink: videoUrl,
      duration: secondsToDuration(videoDuration),
      file: processedFile,
      durationInSec: videoDuration,
      type: 'video',
      to_be_summarized: true,
    };

    setFiles((prev) => [...prev, newVid]);
    setError('');
  };

  /**
   * This will handle the drop event of the file.
   *
   * @param {DragEvent<HTMLDivElement>} e - accept the drag event
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */
  const dropHandler = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);

    filesFromDrop
      .slice(0, maxFilesCanUpload)
      .map((file: any) => uploadChecker(file));
  };

  const dragOver = (e: DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  /**
   * This will handle the change event of the file.
   *
   * @param {ChangeEvent<HTMLInputElement>} e - accept the change event
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */
  const changeEvent = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, maxFilesCanUpload)
      ?.map((file: any) => uploadChecker(file));
  };

  const removeFile = (id: number) => {
    const filtered = files.filter((file: IVid) => file.id !== id);
    setFiles(filtered);
    setError('');
  };

  const submitHandler = async (e: any) => {
    e.preventDefault();

    if (files[0].type === 'file') {
      if (uploadToApp.UploadedFiles.length > 0) {
        files.forEach((file) => {
          addUploadedFile(file);
        });
      } else {
        setUploadToApp({
          UploadedFiles: files,
          uploadedTo: uploadFrom || 'chat',
        });
      }

      setUploadFileModalOpen(false);
      closeModal();
      return;
    }

    if (files[0].type === 'video') {
      const file = files[0].file;

      const isVideo =
        uploadFileTypeChecker(
          files[0].file?.name.toLowerCase() || '',
        ).toLowerCase() === 'video';

      createProcessIdMutate(
        {
          duration_in_seconds: files[0].durationInSec || extractedDuration || 0,
          file_size: file?.size || 0,
          transcription_name: file?.name || '',
        },
        {
          onSuccess: async (response) => {
            let upload: UploadCardProps;

            if (isVideo) {
              upload = {
                id: response.process_id,
                user_id: user._id,
                type: 'video',
                upload: { file: file as File },
                status: 'PROCESSING' as const,
              };
            } else {
              upload = {
                id: response.process_id,
                user_id: user._id,
                type: 'audio',
                upload: { file: file as File },
                status: 'PROCESSING' as const,
              };
            }

            const uploadedFileProps = await convertFilesToUploadedFileProps([
              upload.upload.file,
            ]);

            setUploadToApp({
              UploadedFiles: uploadedFileProps,
              uploadedTo: uploadFrom || 'chat',
              currentChatRoomId: chatroomIdFromParams || '',
            });
            resetState();
            closeModal();
            setLoading(true);
            setUploadVideoModalOpen(false);
          },
        },
      );
    }
  };

  useEffect(() => {
    setActiveMode(!files.length ? 'none' : 'upload');

    if (files.length >= maxFilesCanUpload && maxFilesCanUpload !== 1) {
      setError(modalLang.uploadVideo.err.upload.limit);
    }
  }, [files.length]);

  return (
    <form onSubmit={submitHandler}>
      <label className={cn('', isVerifyingLink && 'pointer-events-none')}>
        {files.length === 0 && (
          <FileUploadInputCard
            isDragging={dragging}
            disabled={isConvertingVideo}
            changeEvent={changeEvent}
            dragOver={(e, isOver) => dragOver(e, isOver)}
            dropHandler={dropHandler}
            type={canUploadDocuments ? 'document' : 'media'}
            uploadFrom={uploadFrom}
          />
        )}
      </label>

      {files?.map((file: IVid, ind) => (
        <SelectedVideo key={`file-${ind}`} vidInfo={file} remove={removeFile} />
      ))}

      {isConvertingVideo && (
        <div className="my-2 mb-2 flex items-center gap-1 text-xs text-placeholder-dark">
          <p className="flex h-[1.2rem] items-center gap-1">
            <ClockIcon className="h-4 w-4" />
            <span>
              {minutes.toString().padStart(2, '0')}:
              {seconds.toString().padStart(2, '0')}
            </span>
            {' - '}
          </p>

          {isConvertingVideo && <AnimatedText />}
        </div>
      )}

      {!!error.length && (
        <BodyText level={5} className="my-2 font-bold text-red-500">
          {error}
        </BodyText>
      )}

      {!!files.length && (
        <Button
          autoFocus
          id="video-upload-btn-video-file"
          disabled={loading || isCreatingProcessId || isConvertingVideo}
          className="mt-2 w-full focus-visible:ring-0 focus-visible:ring-transparent"
          type="submit"
          loading={loading || isCreatingProcessId || isConvertingVideo}
        >
          {modalLang.uploadVideo.btn}
        </Button>
      )}
    </form>
  );
};

export default FromComputer;
