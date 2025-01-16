/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '@/providers/ThemeProvider';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { useStopwatch } from 'react-timer-hook';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { useSearchParams } from 'react-router-dom';
import { useVideoChunk } from '@/hooks/useChunkVideo';
import { IPart, IPushAudioToSieveRequestPayload } from '@/lib/typings/ISalina';
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { IVid } from '@/lib/typings/ILinkUpload';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Button } from '@/components/ui';
import { ClockIcon } from '@radix-ui/react-icons';
import {
  secondsToDuration,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMutation } from 'react-query';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
} from '@/lib/helpers/localforagehelper';
import blobToBase64 from '@/lib/helpers/blobToBase64';
import { IVideo } from '@/schema/video';
import { LuLoader2 } from 'react-icons/lu';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import BodyText from '../Typography/BodyText';
import SelectedVideo from '../UploadVideo/SelectedVideo';

// Define component props
interface Props {
  fromChat?: boolean;
  callBackFunc?: () => void;
}

const UploadCardModal = ({ fromChat, callBackFunc }: Props) => {
  // Refs for video element and FFmpeg instance
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ffmpegRef = useRef(new FFmpeg());

  // State hooks for managing component state
  const [searchParams, setSearchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const uploadId = searchParams.get('uploadId');

  const [file, setFile] = useState<File>();
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [videoURL, setVideoURL] = useState('');
  const [dragging, setDragging] = useState<boolean>(false);
  const [chunckParts, setchunckParts] = useState<IPart[]>([]);
  const [totalChunkSize, settotalChunkSize] = useState<number>(0);
  const [fileuploadstatus, setfileuploadstatus] = useState({
    audio: false,
    video: false,
  });
  const [audioBase64, setAudioBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();
  const [videoBase64, setVideoBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();
  const [, setTranscodedData] = useState<IVideo>({
    id: '',
    video_url: '',
    audio_url: '',
    file_name: 'input.mp3',
    source_file_type: 'video/mp4',
    created_at: '',
    video_base64: '',
    audio_base64: '',
    thumbnail: '',
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loaded, setLoaded] = useState(false);

  const { minutes, seconds, start, reset } = useStopwatch();
  const { theme } = useTheme();

  // Custom hooks for video chunking and uploading
  const { handleChunkVideo } = useVideoChunk();
  const {
    createProcessId,
    getUploadLinks,
    abortUpload,
    completeUploadRequest,
    promisedUploadRequest,
    getVideoLinksDao,
    pushAudioToSieve,
  } = useUploadVideo();

  const { user } = useAuthStore();

  // Worker for cross-origin isolation checking
  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/chats/app.worker.js'),
    [],
  );

  // Mutation hook for getting video links
  const { mutateAsync: getVideoLinksMutation } = useMutation(getVideoLinksDao);

  // Function to load FFmpeg
  const load = async () => {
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
    await ffmpeg.load({
      coreURL: await toBlobURL(`/chats/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`/chats/ffmpeg-core.wasm`, 'application/wasm'),
      workerURL: await toBlobURL(
        `/chats/ffmpeg-core.worker.js`,
        'text/javascript',
      ),
    });
    setLoaded(true);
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

    // handleVideoFileUpload(arrayOfFiles[0]);
    // uploadChecker(arrayOfFiles[0]);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, 1)
      ?.map((slicedfile: any) => uploadChecker(slicedfile));

    if (e.target.files && e.target.files.length > 0) {
      const slicedfile = e.target.files[0];
      const blob = new Blob([slicedfile], { type: slicedfile.type });
      const url = URL.createObjectURL(blob);
      setVideoURL(url);
      setFile(slicedfile);
    }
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

  // Function to upload MP4 process
  const uploadMp4Process = async (params: {
    process_id: string;
    videoBlob: any;
    file: any;
  }) => {
    try {
      const response = await getUploadLinks({
        process_id: params.process_id,
        chunk_size: 10 * 1024 * 1024,
        extension: 'mp4',
        file_size: params.videoBlob.size,
      });

      console.log({ response });

      if (response.upload_id !== null) {
        setSearchParams(
          (prev) => {
            prev.append('uploadId', response.upload_id!);
            return prev;
          },
          { replace: true },
        );
      }

      handleChunkVideo(
        params.file,
        response.presigned_url,
        setchunckParts,
      ).then((value) => {
        console.log('Chunking upload response', value);
        settotalChunkSize(value);
        setfileuploadstatus((prev) => ({
          ...prev,
          video: true,
        }));
      });
    } catch (errors) {
      console.log(errors);
    }
    getUploadLinks({
      process_id: params.process_id,
      chunk_size: 10 * 1024 * 1024,
      extension: 'mp4',
      file_size: params.videoBlob.size,
    });
  };

  // Function to upload video
  const uploadVideo = (process_id_param: string) => {
    if (file) {
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      uploadMp4Process({
        process_id: process_id_param,
        file,
        videoBlob,
      });
    }
  };

  // Function to upload MP3 process
  const uploadMp3Process = async (params: {
    process_id: string;
    audioBlob: any;
    decodedToken: string;
  }) => {
    try {
      const response = await getUploadLinks({
        process_id: params.process_id,
        extension: 'mp3',
        file_size: params.audioBlob.size,
      });

      promisedUploadRequest(response.presigned_url[0], params.audioBlob).then(
        (res) => {
          console.log(res);
          setfileuploadstatus((prev) => ({
            ...prev,
            audio: true,
          }));
        },
      );
    } catch (err) {
      console.log(err);
    }
  };

  // Function to transcode video to MP3
  const transcode = async (process_id_param: string) => {
    // if (file && file.type === "audio/mp3") return
    const ffmpeg = ffmpegRef.current;
    await ffmpeg.writeFile('input.mp4', await fetchFile(videoURL));
    await ffmpeg.exec([
      '-i',
      'input.mp4',
      '-af',
      'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
      '-b:a',
      '64k',
      'output.mp3',
    ]);
    const fileData = await ffmpeg.readFile('output.mp3');
    const data = new Uint8Array(fileData as ArrayBuffer);
    const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
    const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

    if (videoRef.current) {
      // pause(); //stop stopwatch
      const audioURL = URL.createObjectURL(
        new Blob([data.buffer], { type: 'audio/mp3' }),
      );

      setAudioBase64(audioBlob);
      setVideoBase64(videoBlob);

      const decodedToken = user.token;

      console.log({ title: videoRef.current.title });

      uploadMp3Process({
        process_id: process_id_param,
        audioBlob,
        decodedToken,
      });

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      blobToBase64(audioBlob).then((value: any) => {
        console.log(value);
      });

      // audio file reader instance
      const audioReader = new FileReader();
      audioReader.readAsDataURL(audioBlob);
      audioReader.addEventListener('load', () => {});

      setTranscodedData({
        id: Math.floor(Math.random() * 100).toString(),
        video_url: videoURL,
        audio_url: audioURL,
        file_name: files[0].title || 'input.mp3',
        source_file_type: file?.type || 'video/mp4',
        created_at: new Date().toISOString(),
      });
    }
  };

  // Function to create a process ID
  const createProcessID = async () => {
    if (videoRef.current) {
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      try {
        const response = await createProcessId({
          file_size: videoBlob.size,
          transcription_name: videoRef.current.title,
          duration_in_seconds: videoRef.current.duration,
        });

        const { process_id } = response;
        console.log(process_id);

        // Video block
        uploadVideo(process_id);
        // Audio block
        transcode(process_id);
        setSearchParams(
          (prev) => {
            prev.append('processId', process_id);
            return prev;
          },
          { replace: true },
        );
      } catch (err) {
        console.log(err);
      }
    }
  };

  // Function to handle form submission
  const submitHandler = (e: any) => {
    e.preventDefault();
    console.log(e);
    // transcode video

    setLoading(true);
    createProcessID();
    start();
  };

  // Function to handle abort upload
  const handleAbortUpload = async () => {
    try {
      await abortUpload({
        process_id: processId?.trim()!,
        upload_id: uploadId?.trim()!,
      });

      // deleteFileAttachment(index);
    } catch (err) {
      console.log(err);
    }
  };

  // Function to push audio to sieve
  const PushToSieveProcess = async (presigned_url: string) => {
    const payload: IPushAudioToSieveRequestPayload = {
      url: presigned_url,
      process_id: processId!,
    };

    await pushAudioToSieve(payload)
      .then(async () => {
        if (videoBase64 && audioBase64) {
          const videoUrl = URL.createObjectURL(videoBase64 as Blob);
          const audioUrl = URL.createObjectURL(audioBase64 as Blob);
          Promise.all([
            await persistVideoDataIDB(processId!, {
              id: processId!,
              audio_url: audioUrl,
              file_name: files[0].title || 'input.mp4',
              source_file_type: files[0].type || 'video',
              created_at: '',
              thumbnail: '',
              video_url: videoUrl,
            }),
            await persistVideoBase64IDB(processId!, videoBase64),
            await persistAudioBase64IDB(processId!, audioBase64),
          ]).then(() => {
            setTimeout(() => {
              // if (CONFIG.SALINA_URL) {
              //   window.location.href = `${CONFIG.SALINA_URL}/${fromChat === 'chat' ? `chat?rid=${rid}&processId=${processID}` : `video/transcription?processId=${processID}`}`;
              // }
              if (fromChat) {
                if (callBackFunc) {
                  callBackFunc();
                }
              } else {
                // window.location.href = `http://localhost:5174/transcriptions/transcription?processId=${processId}`;
                window.location.href = `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${processId}`;
              }
            }, 2000);
          });
        }
      })
      .catch(async (err) => {
        console.log(err);
      });
  };

  // Function to get file URL process
  const GetFileURLProcess = () => {
    getVideoLinksMutation(
      {
        process_id: processId!,
        file_type: 'mp4',
      },
      {
        onSuccess: async (response) => {
          if (response.data) {
            PushToSieveProcess(response.data.presigned_urls.converted);
          }
        },
        onError: async (err: any) => {
          console.log(err);
        },
      },
    );
  };

  // Function to complete upload process
  const CompleteUploadProcess = async () => {
    completeUploadRequest({
      upload_id: uploadId!,
      process_id: processId!,
      parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
    })
      .then((response) => {
        if (response.success === true) {
          GetFileURLProcess();
        }
      })
      .catch(async (err) => {
        console.log(err);
      });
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

  // useEffect to handle upload completion
  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (fileuploadstatus.audio && fileuploadstatus.video) {
      if (processId?.trim() !== '' && uploadId?.trim() !== '') {
        if (totalChunkSize === chunckParts.length) {
          setTimeout(() => {
            CompleteUploadProcess();
          }, 3000);
        }
      }
    } else if (files.length > 0) {
      const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
        event.preventDefault();
        await handleAbortUpload();
      };

      window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
  }, [fileuploadstatus, processId, uploadId, chunckParts, totalChunkSize]);

  // useEffect(() => {
  //   resetUploadStore();
  // }, []);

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
                {/* <Upload
                className={cn(
                  "w-[5rem] [&>path]:fill-black"
                  //   uploadFrom === "/chat" && "[&>path]:fill-primary-500"
                )} // [&>path]:fill-primary-500
              /> */}
                <Icon.UploadCircle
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
            disabled={
              // (!!error.length &&
              //   error === modalLang.uploadVideo.err.upload.exist) ||
              loading || uploadProgress > 0
            }
            className="w-full mt-2"
            type="submit"
            // loading={loading}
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

      {/* {activeMode === 'none' && (
            <Flex variant="centered" className="gap-4 my-8">
              <div className="border-t flex-1 border-[#CBD5E1]" />
              <BodyText level={4}>OR</BodyText>
              <div className="border-t flex-1 border-[#CBD5E1]" />
            </Flex>
          )} */}

      {/* INSERT YT LINK */}
      {/* {activeMode !== 'upload' && (
            <FromLink
              setActiveMode={setActiveMode}
              isInHomeCard={isInHomeCard}
              multipleFiles={multipleFiles}
            />
          )} */}
    </div>
  );
};

export default UploadCardModal;
