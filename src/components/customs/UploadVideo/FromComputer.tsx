/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import Upload from '@/assets/icons/Upload';
import SelectedVideo from '@/components/customs/UploadVideo/SelectedVideo';
import { Button } from '@/components/ui';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { MINIMUM_DURATION } from '@/lib/constants';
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
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { CaretRightIcon } from '@radix-ui/react-icons';
import { ChangeEvent, DragEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';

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
    addUploadFile,
    uploadToApp,
    addUploadedFile,
  } = useUploadStore();

  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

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

  /**
   * Video file that can be uploaded will be handled here. this will set the video file to be pushed to the state.
   *
   * @param {File} file
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */

  const handleVideoFileUpload = (file: File) => {
    // * this file extention does not have a metadata as of 2024 of coding
    if (
      file.name.includes('.flv') ||
      file.name.includes('.avi') ||
      file.name.includes('.wmv')
    ) {
      const newVid: UploadedFileProps = {
        title: file.name,
        id: Math.random() * 999,
        blobLink: '',
        duration: '',
        durationInSec: 0,
        type: 'video',
        file,
        to_be_summarized: true,
      };

      setFiles((prev) => [...prev, newVid]);
      return;
    }

    const videoUrl = URL.createObjectURL(file);

    const video = document.createElement('video');
    video.src = videoUrl;

    video.onloadedmetadata = () => {
      const duration = video.duration;

      if (video.duration < MINIMUM_DURATION) {
        return setError(modalLang.uploadVideo.err.upload.duration);
      }

      const newVid: UploadedFileProps = {
        title: file.name,
        id: Math.random() * 999,
        blobLink: videoUrl,
        duration: secondsToDuration(duration),
        durationInSec: duration,
        file,
        type: 'video',
        to_be_summarized: true,
      };

      setFiles((prev) => [...prev, newVid]);
    };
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

        setUploadFileModalOpen(false);
      }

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
          duration_in_seconds: files[0].durationInSec || 0,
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

            if (uploadFrom === 'myFiles') {
              addUploadFile(upload);
              resetState();
              closeModal();
              setLoading(true);
            } else {
              const uploadedFileProps = await convertFilesToUploadedFileProps([
                upload.upload.file,
              ]);

              setUploadToApp({
                UploadedFiles: uploadedFileProps,
                uploadedTo: 'chat',
                currentChatRoomId: chatroomIdFromParams || '',
              });

              setUploadVideoModalOpen(false);
            }
          },
        },
      );
    }
  };

  const acceptedInputFiles = () => {
    let acceptedFiles = '';

    if (canUploadDocuments) {
      acceptedFiles +=
        'application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, ';
    }

    if (canUploadVideos) {
      acceptedFiles +=
        'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv, ';
    }

    return acceptedFiles;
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
        <div
          id="from-computer-div"
          className={cn(
            'w-full mb-2 cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary-500 border-stroke-card group',
            dragging && 'border-primary-500',
            uploadFrom === 'chat' && 'p-1',
          )}
          onDragOver={(e) => dragOver(e, true)}
          onDragLeave={(e) => dragOver(e, false)}
          onDrop={dropHandler}
        >
          <Flex variant="startCentered" className="w-full gap-2">
            <Upload
              className={cn(
                'w-[5rem] [&>path]:fill-icon-main',
                uploadFrom === 'chat' && '[&>path]:fill-primary-500',
              )} // [&>path]:fill-primary-500
            />
            <div>
              <p className="text-base font-semibold text-text-paragraph">
                {uploadFrom === 'chat'
                  ? 'Supported Files'
                  : 'From your local device'}
              </p>
              <p className="text-sm uppercase text-placeholder-main">
                {canUploadVideos && modalLang.uploadVideo.validVids}
                {canUploadDocuments && modalLang.uploadFiles.validFiles}
              </p>
            </div>
            <CaretRightIcon
              className="ml-auto text-text-paragraph"
              width={30}
              height={30}
            />
          </Flex>
          <input
            type="file"
            name="file"
            accept={acceptedInputFiles()}
            multiple={maxFilesCanUpload !== 1}
            onChange={changeEvent}
            hidden
            value=""
          />
        </div>
      </label>

      {files?.map((file: IVid, ind) => (
        <SelectedVideo key={`file-${ind}`} vidInfo={file} remove={removeFile} />
      ))}

      {!!error.length && (
        <BodyText level={5} className="my-2 font-bold text-red-500">
          {error}
        </BodyText>
      )}

      {!!files.length && (
        <Button
          autoFocus
          id="video-upload-btn-video-file"
          disabled={
            // (!!error.length &&
            //   error === modalLang.uploadVideo.err.upload.exist) ||
            loading || isCreatingProcessId
          }
          className="w-full"
          type="submit"
          loading={loading || isCreatingProcessId}
        >
          {modalLang.uploadVideo.btn}
        </Button>
      )}
    </form>
  );
};

export default FromComputer;
