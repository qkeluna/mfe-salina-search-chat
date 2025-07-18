/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-nested-ternary */
/* eslint-disable array-callback-return */
/* eslint-disable consistent-return */
/* eslint-disable no-prototype-builtins */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import TranscoderVModel from '@/core/service/Transcoder';
import { Transcoder } from '@/core/viewModel/Transcoder';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import {
  getUploadLinks,
  PromisedUploadRequest,
} from '@/hooks/useUploadNewWorkflow';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
} from '@/lib/helpers/localforagehelper';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { getFileTypeIcon } from '@/lib/static/myFiles/fileType';
import { IProject } from '@/lib/typings/IProject';
import {
  UploadCardProps,
  UploadCardStatus,
  UploadCardStatusKeys,
} from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { CheckCircleIcon } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import ProgressBar from '../ProgressBar/ProgressBar';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

type MessageType =
  | ''
  | 'Uploading'
  | 'Transcoding'
  | 'Done'
  | 'Failed to create process id'
  | 'Failed to upload audio'
  | 'Initializing process';

type RedirectPath = {
  path: string;
};

type CallbackParams = {
  message: string;
  clearUpload: (path?: RedirectPath) => void;
};

type FileCardProps = {
  upload: UploadCardProps;
  callBackFunc?: (params: CallbackParams) => void;
  uploadFrom?: 'myFiles' | 'homeBlock' | 'chat' | 'chatAgent';
  selectedProject?: IProject;
};

