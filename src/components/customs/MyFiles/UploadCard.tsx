/* eslint-disable consistent-return */
/* eslint-disable no-prototype-builtins */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFileServices } from '@/dataServices/bebot/getFiles';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import {
  useLinkUploadService,
  userVideoInfoService,
} from '@/dataServices/salina';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { PromisedUploadRequest } from '@/hooks/useUploadNewWorkflow';
import { useVideoChunk } from '@/hooks/useVideoChunk';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
} from '@/lib/helpers/localforagehelper';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import {
  formatBytes,
  getFileTypeForTranscript,
  getTotalPercentage,
  uploadFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { chatLang } from '@/lib/lang/chatLang';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transcriptionProcessLang } from '@/lib/lang/transcriptionProcessLang';
import { videoType } from '@/lib/static/videoType';
import { IUploadRequestPayload } from '@/lib/typings/IBebotUpload';
import { IProject } from '@/lib/typings/IProject';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { IPart, LinkProps, UploadedFileProps } from '@/lib/typings/IUpload';
import { cn, getFileExtension } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import Avatar from '../Chat/Avatar';
import ProgressBar from '../ProgressBar/ProgressBar';
import BodyText from '../Typography/BodyText';
import { Flex, TooltipWrapper } from '../Wrappers';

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
  selectedProject?: IProject;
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
  selectedProject,
}: FileCardProps) => {
  const queryClient = useQueryClient();
  const { socket } = useWebSocket();
  const { logsParameter: geoInfo } = useLogStore();
  const { userVideoInfo } = userVideoInfoService();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { singleFile, setCurrentFileId } = useFileStore();
  const { setOpenUploadVideoModal } = useMainStore(['setOpenUploadVideoModal']);
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  const [searchParams, setSearchParams] = useSearchParams();

  const socketConnectionRef = useRef<{ [fileId: string]: NodeJS.Timeout }>({});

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
  const source = searchParams.get('source');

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
  const [uploadedInfo, setUploadedInfo] = useState<ITranscribeSchema>();

  // * FFMPEG ***********************

  const [displayCurrentStatus, setDisplayCurrentStatus] = useState(
    transcriptionProcessLang.createProcessID,
  );
  const [isUploaded, setIsUploaded] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<UploadStatus>();
  const [fileId, setFileId] = useState('');

  const { getFileProgressDao } = uploadProgressService();
  const { useLinkUpload } = useLinkUploadService();

  const { upload: FileUpload } = bebotUploadService();

  const { mutateAsync } = useMutation(useLinkUpload);
  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);
  const { mutateAsync: uploadMutation } = useMutation(FileUpload);

  const { uploadVideoFileMutaion } = useFileServices();

  const { mutate: uploadVideoFile } = uploadVideoFileMutaion();

  const { theme } = useTheme();

  const { updateProjectFiles } = projectHistoryService();

  const { mutateAsync: updateProjectMutation } =
    useMutation(updateProjectFiles);

  const ffmpegRef = useRef(new FFmpeg());

  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/files/app.worker.js'),
    [],
  );

  const handleInsertFilesInProject = async () => {
    if (!selectedProject) return;

    updateProjectMutation(
      {
        id: selectedProject.id!,
        add_files: [fileId],
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          await queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Files have been added to the project',
            duration: 3000,
          });
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
            duration: 3000,
          });
        },
        onSettled: () => {
          setRefetchSingleProject(false);
        },
      },
    );
  };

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
      setDisplayCurrentStatus(transcriptionProcessLang.createS3Link);

      const response = await getUploadLinks({
        process_id: params.process_id,
        chunk_size: 10 * 1024 * 1024,
        extension: getFileExtension(params.file.name),
        // extension: 'mp4',
        file_size: params.videoBlob.size,
      });

      setDisplayCurrentStatus(
        transcriptionProcessLang.transcoding(
          uploadFileTypeChecker(params.file.name).toLocaleLowerCase(),
        ),
      );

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
      setDisplayCurrentStatus(transcriptionProcessLang.uploadS3);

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
      setDisplayCurrentStatus(
        transcriptionProcessLang.error('uploading audio'),
      );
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
    setDisplayCurrentStatus(transcriptionProcessLang.createProcessID);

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
    } catch (error) {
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

    if (upload.project_id) {
      commonPayload.project_id = upload.project_id;
    }

    try {
      const response = await uploadMutation(commonPayload);

      getUploadedProgess({ fileId: response.data.files[0].file_id });

      setCurrentStatus({
        status: 'inTranscript',
        fileId: response.data.files[0].file_id,
      });
      setFileId(response.data.files[0].file_id);
      setCurrentFileId(response.data.files[0].file_id);

      socket.emit('join_room', response.data.files[0].file_id);
    } catch (error) {
      if (uploadToApp.uploadedTo !== 'chatwithdocs') {
        handleFilterUploads();
      }

      console.error(error);
    }
  };

  // * get video information specially for transcribing video for the progressbar, recursion function
  const getVideoInfo = async ({
    processId,
  }: {
    processId: string;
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

      setCurrentStatus({
        status: 'inTranscribe',
        processId: responseProcessId,
      });
    } catch (error) {
      console.error(error);
    }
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
    setDisplayCurrentStatus(transcriptionProcessLang.pushTranscription);

    await pushAudioToSieve({
      process_id: processId,
      url: presigned_url,
      file_id: fileId,
      chat_room_id: isInChatRoom!,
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
          ]);
        }
      })
      .catch(async (error) => {
        console.log(error);
        setDisplayCurrentStatus(
          transcriptionProcessLang.error('preparing transcript'),
        );
      });
  };

  const GetFileURLProcess = ({ fileId }: { fileId: string }) => {
    setDisplayCurrentStatus(transcriptionProcessLang.createFileID);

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
          console.log(error);
          setDisplayCurrentStatus(
            transcriptionProcessLang.error('creating file'),
          );
        },
      },
    );
  };

  const CompleteUploadProcess = async () => {
    setDisplayCurrentStatus(transcriptionProcessLang.completeUpload);

    await CompleteUploadRequest({
      upload_id: uploadID,
      process_id: processID,
      parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
    })
      .then(async (response) => {
        setDisplayCurrentStatus(transcriptionProcessLang.createFileID);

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
                chat_room_id: isInChatRoom!,
              },
              {
                onSuccess: async (response) => {
                  const fileId = response.data.file_id;

                  GetFileURLProcess({
                    fileId,
                  });

                  setFileId(fileId);
                  setCurrentFileId(fileId);
                  socket.emit('join_room', fileId);
                },

                onError: () => {
                  setDisplayCurrentStatus(
                    transcriptionProcessLang.error('creating file'),
                  );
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
        console.log(error);
        setDisplayCurrentStatus(
          transcriptionProcessLang.error('completing upload'),
        );
      });
  };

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

        return;
      }

      setCurrentStatus({
        status: 'inDlp',
        processId: response.process_id!,
      });
    } catch (error) {
      setOpenUploadVideoModal(false);

      let redirect: RedirectPath = { path: '' };

      if (uploadFrom === 'chat') {
        redirect = {
          path: '/home',
        };
      }

      handleFilterUploads(redirect);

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

  useEffect(() => {
    if (searchParams.has('source')) {
      searchParams.delete('source');
      setSearchParams(searchParams);
    }
  }, [source]);

  // * call the necessary function based on their current status
  useEffect(() => {
    if (!loaded) return;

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

    if (currentStatus?.status === 'inCreateProcessId') {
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

            if (selectedProject) {
              handleInsertFilesInProject();
            }
          }
        }
      });

      // fallback to API if no response from websocket after 60 seconds
      socketConnectionRef.current[fileId] = setTimeout(() => {
        socket.off(`extraction_status_${fileId}`);

        const pollInterval = setInterval(async () => {
          try {
            const response = await getFileProgressDao({ file_id: fileId });
            const responseData = response.data;

            setProgressBar((prev) => ({
              ...prev,
              transcriptProgress: responseData.progress,
            }));
            setDisplayCurrentStatus(responseData.status);

            if (
              responseData.progress === 100 &&
              responseData.status === 'Done'
            ) {
              clearInterval(pollInterval);
              setIsUploaded(true);
              setCurrentStatus(undefined);

              if (callBackFunc) {
                callBackFunc({
                  message: upload.title!,
                  clearUpload: handleFilterUploads,
                });

                if (selectedProject) {
                  handleInsertFilesInProject();
                }
              }
            }
          } catch (error) {
            console.error(error);

            clearInterval(pollInterval);
          }
        }, 3000);

        socketConnectionRef.current[fileId] = pollInterval;
      }, 60000);
    }

    return () => {
      socket.off(`extraction_status_${fileId}`);

      // clear the timeout and interval
      const timerId = socketConnectionRef.current[fileId];
      if (timerId) {
        clearTimeout(timerId);
        clearInterval(timerId);
        delete socketConnectionRef.current[fileId];
      }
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

  if (uploadFrom === 'myFiles') {
    return (
      <div className="h-[100px] flex flex-col gap-3 p-4 bg-input-and-foreground-main rounded-lg border border-stroke-main">
        <div className="flex flex-col">
          <p
            className="text-text-paragraph text-xs font-medium truncate"
            title={upload.title}
          >
            {upload.title}
          </p>

          <span className="text-placeholder-dark text-xxs">
            {upload.type === 'file'
              ? `${bytesToMB(upload.file.size)}MB`
              : 'Uploading'}
          </span>

          {getProgressBarPercentage() < 100 && (
            <div className="w-full bg-stroke-main rounded-full h-1 mt-1">
              <div
                className="bg-icon-main h-1 rounded-full transition-all duration-300"
                style={{ width: `${getProgressBarPercentage()}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-text-paragraph text-xxs">
            {getProgressBarPercentage() < 100
              ? `${getProgressBarPercentage()}%`
              : getFileExtension(upload.title || '').toUpperCase()}
          </span>

          <div className="flex items-center gap-1">
            <TooltipWrapper side="bottom" content="Delete">
              <Button
                id={`trash-project-button-${upload.id}`}
                variant="ghost"
                className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                onClick={() => {
                  handleAbortUpload();
                  handleFilterUploads();
                }}
              >
                <Icon.Trash className="text-placeholder-dark hover:text-icon-main text-base size-full" />
              </Button>
            </TooltipWrapper>
          </div>
        </div>
      </div>
    );
  }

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
