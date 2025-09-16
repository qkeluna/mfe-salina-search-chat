/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import useUploadFile from '@/hooks/useUploadFile';
import { FILE_TYPES } from '@/lib/constants';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import {
  extractServerErrorMessage,
  getTotalPercentage,
} from '@/lib/helpers/stringHelpers';
import { chatLang } from '@/lib/lang/chatLang';
import { UPLOAD_LANG } from '@/lib/lang/uploadLang';
import { videoType } from '@/lib/static/videoType';
import { IFilesSideBar } from '@/lib/typings/IFile';
import { cn, formatDateTime } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useMemo, useState } from 'react';
import { MdErrorOutline } from 'react-icons/md';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import ProgressBar from '../../ProgressBar/ProgressBar';
import FileCheckbox from './FileCheckbox';
import CardHoverWrapper from '../../Wrappers/CardHoverWrapper';

type Props = {
  item: IFilesSideBar;
} & {
  refetchChatRoom: () => void;
  chatRoomId: string;
  chatHistoryRefetch?: () => void;
  isUsed?: boolean;
};

const SingleFile = ({
  item,
  refetchChatRoom,
  chatRoomId,
  chatHistoryRefetch,
  isUsed,
}: Props) => {
  const { socket } = useWebSocket();

  const { pathname } = useLocation();
  const { getURL } = bebotUploadService();
  const {
    getNoteProgressDao,
    getFileProgressDao,
    triggerFileProcessReferenceDao,
    updateFileProcessReferenceDao,
  } = uploadProgressService();
  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);
  const { mutateAsync: getNoteProgress } = useMutation(getNoteProgressDao);
  const { mutateAsync: triggerFileProcessReference } = useMutation(
    triggerFileProcessReferenceDao,
  );
  const { mutateAsync: updateFileProcessReference } = useMutation(
    updateFileProcessReferenceDao,
  );
  const { mutateAsync: getUrlMutation, isLoading: isLoadingApiUrl } =
    useMutation(getURL);
  const { setShowPip, showPip, setResetPlayerState } = videoPlayerStore([
    'setShowPip',
    'showPip',
    'setResetPlayerState',
  ]);
  const {
    videoDetails,
    setIsNotesClicked,
    setActiveNoteId,
    setShowNotes,
    setVideoLink,
  } = transcribeStore([
    'videoDetails',
    'setIsNotesClicked',
    'setActiveNoteId',
    'setShowNotes',
    'setVideoLink',
  ]);
  const { isBotTyping } = useChatStore(['isBotTyping']);
  const { setFileIdError } = useFileStore();
  const { uploadToApp } = useUploadStore();
  const { theme } = useTheme();

  const [displayCurrentStatus, setDisplayCurrentStatus] = useState(
    chatLang.fileUploading,
  );

  const [itemStatus, setitemStatus] = useState<String>(item.status);
  const [isUpdateDismissed, setisUpdateDismissed] = useState<boolean>(false);

  const [progressBar, setProgressBar] = useState(0);

  const { videoInfo } = useUploadFile();

  const {
    setShowPdfViewer,
    setActivePdfID,
    setShowFilesSidebar,
    setShowActivitySidebar,
    setActiveIcon,
  } = useMainStore([
    'setShowPdfViewer',
    'setActivePdfID',
    'setShowFilesSidebar',
    'setShowActivitySidebar',
    'setActiveIcon',
  ]);

  const [disableClickFile, setDisableClickFile] = useState(false);
  const [uploadError, setUploadError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const dateCreated = useMemo(() => new Date(item.date_updated || ''), [item]);

  const handleShowPdfViewer = (id: string) => {
    const params = {
      file_id: id,
    };

    setDisableClickFile(true);

    getUrlMutation(params, {
      onSuccess: (res: any) => {
        setActivePdfID({ file: res.data[0], page: 1 });
        setDisableClickFile(false);
        setShowActivitySidebar(false);
        setShowPdfViewer(true);
        setActiveIcon(['pdf', 'files']);

        if (
          pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
          pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA)
        ) {
          setShowFilesSidebar(false);
        }
      },
    });
  };

  const handleChangeVideoSource = (id: string) => {
    setResetPlayerState();
    videoInfo({ processId: id, stopProcess: true });
  };

  const handleShowPip = (id: string) => {
    if (showPip && videoDetails?._id === id) {
      setShowPip(false);
    } else {
      setVideoLink('');
      handleChangeVideoSource(id!);
    }
  };

  const getUploadedProgess = async ({ fileId }: { fileId: string }) => {
    if (item.file_type === 'note') {
      return;
    }

    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      setDisplayCurrentStatus(responseProgress.data.status);

      setProgressBar(responseProgress.data.progress);

      if (
        responseProgress.data.progress !== 100 ||
        responseProgress.data.status !== 'Done'
      ) {
        setTimeout(() => getUploadedProgess({ fileId }), 700);

        return;
      }

      if (refetchChatRoom) {
        refetchChatRoom();
      }
    } catch (error) {
      setUploadError(true);
      setFileIdError(fileId);

      const { message } = extractServerErrorMessage(error);
      setErrorMessage(message);
      // toast({
      //   variant: 'destructive',
      //   title: UPLOAD_LANG.transcript.error.title,
      //   description: message || 'File Progewss Error',
      // });

      if (chatHistoryRefetch) {
        chatHistoryRefetch();
      }
    }
  };

  const getProcessReferenceProgess = async (type: string, fileId: string) => {
    try {
      const responseProgress: any = await getNoteProgress({
        type,
        reference_id: fileId,
      });

      setDisplayCurrentStatus(responseProgress.data.status);
      setitemStatus(responseProgress.data.status);

      setProgressBar(responseProgress.data.progress_bar);

      if (
        responseProgress.data.progress_bar !== 100 ||
        responseProgress.data.status !== 'Done'
      ) {
        if (responseProgress.data.status === 'Error') return;
        setTimeout(() => getProcessReferenceProgess(type, fileId), 700);

        return;
      }

      if (refetchChatRoom) {
        refetchChatRoom();
      }
    } catch (error) {
      setUploadError(true);
      console.error(error);
    }
  };

  const updateNoteReference = (type: string, id: string) => {
    updateFileProcessReference({
      type,
      reference_id: id,
    })
      .then(() => {
        getProcessReferenceProgess(type, id);
      })
      .catch((error) => {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: UPLOAD_LANG.transcript.error.title,
          description: message || 'File Progewss Error',
        });
      });
  };

  useEffect(() => {
    if (item.status === 'Done') return;

    if (item.file_type === 'note') {
      triggerFileProcessReference({
        type: 'notes',
        reference_id: item._id,
      });
      getProcessReferenceProgess('notes', item._id);
    }

    getUploadedProgess({ fileId: item._id });
  }, []);

  const getProgressBarPercentage = () => {
    return getTotalPercentage([progressBar]);
  };

  useEffect(() => {
    // socket.emit('join_room', item._id);

    socket.on(`extraction_status_${item._id}`, (data: any) => {
      // setFileProgressBar(data);
      const parsedData = JSON.parse(data) as {
        status: string;
        progress_bar: number;
      };
      setProgressBar(parsedData.progress_bar);
      setDisplayCurrentStatus(parsedData.status);

      if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
        socket.off(`extraction_status_${item._id}`);

        if (refetchChatRoom) {
          refetchChatRoom();
        }
      }
    });

    return () => {
      socket.off(`extraction_status_${item._id}`);
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      <FileCheckbox
        disabled={item.status !== 'Done'}
        id={item._id}
        is_used={isUsed || false}
        chat_room_id={chatRoomId}
        refetch={refetchChatRoom}
        file_name={item?.file_name}
        file_type={item?.file_type!}
      />
      <CardHoverWrapper
        className={cn(
          'hover:bg-none flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border p-2',
          (disableClickFile || isLoadingApiUrl) && 'pointer-events-none',
          theme !== 'light' && 'border-stroke-card',
        )}
        onClick={() => {
          if (item.file_type !== 'note') {
            if (FILE_TYPES.includes(item?.file_type!)) {
              handleShowPdfViewer(item?._id);
              setShowPip(false);
            } else {
              handleShowPip(item?.transcription_id!);
            }
          }
        }}
      >
        {/* <FaRegFileAlt className="w-6 h-6 text-[#3090FB]" /> */}
        <div className="w-full min-w-0 bg-red-500/0">
          <div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex aspect-square h-full flex-shrink-0 items-center justify-center bg-red-500/0',
                  !FILE_TYPES.includes(item?.file_type!)
                    ? 'w-[32px]'
                    : 'mx-1 w-[24px]',

                  item?.file_type === 'audio' && 'w-[1.5rem]',
                )}
              >
                {videoType[item.file_type || 'video'] ||
                  (item.file_type !== 'video' && item.file_type !== 'note' ? (
                    <Icon.File
                      width={40}
                      height={40}
                      className="text-[#3090FB]"
                    />
                  ) : null) ||
                  (item?.file_type === 'note' && (
                    <Icon.Note className="size-6 text-[#3090FB]" />
                  ))}
              </div>

              <div className="w-full min-w-0">
                <div className="flex items-center justify-between">
                  <p
                    className={cn(
                      'w-full truncate bg-red-400/0 text-sm font-semibold',
                    )}
                    title={item?.file_name}
                    onClick={() => {
                      if (item.file_type === 'note') {
                        setShowFilesSidebar(false);
                        setShowNotes(true);
                        setIsNotesClicked(true);
                        setActiveNoteId(item?._id);
                      }
                    }}
                  >
                    {item?.file_name}
                  </p>
                  {uploadError && (
                    <MdErrorOutline className="h-5 w-5 text-primary-500" />
                  )}
                </div>
                <div className="flex items-center gap-1 text-xxs text-placeholder-main">
                  <p
                    className={cn(
                      'uppercase',
                      item?.file_type === 'note' &&
                        'capitalize text-text-paragraph',
                    )}
                  >
                    {item.file_type}
                  </p>
                  {item?.file_type !== 'note' ? (
                    <p>
                      {item?.file_size && `• ${bytesToMB(item?.file_size)}MB`}
                    </p>
                  ) : (
                    <p>• {formatDateTime(dateCreated)}</p>
                  )}
                </div>
                {itemStatus !== 'Done' && item.file_type === 'note' && (
                  <>
                    {itemStatus !== 'Error' && (
                      <ProgressBar
                        className="border-none"
                        innerClassName={cn(
                          'bg-red-500',
                          getProgressBarPercentage() < 50 && 'bg-[#FBCC42]',
                          getProgressBarPercentage() >= 50 && 'bg-[#3090FB]',
                          getProgressBarPercentage() === 100 && 'bg-[#32D291]',
                        )}
                        progress={`${progressBar}`}
                        hasStatus
                        statusClassname="text-[.8rem] ml-1 font-semibold"
                      />
                    )}
                  </>
                )}
                {itemStatus === 'Done' &&
                  item.file_type === 'note' &&
                  item.date_updated &&
                  item.date_created &&
                  !isUpdateDismissed &&
                  Date.parse(item.date_updated) >
                    Date.parse(item.date_created) && (
                    <div className="flex w-full flex-col text-[10px]">
                      <span>There’s a new version of this note</span>
                      <div className="flex w-full flex-wrap gap-[5px] pt-[4px]">
                        <button
                          id="update-button-singlefile"
                          type="button"
                          className="text-[11px] font-semibold text-[#e05044] hover:underline"
                          onClick={() => {
                            updateNoteReference('notes', item._id);
                          }}
                        >
                          Update
                        </button>
                        <button
                          id="dismiss-button-singlefile"
                          type="button"
                          className="text-[11px] font-semibold text-[#71717a] hover:underline"
                          onClick={() => {
                            setisUpdateDismissed(true);
                          }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                {itemStatus === 'Error' &&
                  item.file_type === 'note' &&
                  item.date_updated &&
                  item.date_created &&
                  Date.parse(item.date_updated) >
                    Date.parse(item.date_created) && (
                    <div className="flex w-full flex-col text-[10px]">
                      <div className="flex w-full flex-wrap gap-[5px] pt-[0px]">
                        <button
                          type="button"
                          className="text-[11px] font-semibold text-[#e05044] hover:underline"
                          onClick={() => {
                            triggerFileProcessReference({
                              type: 'notes',
                              reference_id: item._id,
                            });
                            getProcessReferenceProgess('notes', item._id);
                          }}
                        >
                          Reprocess
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {!FILE_TYPES.includes(item?.file_type!) &&
              item?.file_type !== 'note' && (
                <div className="mt-1 grid grid-cols-2 justify-center gap-2">
                  <Badge
                    variant="secondary"
                    className="cursor-pointer justify-center bg-message-bar-files py-2 text-xs font-medium text-text-paragraph hover:bg-message-bar-files/70"
                    onClick={(e) => {
                      e.stopPropagation();

                      handleShowPip(item?.transcription_id!);
                    }}
                  >
                    Picture-in-Picture
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'cursor-pointer justify-center bg-message-bar-files py-2 text-xs font-medium text-text-paragraph hover:bg-message-bar-files/70',
                      (uploadToApp.UploadedFiles.length !== 0 || isBotTyping) &&
                        'pointer-events-none opacity-50',
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.file_type === 'youtube') {
                        window.location.href = `/transcriptions/transcription?processId=${item?.transcription_id}&fileId=${item._id}`;

                        return;
                      }

                      window.location.href = `/transcriptions/transcription?processId=${item?.transcription_id}&fileId=${item._id}`;
                    }}
                  >
                    Transcript
                  </Badge>
                </div>
              )}
          </div>
          {item.status !== 'Done' &&
            item.file_type !== 'note' &&
            errorMessage === '' && (
              <>
                <p className="text-[.7rem] font-semibold">
                  {displayCurrentStatus}
                </p>
                {item.status !== 'Error' && (
                  <ProgressBar
                    className="border-none"
                    // innerClassName={cn(
                    //   'bg-red-500',
                    //   getProgressBarPercentage() < 50 && 'bg-[#FBCC42]',
                    //   getProgressBarPercentage() >= 50 && 'bg-[#3090FB]',
                    //   getProgressBarPercentage() === 100 &&
                    //     'bg-[#32D291]',
                    // )}
                    progress={`${progressBar}`}
                    hasStatus
                    statusClassname="text-[.8rem] ml-1 font-semibold"
                  />
                )}
              </>
            )}

          {errorMessage !== '' && (
            <span className="text-xs text-red-500">{errorMessage}</span>
          )}
        </div>
      </CardHoverWrapper>
    </div>
  );
};

export default SingleFile;
