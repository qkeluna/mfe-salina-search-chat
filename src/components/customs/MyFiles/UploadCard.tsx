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
  getTotalPercentage,
  uploadFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { chatLang } from '@/lib/lang/chatLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transcriptionProcessLang } from '@/lib/lang/transcriptionProcessLang';
import { IUploadRequestPayload } from '@/lib/typings/IBebotUpload';
import { IProject } from '@/lib/typings/IProject';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { IPart, LinkProps, UploadedFileProps } from '@/lib/typings/IUpload';
import { cn, getFileExtension } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import ProgressBar from '../ProgressBar/ProgressBar';
import ActivityCardProgress from '../Sidebar/ActivitySidebar/ActivityCardProgress';
import { ActivityFileCardLoadingLogo } from '../Sidebar/ActivitySidebar/ActivityUploadLoadingLogo';
import { TooltipWrapper } from '../Wrappers';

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
  uploadFrom?: 'myFiles' | 'chat';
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
  currentChatRoomId,
  isInAgents,
  selectedProject,
}: FileCardProps) => {
  const queryClient = useQueryClient();
  const { socket } = useWebSocket();
  const { theme } = useTheme();

  const { logsParameter: geoInfo } = useLogStore();
  const { userVideoInfo } = userVideoInfoService();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { singleFile, setCurrentFileId } = useFileStore();
  const { setOpenUploadVideoModal } = useMainStore(['setOpenUploadVideoModal']);
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  const { addOperation, removeOperation } = useCriticalOperationsStore();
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

    try {
      await updateProjectMutation({
        id: selectedProject.id!,
        action: 'add',
        file_ids: [fileId],
      });

      setRefetchSingleProject(true);
      await queryClient.invalidateQueries('infinite_projects');

      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'File has been added to the project',
        duration: 3000,
      });

      setTimeout(() => {
        setRefetchSingleProject(false);
      }, 1000);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data?.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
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
        settotalChunkSize(value);
        setfileuploadstatus((prev) => ({
          ...prev,
          video: true,
        }));
      });
    } catch (error) {
      console.error(error);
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
        () => {
          setfileuploadstatus((prev) => ({
            ...prev,
            audio: true,
          }));
        },
      );
    } catch (error) {
      console.error(error);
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
    const data = new Uint8Array(fileData as unknown as ArrayBuffer);
    const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
    const videoBlob = new Blob([upload.file!], {
      type: upload.file!.type || 'video/mp4',
    });

    setAudioBase64(audioBlob);
    setVideoBase64(videoBlob);

    uploadMp3Process({
      process_id: process_id_param,
      audioBlob,
      file: upload.file!,
    });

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
      console.warn(message);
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

      const fileUploadOperationId = `file_upload_${upload.id}_${Date.now()}`;
      const transcodingOperationId = `transcoding_${processID}`;
      const vadOperationId = `vad_progress_${processID}`;

      removeOperation(fileUploadOperationId);
      removeOperation(transcodingOperationId);
      removeOperation(vadOperationId);

      toast({
        variant: 'destructive',
        title: 'Upload aborted',
        description: 'The upload has been aborted.',
      });

      // deleteFileAttachment(index);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data?.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
  };

  // * Create Process Id for the uploaded video
  const handleCreateProcessId = async ({
    file,
    transcription_name,
  }: {
    file: File;
    transcription_name?: string;
  }) => {
    setDisplayCurrentStatus(transcriptionProcessLang.createProcessID);

    try {
      if (upload.type === 'video') {
        const response = await createProcessId({
          duration_in_seconds: upload.durationInSec!,
          file_size: file.size || 0,
          transcription_name: transcription_name || file.name,
        });

        const processId = response.process_id;

        setprocessID(processId);

        const fileUploadOperationId = `file_upload_${upload.id}_${Date.now()}`;
        addOperation({
          id: fileUploadOperationId,
          type: 'file_upload',
          description: `Uploading video: ${file.name}`,
          startedAt: Date.now(),
          processId,
          uploadId: uploadID,
          abortHandler: handleAbortUpload,
        });

        const transcodingOperationId = `transcoding_${processId}`;
        addOperation({
          id: transcodingOperationId,
          type: 'transcoding',
          description: `Transcoding video: ${file.name}`,
          startedAt: Date.now(),
          processId,
          abortHandler: handleAbortUpload,
        });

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
    const operationId = `file_upload_${upload.id}_${Date.now()}`;

    addOperation({
      id: operationId,
      type: 'file_upload',
      description: `Uploading document: ${file.name}`,
      startedAt: Date.now(),
    });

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

      removeOperation(operationId);
    } catch (error) {
      removeOperation(operationId);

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

    const vadOperationId = `vad_progress_${processId}`;
    addOperation({
      id: vadOperationId,
      type: 'vad_progress',
      description: `Processing VAD for: ${upload.title || 'video'}`,
      startedAt: Date.now(),
      processId,
    });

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

        const transcodingOperationId = `transcoding_${processId}`;
        removeOperation(transcodingOperationId);
      })
      .catch(async (error) => {
        console.error(error);
        setDisplayCurrentStatus(
          transcriptionProcessLang.error('preparing transcript'),
        );

        const transcodingOperationId = `transcoding_${processId}`;
        removeOperation(transcodingOperationId);
        removeOperation(vadOperationId);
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
          console.error(error);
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
            const fileUploadOperationId = `file_upload_${upload.id}_${Date.now()}`;
            removeOperation(fileUploadOperationId);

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
        console.error(error);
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
  // * Initial upload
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
      handleCreateProcessId({
        file: upload.file,
        transcription_name: upload.transcription_name,
      });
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

          const vadOperationId = `vad_progress_${processID}`;
          removeOperation(vadOperationId);

          if (callBackFunc) {
            if (selectedProject) {
              handleInsertFilesInProject();
            }

            callBackFunc({
              message: upload.title!,
              clearUpload: handleFilterUploads,
            });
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

              const vadOperationId = `vad_progress_${processID}`;
              removeOperation(vadOperationId);

              if (callBackFunc) {
                if (selectedProject) {
                  handleInsertFilesInProject();
                }

                callBackFunc({
                  message: upload.title!,
                  clearUpload: handleFilterUploads,
                });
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
    const isUploading = getProgressBarPercentage() < 100;
    const title = isUploading ? displayCurrentStatus : upload.title;

    return (
      <div className="flex h-[100px] flex-col gap-3 rounded-lg border border-stroke-main bg-input-and-foreground-main p-4">
        <div className={cn('flex flex-col', !isUploaded && 'gap-4')}>
          <div
            className={cn(
              'relative max-h-8 overflow-hidden',
              !isUploaded && 'max-h-9 min-h-9',
            )}
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={title}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="line-clamp-2 w-full text-xs font-medium leading-tight text-text-paragraph"
                title={title}
              >
                {title}
              </motion.p>
            </AnimatePresence>
          </div>

          {upload.type === 'file' && isUploaded && (
            <span className="text-xxs text-placeholder-dark">
              {`${bytesToMB(upload.file.size)}MB`}
            </span>
          )}

          {!isUploaded ? (
            <div className="flex items-center gap-2">
              <div className="h-1 flex-1 rounded-full bg-stroke-main">
                <div
                  className="h-1 rounded-full bg-icon-main transition-all duration-300"
                  style={{
                    width: `${Math.min(getProgressBarPercentage(), 100)}%`,
                  }}
                />
              </div>
              <p className="whitespace-nowrap text-xxs text-text-paragraph">
                {`${Math.min(getProgressBarPercentage(), 100)}%`}
              </p>
              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  id={`trash-project-button-${upload.id}`}
                  variant="ghost"
                  className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                  onClick={() => {
                    handleAbortUpload();
                    handleFilterUploads();
                  }}
                >
                  <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                </Button>
              </TooltipWrapper>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xxs text-text-paragraph">
                Adding to project...
              </p>
              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  id={`trash-project-button-${upload.id}`}
                  variant="ghost"
                  className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                  onClick={() => {
                    handleAbortUpload();
                    handleFilterUploads();
                  }}
                >
                  <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                </Button>
              </TooltipWrapper>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (uploadFrom === 'chat') {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between rounded-md">
          {getProgressBarPercentage() === 100 ? (
            <span className="m-2 flex items-center gap-2">
              <Icon.CheckCircle
                className="size-6 text-accent-main/10"
                checkColor="#E05044"
                strokeColor={theme !== 'light' ? '#71717A' : '#EDEDED'}
                fillColor
              />
              <p
                className={cn(
                  'text-sm font-normal text-[#484848]',
                  theme !== 'light' && 'text-[#71717A]',
                )}
              >
                Analysis Complete
              </p>
            </span>
          ) : (
            <>
              <ActivityCardProgress
                status={displayCurrentStatus}
                progress={getProgressBarPercentage()}
              />
              <ActivityFileCardLoadingLogo />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-5 h-[13rem] w-[31rem] rounded-md bg-stroke-card p-3">
      <div className="flex h-full flex-col items-center justify-center rounded-md bg-background-main px-3 text-center text-[14px]">
        <p>{displayCurrentStatus}</p>

        <div className="mx-auto flex w-full items-center justify-center gap-4 bg-red-500/0">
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
