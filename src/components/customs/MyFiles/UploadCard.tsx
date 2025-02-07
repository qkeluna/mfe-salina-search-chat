/* eslint-disable consistent-return */
/* eslint-disable no-prototype-builtins */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import {
  useLinkUploadService,
  userVideoInfoService,
} from '@/dataServices/salina';
import useCreateVideoChatService, {
  CreateChatRoomPayload,
} from '@/dataServices/salina/createVideoChat';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { PromisedUploadRequest } from '@/hooks/useUploadNewWorkflow';
import { useVideoChunk } from '@/hooks/useVideoChunk';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
} from '@/lib/helpers/localforagehelper';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { videoType } from '@/lib/static/videoType';
import {
  formatBytes,
  getFileTypeForTranscript,
  getHostname,
  getTotalPercentage,
  uploadFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { IUploadRequestPayload } from '@/lib/typings/IBebotUpload';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { IPart, LinkProps, UploadedFileProps } from '@/lib/typings/IUpload';
import { cn, getFileExtension } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useFileServices } from '@/dataServices/bebot/getFiles';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useTheme } from '@/providers/ThemeProvider';
import Icon from '@/assets/icons/Icon';
import { chatLang } from '@/lib/lang/chatLang';
import Avatar from '../Chat/Avatar';
import ProgressBar from '../ProgressBar/ProgressBar';
import BodyText from '../Typography/BodyText';
import { Flex } from '../Wrappers';

// interface IVideo {
//   id: string;
//   video_url: string;
//   audio_url: string;
//   file_name: string;
//   source_file_type: string;
//   created_at: string;
//   video_base64?: string | ArrayBuffer | Blob | null;
//   audio_base64?: string | ArrayBuffer | Blob | null;
//   thumbnail?: string;
//   bebot_room_id?: string;
// }

type CreateFileIdAndRoomIdProps = {
  type?: string;
  transcriptionName?: string;
  progressBar: string;
  processId: string;
  fileName: string;
  fileType: string;
  videoSource: string;
  uploadedFileType: string;
  fileSize?: number;
  chat_room_id?: string;
  to_be_summarized?: boolean;
};

type RedirectPath = {
  path: string;
};

type CallbackParams = {
  message: string;
  clearUpload: (path?: RedirectPath) => void;
};

type FileCardProps = {
  upload: UploadedFileProps;
  callBackFunc?: (params: CallbackParams) => void;
  uploadFrom?: 'myFiles' | 'homeBlock' | 'chat' | 'chatAgent';
  isHistory?: boolean;
  currentChatRoomId?: string;
  isInAgents?: boolean;
};

type UploadStatus = {
  status: 'inTranscribe' | 'inTranscript' | 'inDlp' | 'inCreateProcessId';
} & (
  | {
      status: 'inTranscribe' | 'inDlp' | 'inCreateProcessId';
      processId: string;
    }
  | { status: 'inTranscript'; fileId: string }
);