const UploadCardUI = ({
  upload,
  callBackFunc,
  uploadFrom,
  selectedProject,
}: FileCardProps) => {
  const queryClient = useQueryClient();

  const completedUploadFile = useUploadStore(
    (state) => state.completedUploadFile,
  );
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);

  const { getVideoLinksMutation, pushAudioToSieve } = useUploadVideo();
  const { updateProjectFiles } = projectHistoryService();

  const { mutateAsync: getVideoLinksAsyncMutation } = getVideoLinksMutation();

  const { mutateAsync: updateProjectMutation } =
    useMutation(updateProjectFiles);

  const [isFfmpegLoaded, setIsFfmpegLoaded] = useState(false);

  const ffmpegModel: Transcoder = useMemo(() => new TranscoderVModel(), []);

  const [transcodingProgress, setTranscodingProgress] = useState(0);
  const [currentStatus, setCurrentStatus] = useState<{
    success: boolean;
    message: MessageType;
  }>({
    success: false,
    message: '',
  });

  const setStatusFn = ({
    success,
    message,
  }: {
    success: boolean;
    message: MessageType;
  }) => {
    setCurrentStatus({
      success,
      message,
    });
  };

  const handleInsertFilesInProject = async (fileId: string) => {
    if (!selectedProject || !fileId) return;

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

  const loadFfmpeg = async () => {
    ffmpegModel.checkLogs(
      (progress: number) => {
        if (progress <= 1) {
          setTranscodingProgress(Math.ceil(Math.abs(progress) * 100));
        }
      },
      (text) => {
        console.log(text);
      },
      (error_message) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error_message || errorLang.tryAgain,
          duration: 3000,
        });
      },
    );

    // setLoaded(true);
    const intervalLoadChecker = setInterval(() => {
      setIsFfmpegLoaded(ffmpegModel.isLoaded);

      if (ffmpegModel.isLoaded) {
        clearInterval(intervalLoadChecker);
      }
    }, 1000);
  };

  const uploadMp3Process_Resumable = async (params: {
    process_id: string;
    audioBlob: Blob;
    decodedToken?: string;
    fileName: string;
  }) => {
    try {
      setStatusFn({
        success: true,
        message: 'Uploading',
      });
      const fileSize = params.audioBlob.size;

      await getUploadLinks({
        process_id: params.process_id,
        extension: 'mp3',
        file_size: fileSize,
      }).then((response) => {
        setStatusFn({
          success: true,
          message: 'Uploading',
        });

        PromisedUploadRequest(response.presigned_url[0], params.audioBlob).then(
          async () => {
            getVideoLinksAsyncMutation(
              {
                process_id: params.process_id,
                file_type: 'mp3',
              },
              {
                onSuccess: (response) => {
                  const convertedLink = response.data.presigned_urls.converted;

                  pushAudioToSieve({
                    url: convertedLink,
                    process_id: params.process_id,
                    file_size: fileSize,
                    type: uploadFileTypeChecker(params.fileName).toLowerCase(),
                  }).then(async (response: any) => {
                    setStatusFn({
                      success: true,
                      message: 'Done',
                    });

                    await new Promise((resolve) => {
                      setTimeout(resolve, 1000);
                    });

                    setStatusFn({
                      success: true,
                      message: 'Done',
                    });

                    completedUploadFile(upload);

                    if (callBackFunc) {
                      callBackFunc({
                        message: 'Done',
                        clearUpload: () => {
                          completedUploadFile(upload);
                        },
                      });
                    }

                    if (selectedProject) {
                      handleInsertFilesInProject(response.data.file_id);
                    }
                  });
                },
              },
            );
          },
        );
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: err.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
  };

  const handleTranscoding = async ({ processId }: { processId: string }) => {
    setStatusFn({
      success: true,
      message: 'Transcoding',
    });

    const uploadedFile = upload.upload.file;

    const uploadType = upload.type;

    if (uploadType === 'audio') {
      if (!uploadedFile) return;

      const Uint8ArrayFile = await uploadedFile.arrayBuffer();

      const uint8Array = new Uint8Array(Uint8ArrayFile);

      const audioBlob = new Blob([uint8Array], {
        type: 'audio/mp3',
      });

      persistAudioBase64IDB(processId!, audioBlob);
      uploadMp3Process_Resumable({
        process_id: processId,
        audioBlob,
        // decodedToken: user.token,
        fileName: uploadedFile.name || '',
      });
      setTranscodingProgress(100);
      return;
    }

    if (uploadType === 'video') {
      const data = await ffmpegModel.processMedia(uploadedFile);

      const audioBlob = new Blob([data], { type: 'audio/mp3' }); // or 'audio/mp3', etc.

      const audioFile = new File(
        [audioBlob],
        uploadedFile.name || 'transcoded-audio.webm',
        {
          type: 'audio/mp3',
        },
      );

      uploadMp3Process_Resumable({
        process_id: processId,
        audioBlob,
        // decodedToken: user.token,
        fileName: uploadedFile.name || '',
      });

      const newAudioBlob = new Blob([audioFile], { type: 'audio/webm' });
      const newVideoBlob = new Blob([uploadedFile], { type: 'video/webm' });

      persistVideoBase64IDB(processId!, newVideoBlob);
      persistAudioBase64IDB(processId!, newAudioBlob);
    }
  };

  useEffect(() => {
    loadFfmpeg();
  }, []);

  useEffect(() => {
    if (
      isFfmpegLoaded &&
      upload.status !== UploadCardStatusKeys.COMPLETED &&
      upload.status !== UploadCardStatusKeys.DELETED
    ) {
      handleTranscoding({ processId: upload.id });
    }
  }, [isFfmpegLoaded]);

  const uploadStatus = upload.status as UploadCardStatus;

  const statusTypeMap: Partial<
    Record<UploadCardStatus, { icon: JSX.Element }>
  > = {
    DELETED: {
      icon: <Icon.Close className="w-[50px] text-[#e67369]" />,
    },
    COMPLETED: {
      icon: <CheckCircleIcon size={35} color="#e67369" />,
    },
  };

  const { icon: statusIcon } = statusTypeMap[uploadStatus] || { icon: null };

  if (uploadFrom === 'myFiles') {
    return (
      <div className="h-[100px] flex flex-col gap-3 p-4 bg-input-and-foreground-main rounded-lg border border-stroke-main">
        <div className="flex flex-col">
          <p
            className="text-text-paragraph text-xs font-medium truncate"
            title={upload.upload.file.name || 'file'}
          >
            {upload.upload.file.name || 'file'}
          </p>

          <span className="text-placeholder-dark text-xxs">
            {upload.type === 'video' || upload.type === 'audio'
              ? `${bytesToMB(upload.upload.file.size)}MB`
              : 'Uploading'}
          </span>

          {transcodingProgress < 100 && (
            <div className="w-full bg-stroke-main rounded-full h-1 mt-1">
              <div
                className="bg-icon-main h-1 rounded-full transition-all duration-300"
                style={{ width: `${transcodingProgress}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-text-paragraph text-xxs">
            {transcodingProgress < 100
              ? `${transcodingProgress}%`
              : uploadFileTypeChecker(
                  `${upload.upload.file.name || 'file'}`,
                ).toUpperCase()}
          </span>

          <div className="flex items-center gap-1">
            {/* {errorStatus && (
              <TooltipWrapper side="bottom" content="Reprocess">
                <Button
                  variant="ghost"
                  className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                  // onClick={() => {
                  //   handleReprocessError();
                  // }}
                >
                  <Icon.Reload className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                </Button>
              </TooltipWrapper>
            )} */}
            <TooltipWrapper side="bottom" content="Delete">
              <Button
                id={`trash-project-button-${upload.id}`}
                variant="ghost"
                className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                onClick={() => {
                  // handleAbortUpload();
                  // handleFilterUploads();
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
        'w-[100%] isolate relative rounded-md bg-background-main inline-block border border-stroke-card',
      )}
    >
      <div className="h-[10rem] bg-card-main overflow-hidden flex justify-center items-center px-4 border-b-2 border-stroke-card">
        {statusIcon}
        {!statusIcon && (
          <ProgressBar
            // progress="20"
            progress={`${transcodingProgress}` || '0'}
            className="w-full border dark:border-slate-50/20 border-slate-900/20"
            innerClassName="bg-slate-900 transition-all dark:bg-slate-50"
            hasStatus
            timer
            uploadStatus={currentStatus.message}
          />
        )}
      </div>
      <div
        className={cn(
          'p-3 pt-1 space-y-1',
          (uploadStatus === UploadCardStatusKeys.DELETED ||
            uploadStatus === UploadCardStatusKeys.COMPLETED) &&
            'pointer-events-none opacity-50',
        )}
      >
        <div className="flex items-center gap-2">
          <div className={cn('w-[1.5rem] flex-shrink-0 my-1')}>
            {getFileTypeIcon(
              uploadFileTypeChecker(
                `${upload.upload.file.name || 'file.mp4'}`,
              ).toLocaleLowerCase(),
            )}
          </div>
          <p className="text-sm font-medium">
            {uploadFileTypeChecker(`${upload.upload.file.name || 'file'}`)}
          </p>
        </div>

        <p
          className="text-sm font-medium truncate"
          title={upload.upload.file.name || 'file'}
        >
          {upload.upload.file.name || 'file'}
        </p>
        <div
          className={cn(
            'flex items-center gap-2',
            (uploadStatus === UploadCardStatusKeys.DELETED ||
              uploadStatus === UploadCardStatusKeys.COMPLETED) &&
              'invisible',
          )}
        >
          <RemoveButton
            upload={upload}
            ffmpegModel={ffmpegModel}
            transcodingProgress={transcodingProgress}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(UploadCardUI);

const RemoveButton = ({
  upload,
  ffmpegModel,
  transcodingProgress,
}: {
  upload: UploadCardProps;
  ffmpegModel: Transcoder;
  transcodingProgress?: number;
}) => {
  const { removeUploadFile } = useUploadStore();
  return (
    <Button
      // variant="outline"
      className={cn(
        'bg-background-main text-text-paragraph border-stroke-main border-[1px] hover:bg-hover-main',
        transcodingProgress === 100 && 'pointer-events-none',
      )}
      onClick={() => {
        removeUploadFile(upload);
        ffmpegModel.terminate();
      }}
    >
      Cancel
    </Button>
  );
};
