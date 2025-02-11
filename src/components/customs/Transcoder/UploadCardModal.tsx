/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useTheme } from '@/providers/ThemeProvider';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import UploadCircle from '@/assets/icons/UploadCircle';
import { Button } from '@/components/ui';
import {
  secondsToDuration,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { IVid } from '@/lib/typings/ILinkUpload';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import { ClockIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { LuLoader2 } from 'react-icons/lu';
import { useStopwatch } from 'react-timer-hook';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useLocation } from 'react-router-dom';
import { useMainStore } from '@/zustand/stores/mainStore';
import BodyText from '../Typography/BodyText';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import SelectedVideo from '../UploadVideo/SelectedVideo';

// Define component props
interface Props {
  // fromChat?: boolean;
  callBackFunc?: () => void;
}

const UploadCardModal = ({ callBackFunc }: Props) => {
  // Refs for video element and FFmpeg instance
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ffmpegRef = useRef(new FFmpeg());

  // State hooks for managing component state
  const [file, setFile] = useState<File>();
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [ffmpegError, setFfmpegError] = useState<boolean>(false);
  const [videoURL, setVideoURL] = useState('');
  const [dragging, setDragging] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loaded, setLoaded] = useState(false);

  const { minutes, seconds, reset } = useStopwatch();
  const { setUploadToApp } = useUploadStore();
  const { theme } = useTheme();
  const { closeModal } = useMainStore(['closeModal']);

  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');

  // Worker for cross-origin isolation checking
  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/chats/app.worker.js'),
    [],
  );

  // Function to load FFmpeg
  const load = async (retryCount = 0) => {
    const MAX_RETRIES = 3;

    // const baseURL = "https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/esm";
    const ffmpeg = ffmpegRef.current;
    ffmpeg.on('log', ({ message }) => {
      console.log(message);
    });

    ffmpeg.on('progress', ({ progress }) => {
      if (progress <= 1) {
        setUploadProgress(Math.ceil(Math.abs(progress) * 100));
      }
    });

    // toBlobURL is used to bypass CORS issue, urls with the same
    // domain can be used directly.
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`/chats/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`/chats/ffmpeg-core.wasm`, 'application/wasm'),
        workerURL: await toBlobURL(
          `/chats/ffmpeg-core.worker.js`,
          'text/javascript',
        ),
      });
      setLoaded(true);
    } catch (error) {
      console.log('FFmpeg load error:', error);

      if (retryCount < MAX_RETRIES) {
        load(retryCount + 1);
      } else {
        setFfmpegError(true);

        setTimeout(() => {
          closeModal();
        }, 3000);
      }
    }
  };

  const setUploadVideo = ({ file }: { file: File }) => {
    const slicedfile = file;
    const blob = new Blob([slicedfile], { type: slicedfile.type });
    const url = URL.createObjectURL(blob);
    setVideoURL(url);
    setFile(slicedfile);
  };

  // Function to handle video file upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const handleVideoFileUpload = (file: any) => {
    // if (!videoFileTypeChecker(file.name)) {
    //   setError(modalLang.uploadVideo.err.upload.fileType);
    //   return;
    // }

    // const isAlreadyUploaded = files.filter(
    //   (uploaded: IVid) => uploaded.title === file.name,
    // ).length;

    // if (isAlreadyUploaded)
    //   return setError(modalLang.uploadVideo.err.upload.exist);

    setUploadVideo({ file });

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
      };

      //   if (isInMyFiles || isInHomeCard) {
      //     newVid.to_be_summarized = true;
      //   }

      // setFiles([newVid]);
      // * uncomment the bottom line and comment the top line if you want to
      // * make multiple upload.
      setFiles((prev) => [...prev, newVid]);
      return;
    }

    const videoUrl = URL.createObjectURL(file);

    const video = document.createElement('video');
    video.src = videoUrl;

    // eslint-disable-next-line consistent-return
    video.onloadedmetadata = () => {
      const { duration } = video;

      if (video.duration < 30) {
        return setError(
          'Please ensure that the video duration is a minimum of 30 seconds or longer.',
        );
      }

      const newVid: UploadedFileProps = {
        title: file.name,
        id: Math.random() * 999,
        blobLink: videoUrl,
        duration: secondsToDuration(duration),
        durationInSec: duration,
        file,
        type: 'video',
      };

      //   if (isInMyFiles || isInHomeCard) {
      //     newVid.to_be_summarized = true;
      //   }

      // setFiles([newVid]);
      // * uncomment the bottom line and comment the top line if you want to
      // * make multiple upload.
      setFiles((prev) => [...prev, newVid]);
    };
  };

  // Function to check file before upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const uploadChecker = (file: any) => {
    // * when mutiple uploads just return immediately to dont accept new files when reached the limit
    // * change the max upload size to your desire

    if (files.length >= 1) {
      // setError(modalLang.uploadVideo.err.upload.limit);
      return;
    }

    const isAlreadyUploaded =
      files.filter((uploaded: IVid) => uploaded.title === file.name).length > 0;

    if (isAlreadyUploaded) {
      setError('Duplicate files are not accepted.');
      return;
    }

    if (videoFileTypeChecker(file.name)) {
      handleVideoFileUpload(file);
      setError('');
    }
  };

  // Function to handle file drop
  const dropHandler = (e: any) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);
    // filesFromDrop.map((file: any) => handleVideoFileUpload(file));

    // eslint-disable-next-line @typescript-eslint/no-shadow
    filesFromDrop.slice(0, 1).map((file: any) => uploadChecker(file));
  };

  // Function to handle drag over
  const dragOver = (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  // Function to handle change event
  const changeEvent = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, 1)
      ?.map((slicedfile: any) => uploadChecker(slicedfile));
  };

  // Function to remove a file
  const removeFile = useCallback(
    (id: number) => {
      // eslint-disable-next-line @typescript-eslint/no-shadow
      const filtered = files.filter((file: IVid) => file.id !== id);
      setFiles(filtered);
      setError('');

      setUploadProgress(0);
      ffmpegRef.current.terminate();
      setLoaded(false);
      setTimeout(() => {
        load();
        reset();
        setLoading(false);
        // window.location.reload();
      }, 1500);
    },
    [ffmpegRef],
  );

  // Function to handle form submission
  const submitHandler = (e: any) => {
    e.preventDefault();
    // transcode video
    setLoading(true);
    setUploadToApp({
      UploadedFiles: files,
      uploadedTo: isInDocument ? 'transcript-chat' : 'chat',
    });
    callBackFunc?.();
  };

  // useEffect to load FFmpeg and handle termination
  useEffect(() => {
    if (!loaded) {
      console.log('Loading ffmpeg');
      load(); // load ffmpeg
    }

    return () => {
      ffmpegRef.current.terminate();
      setLoaded(false);
    };
  }, []);

  // useEffect to check cross-origin isolation
  useEffect(() => {
    crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
    };
  }, []);

  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {videoURL !== '' && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          ref={videoRef}
          controls
          src={videoURL}
          height={0}
          width={0}
          className="opacity-0"
          title={file?.name || 'input.mp4'}
        />
      )}
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="text-center font-bold mb-2 text-[#000]">
          {modalLang.uploadFiles.heading}
        </Heading>

        <SubHeading
          level={3}
          className="text-center mb-2 text-[#697586] font-medium"
        >
          {modalLang.uploadVideo.subHeading}
        </SubHeading>
        <br />
        <div className="mt-3 space-y-[.1rem]">
          <p className="text-[.77rem] text-[#697586CC] font-normal">
            Please note that you can only upload 1 video at this time.
          </p>
        </div>
        <br />
      </div>

      {/* UPLOAD FROM COMPUTER */}
      <form onSubmit={submitHandler}>
        {files.length === 0 && (
          <label>
            {loaded ? (
              <div
                id="transcoder-input-file-upload"
                className={cn(
                  'flex flex-col items-center justify-center gap-3 w-full mb-2 cursor-pointer rounded-lg border border-dashed px-4 py-6 transition-colors hover:border-primary-500 border-gray-500 group',
                  dragging && 'border-primary-500',
                  !loaded && 'opacity-[0.5] pointer-events-none',
                )}
                onDragOver={(e) => dragOver(e, true)}
                onDragLeave={(e) => dragOver(e, false)}
                onDrop={dropHandler}
              >
                <UploadCircle
                  className={cn(
                    'text-[#141B34]',
                    theme !== 'light' && 'text-icon-main',
                  )}
                />

                <div className=" flex flex-col min-[365px]:flex-row items-center gap-1 font-medium text-text-paragraph text-base">
                  <span className="underline underline-offset-4">
                    Click to upload
                  </span>
                  <span>or Drop files here</span>
                </div>

                <p
                  className={cn(
                    'text-sm uppercase text-[#697586CC] w-[80%] break-words text-center',
                    theme !== 'light' && 'text-placeholder-main',
                  )}
                >
                  AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV, WAV,
                  WEBM, WMV
                </p>

                <input
                  disabled={!loaded}
                  type="file"
                  name="file"
                  accept="audio/aac, .aac, .avi, .ogg, video/x-flv, video/quicktime, video/mp4, audio/mpeg, audio/mp3, audio/wav, audio/webm, audio/ogg, video/webm, video/ogg"
                  multiple={false}
                  onChange={changeEvent}
                  hidden
                  value=""
                />
              </div>
            ) : (
              <div className="w-full flex items-center justify-center h-[190px]">
                {ffmpegError ? (
                  <p className="font-bold text-red-500 text-xs">
                    Failed to load ffmpeg. Please try again.
                  </p>
                ) : (
                  <motion.div
                    className="opacity-[0.5]"
                    animate={{
                      rotate: -360,
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                    }}
                  >
                    <LuLoader2 size={35} className="text-text-paragraph" />
                    {/* <LoaderCircle size={35} className="text-text-paragraph" /> */}
                  </motion.div>
                )}
              </div>
            )}
          </label>
        )}

        {files?.map((item: IVid, ind) => (
          <SelectedVideo
            key={`file-${ind}`}
            vidInfo={item}
            remove={removeFile}
            isModal
            progress={uploadProgress}
          />
        ))}

        {!!error.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {error}
          </BodyText>
        )}

        {!!files.length && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={loading || uploadProgress > 0}
            className="w-full mt-2"
            type="submit"
          >
            {uploadProgress > 0 ? 'Please wait...' : 'Upload'}
          </Button>
        )}
        {!!files.length && (
          <span className="mb-2 text-xxs flex items-center gap-1 my-2 text-text-paragraph">
            {seconds > 0 && (
              <>
                <ClockIcon /> {minutes.toString().padStart(2, '0')}:
                {seconds.toString().padStart(2, '0')}
              </>
            )}
          </span>
        )}
      </form>
    </div>
  );
};

export default UploadCardModal;