const UploadCard = ({
  upload,
  callBackFunc,
  uploadFrom,
  isHistory,
  currentChatRoomId,
  isInAgents,
}: FileCardProps) => {
  const { socket } = useWebSocket();
  const { logsParameter: geoInfo } = useLogStore();
  const { userVideoInfo } = userVideoInfoService();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { singleFile } = useFileStore();
  const [uploadedInfo, setUploadedInfo] = useState<ITranscribeSchema>();
  const { setOpenUploadVideoModal } = useMainStore(['setOpenUploadVideoModal']);
  const [searchParams] = useSearchParams();

  const {
    createProcessId,
    getUploadLinks,
    CompleteUploadRequest,
    getVideoLinksMutation,
    pushAudioToSieve,
    abortUpload,
    getVideoLinksDao,
    useUploadVideoThumbnail,
  } = useUploadVideo();

  const { handleChunkVideo } = useVideoChunk();

  const { mutateAsync: getVideoLinksAsyncMutation } = getVideoLinksMutation();

  const isInChatRoom = searchParams.get('rid');

  const [progressBar, setProgressBar] = useState({
    transcribeProgress: 0,
    transcriptProgress: 0,
    transcoderProgress: 0,
  });

  // * FFMPEG ***********************

  const [loaded, setLoaded] = useState(false);
  const [uploadID, setuploadID] = useState<string>('');
  const [processID, setprocessID] = useState<string>('');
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

  // const [_, setTranscodedData] = useState<IVideo>({
  //   id: '',
  //   video_url: '',
  //   audio_url: '',
  //   file_name: 'input.mp3',
  //   source_file_type: 'video/mp4',
  //   created_at: '',
  //   video_base64: '',
  //   audio_base64: '',
  //   thumbnail: '',
  // });

  // * FFMPEG ***********************

  const [displayCurrentStatus, setDisplayCurrentStatus] = useState('');
  const [isUploaded, setIsUploaded] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<UploadStatus>();
  const [fileId, setFileId] = useState('');

  const { getFileProgressDao } = uploadProgressService();
  const { useCreateVideoChat } = useCreateVideoChatService();
  const { useLinkUpload } = useLinkUploadService();

  const { upload: FileUpload } = bebotUploadService();

  const { mutateAsync } = useMutation(useLinkUpload);
  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);
  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);
  const { mutateAsync: uploadMutation } = useMutation(FileUpload);

  const { uploadVideoFileMutaion } = useFileServices();

  const { mutate: uploadVideoFile } = uploadVideoFileMutaion();

  const { theme } = useTheme();

  const ffmpegRef = useRef(new FFmpeg());

  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/files/app.worker.js'),
    [],
  );

  // *filtering the upload either success or fail
  const handleFilterUploads = (redirect?: RedirectPath) => {
    const update = uploadToApp.UploadedFiles.filter(
      (item) => item.title !== upload.title,
    );

    setUploadToApp({ UploadedFiles: update });

    if (redirect && redirect.path) {
      window.location.href = redirect.path;
    }
  };

  const uploadMp4Process = async (params: {
    process_id: string;
    videoBlob: any;
    file: File;
  }) => {
    try {
      const response = await getUploadLinks({
        process_id: params.process_id,
        chunk_size: 10 * 1024 * 1024,
        extension: getFileExtension(params.file.name),
        // extension: 'mp4',
        file_size: params.videoBlob.size,
      });

      setuploadID(response.upload_id!);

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
    } catch (error) {
      console.log(error);
    }
  };

  const uploadVideo = (process_id_param: string) => {
    if (upload.type === 'video' && upload.file) {
      const videoBlob = new Blob([upload.file], {
        type: upload.file.type || 'video/mp4',
      });

      uploadMp4Process({
        process_id: process_id_param,
        videoBlob,
        file: upload.file,
      });
    }
  };

  const uploadMp3Process = async (params: {
    process_id: string;
    audioBlob: any;
    file: File;
  }) => {
    try {
      const response = await getUploadLinks({
        process_id: params.process_id,
        // extension: getFileExtension(params.file.name),
        extension: 'mp3',
        file_size: params.audioBlob.size,
      });

      PromisedUploadRequest(response.presigned_url[0], params.audioBlob).then(
        (response) => {
          console.log(response);
          setfileuploadstatus((prev) => ({
            ...prev,
            audio: true,
          }));
        },
      );
    } catch (error) {
      console.log(error);
    }
  };

  const transcode = async (process_id_param: string) => {
    if (upload.type !== 'video') return;

    const ffmpeg = ffmpegRef.current;
    await ffmpeg.writeFile('input.mp4', await fetchFile(upload.blobLink!));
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
    const videoBlob = new Blob([upload.file!], {
      type: upload.file!.type || 'video/mp4',
    });

    // const audioURL = URL.createObjectURL(
    //   new Blob([data.buffer], { type: 'audio/mp3' }),
    // );

    // const downloadLink = document.createElement("a");
    // downloadLink.href = audioURL;
    // downloadLink.download = "output.mp3";
    // document.body.appendChild(downloadLink);
    // downloadLink.click();
    // document.body.removeChild(downloadLink);

    setAudioBase64(audioBlob);
    setVideoBase64(videoBlob);

    uploadMp3Process({
      process_id: process_id_param,
      audioBlob,
      file: upload.file!,
    });

    // blobToBase64(audioBlob).then((_: any) => {
    //   // if (window.opener) {
    //   //   window.opener.postMessage(JSON.stringify({ audio: value }), "*");
    //   //   window.close();
    //   // } else {
    //   //   console.error("window.opener is null, using fallback");
    //   //   console.log({ value });
    //   //   // Implement a fallback mechanism, e.g., localStorage
    //   //   // localStorage.setItem("message", message);
    //   // }
    // });

    // blobToBase64(audioBlob).then((value: any) => {
    //   console.log("Audio", value);
    // });

    // blobToBase64(videoBlob).then((value: any) => {
    //   console.log("VIDEO", value);
    // });

    // videoRef.current.src = audioURL;

    // video file reader instance
    // const videoReader = new FileReader();
    // videoReader.readAsDataURL(videoBlob);
    // videoReader.addEventListener("load", (e: ProgressEvent<FileReader>) => {
    //   setVideoBase64(e.target?.result);
    // });

    // audio file reader instance
    const audioReader = new FileReader();
    audioReader.readAsDataURL(audioBlob);
    audioReader.addEventListener('load', () => {});

    // setTranscodedData({
    //   id: Math.floor(Math.random() * 100).toString(),
    //   video_url: upload.blobLink!,
    //   audio_url: audioURL,
    //   file_name: upload.file.name || 'input.mp3',
    //   source_file_type: upload.file.type || 'video/mp4',
    //   created_at: new Date().toISOString(),
    // });
  };

  const load = async () => {
    // const baseURL = "https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/esm";
    const ffmpeg = ffmpegRef.current;
    ffmpeg.on('log', ({ message }) => {
      console.log(message);
    });

    ffmpeg.on('progress', ({ progress: progressValue }) => {
      const calculatedProgress = Math.ceil(Math.abs(progressValue) * 100);

      if (progressValue <= 1) {
        setProgressBar((prev) => ({
          ...prev,
          transcoderProgress: calculatedProgress,
        }));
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

  const handleAbortUpload = async () => {
    try {
      await abortUpload({
        process_id: processID,
        upload_id: uploadID,
      });

      toast({
        variant: 'destructive',
        title: 'Upload aborted',
        description: 'The upload has been aborted.',
      });

      // deleteFileAttachment(index);
    } catch (error) {
      // const { message } = extractServerErrorMessage(error);
      // toast({
      //   variant: "destructive",
      //   title: toastLang.error,
      //   description: message,
      // });
    }
  };

  // * Create Process Id for the uploaded video
  const handleCreateProcessId = async ({ file }: { file: File }) => {
    try {
      if (upload.type === 'video') {
        const response = await createProcessId({
          duration_in_seconds: upload.durationInSec!,
          file_size: file.size || 0,
          transcription_name: file.name,
        });

        const processId = response.process_id;

        setprocessID(processId);

        uploadVideo(processId);

        transcode(processId);

        socket.emit('join_room', processId || '');

        setCurrentStatus({
          status: 'inCreateProcessId',
          processId,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  // * last progressbar for the file, video, or link to be completed
  const getUploadedProgess = async ({ fileId }: { fileId: string }) => {
    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      setDisplayCurrentStatus(responseProgress.data.status);

      // setProgressBar((prev) => ({
      //   ...prev,
      //   transcriptProgress: responseProgress.data,
      // }));

      // if (responseProgress.data !== 100 || responseProgress.status !== 'Done') {
      //   setTimeout(() => getUploadedProgess({ fileId }), 700);

      //   return;
      // }

      // setIsUploaded(true);
      // setCurrentStatus(undefined);
    } catch (error) {
      // const { message } = extractServerErrorMessage(error);
      // toast({
      //   variant: 'destructive',
      //   title: UPLOAD_LANG.transcript.error.title,
      //   description:
      //     message || UPLOAD_LANG.transcript.error.description(upload.title),
      // });

      console.error(error);

      if (
        (uploadFrom === 'chat' && callBackFunc) ||
        (isInAgents && callBackFunc)
      ) {
        handleFilterUploads();
        callBackFunc({
          message: upload.title!,
          clearUpload: handleFilterUploads,
        });
      }
    }
  };

  // * first to call when uploading documents
  const handleFileUpload = async ({ file }: { file: File }) => {
    const commonPayload: IUploadRequestPayload = {
      file_upload: [file],
      platform: 'unified',
      logs_parameter: geoInfo
        ? {
            ip: geoInfo.ip,
            city: geoInfo.city,
            region: geoInfo.region,
            country: geoInfo.country,
            country_name: geoInfo.country_name,
            country_code: geoInfo.country_code,
            country_code_iso3: geoInfo.country_code_iso3,
            latitude: geoInfo.latitude,
            longitude: geoInfo.longitude,
          }
        : undefined,
    };

    if (upload.to_be_summarized) {
      commonPayload.to_be_summarized = true;
    }

    if (isInChatRoom) {
      commonPayload.chat_room_id = isInChatRoom;
    }

    if (currentChatRoomId) {
      commonPayload.chat_room_id = currentChatRoomId!;
    }

    try {
      const response = await uploadMutation(commonPayload);

      getUploadedProgess({ fileId: response.data.files[0].file_id });

      setCurrentStatus({
        status: 'inTranscript',
        fileId: response.data.files[0].file_id,
      });
      setFileId(response.data.files[0].file_id);

      socket.emit('join_room', response.data.files[0].file_id);
    } catch (error) {
      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );

      if (uploadToApp.uploadedTo !== 'chatwithdocs') {
        handleFilterUploads();
      }

      // toast({
      //   variant: 'destructive',
      //   title: serverResponse || UPLOAD_LANG.fileUpload.error.title,
      //   description:
      //     message || UPLOAD_LANG.fileUpload.error.description(upload.title),
      // });
      console.error(error);
    }
  };

  // * generate roomId and fileId for the uploaded file, video, and link to be ready for chat with them with own chatroom
  const createFileIdAndRoomId = async (params: CreateFileIdAndRoomIdProps) => {
    const {
      fileName,
      processId,
      fileType,
      progressBar,
      videoSource,
      uploadedFileType,
      fileSize,
    } = params;

    const payload: CreateChatRoomPayload = {
      transcription_id: processId,
      file_name: fileName,
      extension: fileType,
      file_size: fileSize,
      platform: 'unified',

      file: {
        type: uploadedFileType ?? getHostname(videoSource),
        transcription_name: fileName,
        progress_bar: progressBar,
        processId,
      },
    };

    if (upload.to_be_summarized) {
      payload.to_be_summarized = true;
    }

    if (isInChatRoom) {
      payload.chat_room_id = isInChatRoom;
    }

    if (upload.chatroomId) {
      payload.chat_room_id = upload.chatroomId;
    }

    try {
      const response: any = await mutateCreateFileIdAndRoomId(payload);
      const fileId = response.file_id;
      // const roomId = upload.chatroomId;
      getUploadedProgess({
        fileId,
        // roomId,
        // processId,
        // fileType: uploadedFileType ?? getHostname(videoSource),
      });

      setCurrentStatus({ status: 'inTranscript', fileId });

      setFileId(fileId);
      socket.emit('join_room', fileId);
    } catch (error) {
      // const { message, serverResponse } = extractServerErrorMessage(error);

      // toast({
      //   variant: 'destructive',
      //   title: serverResponse || UPLOAD_LANG.createChatroom.error.title,
      //   description:
      //     message || UPLOAD_LANG.createChatroom.error.description(upload.title),
      // });
      console.error(error);
    }
  };

  // * get video information specially for transcribing video for the progressbar, recursion function
  const getVideoInfo = async ({
    processId,
    fileName,
  }: {
    processId: string;
    fileName?: string;
    hasVideoLink?: boolean;
    hasPIP?: boolean;
  }) => {
    const payload = {
      _id: processId,
      video_source: '',
      created_by: '',
      updated_by: '',
      process_status: '',
    };

    try {
      const response = await userVideoInfo(payload);
      const { data } = response;
      const transcription: ITranscribeSchema = data[0];
      const responseProcessId = transcription._id;
      const progressBarAsString = transcription.progress_bar.percentDone;
      const progressBarAsNumber =
        transcription.progress_bar.percentDoneAsNumber;
      const progressStatus = transcription.process_status;
      const displayStatus = transcription.current_process;

      // if (progressStatus === 'locked') {
      //   setCurrentStateInWords(progressStatus);

      //   toast({
      //     variant: 'default',
      //     title: chatWithVideo.noToken.error.title,
      //     description: chatWithVideo.creating.error.description,
      //   });
      //   resetZustandBot();

      //   redirectToHome();

      //   return '';
      // }

      setUploadedInfo(transcription);

      setDisplayCurrentStatus(displayStatus || chatLang.fileUploading);

      setProgressBar((prev) => ({
        ...prev,
        transcribeProgress: progressBarAsNumber,
      }));

      if (progressBarAsString !== '100%' || progressStatus !== 'done') {
        setTimeout(() => {
          getVideoInfo({ processId: responseProcessId });
        }, 1000);

        return;
      }

      // transcriptAnalyzer({ process_id: responseProcessId, type: 'idiom' });

      setCurrentStatus({
        status: 'inTranscribe',
        processId: responseProcessId,
      });

      const neededParams: CreateFileIdAndRoomIdProps = {
        fileName: transcription.transcription_name! || fileName!,
        processId: transcription._id,
        fileType: transcription.file_type,
        progressBar: transcription.progress_bar.percentDone,
        uploadedFileType: transcription.upload_file_type!,
        videoSource: transcription.video_source,
        fileSize: transcription.file_size_in_bytes!,
      };

      createFileIdAndRoomId(neededParams);
    } catch (error) {
      console.error(error);
      // const { message, serverResponse } = extractServerErrorMessage(error);

      // toast({
      //   variant: 'destructive',
      //   title: serverResponse || UPLOAD_LANG.getVideoInformation.error.title,
      //   description:
      //     message ||
      //     UPLOAD_LANG.getVideoInformation.error.description(upload.title),
      // });
    }

    // return '';
  };

  const PushToSieveProcess = async ({
    presigned_url,
    fileId,
    processId,
  }: {
    presigned_url: string;
    processId: string;
    fileId: string;
  }) => {
    await pushAudioToSieve({
      process_id: processId,
      url: presigned_url,
      file_id: fileId,
      chat_room_id: currentChatRoomId,
    })
      .then(async () => {
        if (videoBase64 && audioBase64) {
          const videoUrl = URL.createObjectURL(videoBase64 as Blob);
          const audioUrl = URL.createObjectURL(audioBase64 as Blob);
          Promise.all([
            await persistVideoDataIDB(processID, {
              id: processID,
              audio_url: audioUrl,
              file_name: upload.title || 'input.mp4',
              source_file_type: upload.type || 'video',
              created_at: '',
              thumbnail: '',
              video_url: videoUrl,
            }),
            await persistVideoBase64IDB(processID, videoBase64),
            await persistAudioBase64IDB(processID, audioBase64),
          ]).then(() => {
            setTimeout(async () => {
              if (upload.type === 'video') {
                await createFileIdAndRoomId({
                  fileName: upload.title || 'input.mp4',
                  processId: processID,
                  fileType: upload.type || 'video',
                  progressBar: '100%',
                  uploadedFileType: upload.type || 'video',
                  videoSource: upload.title || 'input.mp4',
                  fileSize: upload.file?.size || 1,
                });
              }
              if (callBackFunc) {
                callBackFunc({
                  message: upload.title!,
                  clearUpload: handleFilterUploads,
                });
              }
            }, 2000);
          });
        }
      })
      .catch(async (error) => {
        // if (error.response.data.error === "Token expired") {
        //   const response = await getNewToken();
        //   if (!response) return;
        //   PushToSieveProcess(, response?.access_token);
        //   return;
        // }

        console.log(error);
      });
  };

  const GetFileURLProcess = ({ fileId }: { fileId: string }) => {
    getVideoLinksAsyncMutation(
      {
        process_id: processID,
        file_type: 'mp4',
      },
      {
        onSuccess: async (response) => {
          if (response.data) {
            PushToSieveProcess({
              presigned_url: response.data.presigned_urls.converted,
              processId: processID,
              fileId,
            });
          }
        },
        onError: async (error: any) => {
          // if (error.response.data.error === "Token expired") {
          //   const response = await getNewToken();
          //   if (!response) return;
          //   GetFileURLProcess(response.access_token);
          //   return;
          // }

          console.log(error);
        },
      },
    );
  };

  const CompleteUploadProcess = async () => {
    await CompleteUploadRequest({
      upload_id: uploadID,
      process_id: processID,
      parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
    })
      .then(async (response) => {
        if (response.success === true) {
          if (upload.type === 'video' && upload.file) {
            uploadVideoFile(
              {
                transcription_id: processID,
                file_size: upload.file.size,
                platform: 'unified',
                file: {
                  type: uploadFileTypeChecker(
                    upload.file.name,
                  ).toLocaleLowerCase(),
                  transcription_name: upload.file.name,
                },
              },
              {
                onSuccess: async (response) => {
                  GetFileURLProcess({
                    fileId: response.data.file_id,
                  });
                },
              },
            );

            const responseLink = await getVideoLinksDao({
              file_type: 'mp4',
              process_id: processID,
            });

            const thumbnail = await getVideoCover(
              responseLink.data.presigned_urls.raw,
            );

            useUploadVideoThumbnail({
              extension: 'jpg',
              thumbnail,
              process_id: processID,
            });
          }
        }
      })
      .catch(async (error) => {
        // if (error.message === "Token expired") {
        //   const response = await getNewToken();
        //   if (!response) return;
        //   CompleteUploadProcess(response.access_token);
        //   return;
        // }
        console.log(error);
      });
  };

  // * first to call when uploading video or audio files
  // const uploadVideoFile = async ({ file }: { file: File }) => {
  //   // const splitText = files[0].title?.split('.');
  //   // const fileType = splitText[splitText.length - 1];

  //   const payload = {
  //     data: {
  //       app_from: 'unified_app',
  //       transcription_name: file.name,
  //     },
  //     file,
  //   };

  //   try {
  //     const response = await mutateUploadVideo(payload);
  //     getVideoInfo({ processId: response.process_id });

  //     setCurrentStatus({
  //       status: 'inTranscribe',
  //       processId: response.process_id,
  //     });
  //   } catch (error) {
  //     // const update = uploadToApp.UploadedFiles.filter(
  //     //   (item) => item.title !== upload.title,
  //     // );

  //     handleFilterUploads();

  //     toast({
  //       variant: 'destructive',
  //       title: UPLOAD_LANG.videUpload.error.title,
  //       description: UPLOAD_LANG.videUpload.error.description(upload.title),
  //     });
  //   }
  // };

  // * process the link after downloading from dlp to be ready for transcribing '
  // const processLink = async ({ processId }: { processId: string }) => {
  //   try {
  //     const response = await mutateAsyncProcessVid({
  //       process_id: processId,
  //     });

  //     getVideoInfo({ processId: response.process_id });

  //     setCurrentStatus({
  //       status: 'inTranscribe',
  //       processId: response.process_id,
  //     });
  //   } catch (error) {
  //     console.error(error);
  //     // const { message, serverResponse } = extractServerErrorMessage(error);

  //     // toast({
  //     //   variant: 'destructive',
  //     //   title: serverResponse || UPLOAD_LANG.linkProcess.error.title,
  //     //   description:
  //     //     message || UPLOAD_LANG.linkProcess.error.description(upload.title),
  //     // });
  //   }
  // };

  // * first to call when uploading links 'YouTube Link and other supported links'
  const uploadLink = async ({ link }: LinkProps) => {
    const payload = {
      transcription_name: link,
      video_source: link,
      app_from: 'unified_app',
    };
    try {
      const response = await mutateAsync(payload);

      if (response.cached) {
        getVideoInfo({ processId: response.process_id! });

        // setProgressBar((prev) => ({
        //   ...prev,
        //   dlpProgress: 100,
        // }));
        return;
      }

      // setSocketUrl({
      //   dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
      // });

      setCurrentStatus({
        status: 'inDlp',
        processId: response.process_id!,
      });

      // setTimeout(() => {
      //   state.link = '';
      // }, 1500);
    } catch (error) {
      setOpenUploadVideoModal(false);

      // const update = uploadToApp.UploadedFiles.filter(
      //   (item) => item.title !== upload.title,
      // );
      let redirect: RedirectPath = { path: '' };

      if (uploadFrom === 'chat') {
        redirect = {
          path: '/home',
        };
      }

      handleFilterUploads(redirect);

      // toast({
      //   variant: 'destructive',
      //   title: serverResponse || UPLOAD_LANG.linkUpload.error.title,
      //   description:
      //     message || UPLOAD_LANG.linkUpload.error.description(upload.title),
      // });
      console.error(error);
    }
  };

  // * accumulate all the progress from all the endpoints that has progressbar in it
  const getProgressBarPercentage = () => {
    if (upload.type === 'file') {
      return getTotalPercentage([progressBar.transcriptProgress]);
    }

    if (upload.type === 'link') {
      return getTotalPercentage([
        // progressBar.dlpProgress,
        progressBar.transcribeProgress,
        progressBar.transcriptProgress,
      ]);
    }

    return getTotalPercentage([
      progressBar.transcoderProgress,
      progressBar.transcriptProgress,
    ]);
  };

  // * handle situations after upload
  const handleFinishedUpload = async () => {
    if (isUploaded) {
      if (uploadFrom === 'myFiles') {
        setTimeout(() => {
          if (singleFile.refetch) {
            singleFile.refetch();
          }

          handleFilterUploads();
        }, 2000);
      }
    }
  };

  // const saveVideoForTranscoding = async () => {
  //   if (upload.type === 'video') {
  // await generateVideoThumbnails(upload.file, 2, 'file').then(
  //   (res: string[]) => {
  //     setTranscodedData({
  //       id: '',
  //       video_url: URL.createObjectURL(upload.file!),
  //       audio_url: '',
  //       file_name: upload.file.name || 'input.mp3',
  //       source_file_type: upload.file.type || 'video/mp4',
  //       created_at: new Date().toISOString(),
  //       thumbnail: res[1],
  //       video_source: upload.file,
  //     });
  //     navigate(MAIN_ROUTES.VIDEO_TRANSCRIPTION);
  //   },
  // );
  //   }
  // };

  // * call the necessary function based on their current status
  useEffect(() => {
    if (!loaded) return;
    // if (upload.currentStatus === 'transcribe') {
    //   getVideoInfo({ processId: upload.processId! });

    //   return;
    // }

    if (upload.currentStatus === 'transcript') {
      getUploadedProgess({ fileId: upload.fileId! });
      return;
    }

    if (upload.type === 'link') {
      uploadLink({ link: upload.link });
    }

    if (upload.type === 'file') {
      handleFileUpload({ file: upload.file });
    }

    if (upload.type === 'video' && loaded && upload.file) {
      handleCreateProcessId({ file: upload.file });
    }
  }, [loaded]);

  // * update the file status
  useEffect(() => {
    // * remove the file that is already successfully uploaded and do you neccesarry logic callback function is also provided

    handleFinishedUpload();

    // console.log(upload, currentStatus);

    if (currentStatus?.status === 'inCreateProcessId') {
      // console.log('dlp', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            processId: currentStatus.processId,
            currentStatus: 'createProcessId',
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }

    if (currentStatus?.status === 'inDlp') {
      // console.log('dlp', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            processId: currentStatus.processId,
            currentStatus: 'dlp',
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }

    if (currentStatus?.status === 'inTranscribe') {
      // console.log('transcribe', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            processId: currentStatus.processId,
            currentStatus: 'transcribe',
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }

    if (currentStatus?.status === 'inTranscript') {
      // console.log('transcipt', currentStatus);
      const update = uploadToApp.UploadedFiles.map((item) => {
        if (item.title === upload.title) {
          return {
            ...item,
            fileId: currentStatus.fileId,
            currentStatus: 'transcript',
          };
        }
        return item;
      });
      setUploadToApp({ UploadedFiles: update });
    }
  }, [isUploaded, currentStatus]);

  // * get the file progress text extraction
  useEffect(() => {
    if (fileId) {
      socket.on(`extraction_status_${fileId}`, (data: any) => {
        const parsedData = JSON.parse(data) as {
          status: string;
          progress_bar: number;
          error?: string;
        };

        if (parsedData.error) {
          setDisplayCurrentStatus(parsedData.error);
          handleFilterUploads();

          toast({
            variant: 'destructive',
            title: 'Error',
            description: parsedData.error,
          });
          return;
        }

        setProgressBar((prev) => ({
          ...prev,
          transcriptProgress: parsedData.progress_bar,
        }));
        setDisplayCurrentStatus(parsedData.status);

        if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
          socket.off(`extraction_status_${fileId}`);
          setIsUploaded(true);
          setCurrentStatus(undefined);

          if (callBackFunc) {
            callBackFunc({
              message: upload.title!,
              clearUpload: handleFilterUploads,
            });
          }
        }
      });
    }

    return () => {
      socket.off(`extraction_status_${fileId}`);
    };
  }, [fileId]);

  useEffect(() => {
    if (processID) {
      socket.on('transcription_response', (data: string) => {
        const parseData = JSON.parse(data);

        if (parseData) {
          if (
            parseData.hasOwnProperty('status') &&
            parseData.status === 'done'
          ) {
            setProgressBar((prev) => ({
              ...prev,
              transcribeProgress: 100,
            }));

            setCurrentStatus({
              status: 'inTranscribe',
              processId: upload.processId!,
            });

            const neededParams: CreateFileIdAndRoomIdProps = {
              fileName: upload.title!,
              processId: processID,
              fileType: upload.type,
              progressBar: '100%',
              uploadedFileType: upload.type,
              videoSource: upload.title!,
              fileSize: 1,
            };

            createFileIdAndRoomId(neededParams);
          } else {
            setProgressBar((prev) => ({
              ...prev,
              transcribeProgress: parseData.progress,
            }));
          }
        }
      });
    }
  }, [processID]);

  useEffect(() => {
    if (fileuploadstatus.audio && fileuploadstatus.video) {
      if (processID?.trim() !== '' && uploadID?.trim() !== '') {
        if (totalChunkSize === chunckParts.length) {
          setTimeout(() => {
            CompleteUploadProcess();
            console.log('complete upload process');
          }, 1000);
        }
      }
    }
  }, [fileuploadstatus, processID, uploadID, chunckParts, totalChunkSize]);

  useEffect(() => {
    if (!loaded) {
      load(); // load ffmpeg
    }

    const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    const handleUnload = async () => {
      if (uploadID) {
        await handleAbortUpload();
      }
      handleFilterUploads();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
      ffmpegRef.current.terminate();
      setLoaded(false);
    };
  }, []);

  useEffect(() => {
    crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
      console.log({ event });

      if (!event.data) {
        toast({
          variant: 'destructive',
          title: 'Cross Origin',
          description: 'Cross-Origin Isolation is not supported',
        });

        handleFilterUploads();
      }
    };
  }, []);

  // * UI for uploading in homepage first block
  if (
    uploadFrom === 'homeBlock' ||
    uploadFrom === 'chat' ||
    uploadFrom === 'chatAgent'
  ) {
    return (
      <Flex variant="centeredEnd" className={cn('w-full flex-col  mb-4')}>
        {(uploadFrom === 'chat' || uploadFrom === 'chatAgent') && (
          <Avatar isFor="user" />
        )}
        <div
          className={cn(
            'w-full rounded-lg',
            uploadFrom === 'homeBlock' && 'w-full p-0',
            isHistory && 'w-[20rem]',
            uploadFrom === 'chat' && 'max-w-[400px]',
          )}
        >
          <div
            className={cn(
              'bg-transparent px-2 py-2 rounded-md border border-solid border-stroke-card text-text-paragraph',
              theme !== 'light' && 'bg-user-chat',
            )}
          >
            <Flex variant="startCentered" className="w-full gap-1">
              <div
                className={cn(
                  'w-[2.5rem]',
                  uploadedInfo?.upload_file_type === 'audio' && 'w-[2rem] mr-2',
                )}
              >
                {videoType[
                  getFileTypeForTranscript({ transcriptInfo: uploadedInfo! }) ||
                    (upload.type === 'file' && 'file') ||
                    'video'
                ] || (
                  <Icon.Unknown className="w-full -mt-2 aspect-square fill-icon-main" />
                )}
              </div>
              <div className="w-9/12 mb-1">
                <a
                  href={uploadedInfo?.video_source}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    'pointer-events-none',
                    // !uploadedInfo?.video_source && 'pointer-events-none',
                  )}
                >
                  <BodyText
                    className="w-full font-semibold truncate hover:underline"
                    level={4}
                  >
                    {uploadedInfo?.transcription_name || upload.title}
                  </BodyText>
                </a>
                <Flex variant="startCentered" className="gap-1">
                  <BodyText
                    level={5}
                    className="font-medium !text-[.65rem] uppercase"
                  >
                    {getFileTypeForTranscript({
                      transcriptInfo: uploadedInfo!,
                    }) ||
                      (upload.type === 'file' &&
                        getFileExtension(upload.title).toUpperCase()) ||
                      chatWithVideo.fileType.unknown}
                  </BodyText>

                  <div className="w-1 h-1 rounded-full bg-icon-main" />

                  <BodyText level={5}>
                    {!uploadedInfo?.file_size_in_bytes
                      ? chatWithVideo.uploaded.estimating
                      : formatBytes(uploadedInfo?.file_size_in_bytes)}
                  </BodyText>
                </Flex>
              </div>
            </Flex>

            {!isHistory && (
              <div className="space-y-[.1rem]">
                <div className="flex items-center justify-between w-full">
                  <div className="w-full truncate">
                    <BodyText
                      className="w-full mt-1 ml-1 font-semibold truncate"
                      level={5}
                    >
                      {displayCurrentStatus}
                    </BodyText>
                  </div>
                </div>
                {displayCurrentStatus !== 'locked' && (
                  <div className="flex items-center justify-center w-full gap-4 mx-auto bg-red-500/0">
                    <ProgressBar
                      className="border-none"
                      innerClassName={cn(
                        'bg-red-500',
                        getProgressBarPercentage() < 50 && 'bg-[#FBCC42]',
                        getProgressBarPercentage() >= 50 && 'bg-[#3090FB]',
                        getProgressBarPercentage() === 100 && 'bg-[#32D291]',
                      )}
                      progress={`${getProgressBarPercentage()}`}
                      hasStatus
                      statusClassname="text-[.9rem] font-semibold ml-1 text-text-paragraph"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Flex>
    );
  }

  return (
    <div className="bg-stroke-card w-[31rem] rounded-md p-3 h-[13rem] mb-5">
      <div className="bg-background-main h-full rounded-md text-center flex flex-col px-3 justify-center items-center text-[14px]">
        <p>{displayCurrentStatus}</p>

        <div className="flex items-center justify-center w-full gap-4 mx-auto bg-red-500/0">
          <ProgressBar
            className="border-none"
            innerClassName={cn(
              'bg-red-500',
              getProgressBarPercentage() < 50 && 'bg-[#FBCC42]',
              getProgressBarPercentage() >= 50 && 'bg-[#3090FB]',
              getProgressBarPercentage() === 100 && 'bg-[#32D291]',
            )}
            progress={`${getProgressBarPercentage()}`}
            hasStatus
          />
        </div>
      </div>
    </div>
  );
};

export default UploadCard;
