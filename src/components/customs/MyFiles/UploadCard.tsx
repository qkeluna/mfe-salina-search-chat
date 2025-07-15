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
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transcriptionProcessLang } from '@/lib/lang/transcriptionProcessLang';
import { IUploadRequestPayload } from '@/lib/typings/IBebotUpload';
import { IProject } from '@/lib/typings/IProject';
import { IPart, UploadedFileProps } from '@/lib/typings/IUpload';
import { calculateChunkSize, cn, getFileExtension } from '@/lib/utils';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useLogStore } from '@/zustand/stores/logStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import ProgressBar from '../ProgressBar/ProgressBar';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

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
  isInAgents?: boolean;
  selectedProject?: IProject;
};

const UploadCard = ({
  upload,
  callBackFunc,
  uploadFrom,
  isHistory,
  isInAgents,
  selectedProject,
}: FileCardProps) => {
  const queryClient = useQueryClient();
  const { socket } = useWebSocket();
  const { logsParameter: geoInfo } = useLogStore();
  const { setUploadToApp, uploadToApp } = useUploadStore();
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  // const [uploadedInfo, setUploadedInfo] = useState<ITranscribeSchema>();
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

  // * FFMPEG *********************** START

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

  // * FFMPEG *********************** END

  const [displayCurrentStatus, setDisplayCurrentStatus] = useState('');
  const [errorStatus, setErrorStatus] = useState('');
  const [fileId, setFileId] = useState('');

  const [apiStatus, setApiStatus] = useState({
    completeUpload: false,
    createFileId: '',
    getFileUrl: '',
    pushFile: false,
  });

  const { getFileProgressDao } = uploadProgressService();

  const { upload: FileUpload } = bebotUploadService();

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

    updateProjectMutation(
      {
        id: selectedProject.id!,
        add_files: [fileId],
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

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

      const fileExtention = getFileExtension(params.file.name);

      const response = await getUploadLinks({
        process_id: params.process_id,
        chunk_size: calculateChunkSize(params.videoBlob.size),
        extension: fileExtention,
        // extension: 'mp4',
        file_size: params.videoBlob.size,
      });

      // setDisplayCurrentStatus(
      //   `Transcoding and uploading ${uploadFileTypeChecker(params.file.name).toLocaleLowerCase()}`,
      // );

      setDisplayCurrentStatus(
        transcriptionProcessLang.transcoding(
          `${uploadFileTypeChecker(params.file.name).toLocaleLowerCase()}`,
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
    if (upload.type === 'video') {
      const videoBlob = new Blob([upload.file as BlobPart], {
        type: upload.file?.type || 'video/mp4',
      });

      uploadMp4Process({
        process_id: process_id_param,
        videoBlob,
        file: upload.file as File,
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
      setErrorStatus(transcriptionProcessLang.error('uploading audio'));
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
    const data = new Uint8Array(fileData as any);
    const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
    const videoBlob = new Blob([upload.file as BlobPart], {
      type: upload.file?.type || 'video/mp4',
    });

    setAudioBase64(audioBlob);
    setVideoBase64(videoBlob);

    uploadMp3Process({
      process_id: process_id_param,
      audioBlob,
      file: upload.file as File,
    });

    const audioReader = new FileReader();
    audioReader.readAsDataURL(audioBlob);
    audioReader.addEventListener('load', () => {});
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
    setDisplayCurrentStatus(transcriptionProcessLang.createFileID);
    setErrorStatus('');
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
      }
    } catch (error) {
      console.error(error);
      setErrorStatus(transcriptionProcessLang.error('create process id'));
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
      if (
        (uploadFrom === 'chat' && callBackFunc) ||
        (isInAgents && callBackFunc)
      ) {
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

    try {
      const response = await uploadMutation(commonPayload);

      getUploadedProgess({ fileId: response.data.files[0].file_id });

      setFileId(response.data.files[0].file_id);

      socket.emit('join_room', response.data.files[0].file_id);
    } catch (error) {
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

  const uploadvideoThumbnail = async () => {
    try {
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
    } catch (error) {
      console.log('error uploading thumbnail', error);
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

        setApiStatus((prev) => ({
          ...prev,
          pushFile: true,
        }));
      })
      .catch(async (error) => {
        setApiStatus((prev) => ({
          ...prev,
          pushFile: false,
        }));

        setErrorStatus(transcriptionProcessLang.error('preparing transcript'));

        console.log(error);
      });

    uploadvideoThumbnail();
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
            setApiStatus((prev) => ({
              ...prev,
              getFileUrl: response.data.presigned_urls.converted,
            }));

            PushToSieveProcess({
              presigned_url: response.data.presigned_urls.converted,
              processId: processID,
              fileId,
            });
          }
        },
        onError: async (error: any) => {
          setApiStatus((prev) => ({
            ...prev,
            getFileUrl: '',
          }));
          setDisplayCurrentStatus('Error creating file');

          console.log(error);
        },
      },
    );
  };

  const createFile = () => {
    if (upload.type === 'video') {
      uploadVideoFile(
        {
          transcription_id: processID,
          file_size: upload.file?.size || 0,
          platform: 'unified',
          file: {
            type: uploadFileTypeChecker(
              upload.file?.name || '',
            ).toLocaleLowerCase(),
            transcription_name: upload.file?.name || '',
          },
        },
        {
          onSuccess: async (response) => {
            setApiStatus((prev) => ({
              ...prev,
              createFileId: response.data.file_id,
            }));
            socket.emit('join_room', response.data.file_id);
            setFileId(response.data.file_id);
            GetFileURLProcess({
              fileId: response.data.file_id,
            });
          },

          onError: () => {
            setApiStatus((prev) => ({
              ...prev,
              createFileId: '',
            }));
            setErrorStatus(transcriptionProcessLang.error('creating file'));
          },
        },
      );
    }
  };

  const CompleteUploadProcess = async () => {
    setDisplayCurrentStatus(transcriptionProcessLang.completeUpload);
    await CompleteUploadRequest({
      upload_id: uploadID,
      process_id: processID,
      parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
    })
      .then(async (response) => {
        setApiStatus((prev) => ({
          ...prev,
          completeUpload: true,
        }));
        setDisplayCurrentStatus(transcriptionProcessLang.createFileID);
        if (response.success === true) {
          createFile();
        }
      })
      .catch(() => {
        setApiStatus((prev) => ({
          ...prev,
          completeUpload: false,
        }));
        setErrorStatus(transcriptionProcessLang.error('completing upload'));
      });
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

  const handleReprocessError = () => {
    if (upload.type !== 'video') return;

    if (!processID) {
      setLoaded(false);
      // load();
      setProgressBar((prev) => ({
        ...prev,
        transcoderProgress: 0,
      }));

      return;
    }

    if (!apiStatus.completeUpload) {
      CompleteUploadProcess();

      return;
    }

    if (!apiStatus.createFileId) {
      createFile();

      return;
    }

    if (!apiStatus.pushFile) {
      PushToSieveProcess({
        presigned_url: apiStatus.getFileUrl,
        processId: processID,
        fileId,
      });
    }
  };

  // * call the necessary function based on their current status
  useEffect(() => {
    // if (!loaded) return;

    if (upload.type === 'file') {
      handleFileUpload({ file: upload.file });
    }

    if (upload.type === 'video' && loaded) {
      handleCreateProcessId({ file: upload.file as File });
    }
  }, [loaded]);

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

          if (selectedProject && uploadFrom === 'myFiles') {
            handleInsertFilesInProject();
          }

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
          setTimeout(async () => {
            await CompleteUploadProcess();
          }, 1000);
        }
      }
    }
  }, [fileuploadstatus, processID, uploadID, chunckParts, totalChunkSize]);

  useEffect(() => {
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
            {errorStatus && (
              <TooltipWrapper side="bottom" content="Reprocess">
                <Button
                  variant="ghost"
                  className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                  onClick={() => {
                    handleReprocessError();
                  }}
                >
                  <Icon.Reload className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                </Button>
              </TooltipWrapper>
            )}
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

  return (
    <div
      className={cn(
        'bg-stroke-card w-[31rem] rounded-md p-3 h-[13rem] mb-5', //
        isHistory,
      )}
    >
      <div className="bg-background-main h-full rounded-md text-center flex flex-col px-3 justify-center items-center text-[14px]">
        {/* <p>{displayCurrentStatus}</p> */}

        <div className="flex items-center justify-center w-full gap-4 mx-auto bg-red-500/0">
          <ProgressBar
            uploadStatus={displayCurrentStatus}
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
