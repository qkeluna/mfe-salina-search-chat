/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-promise-executor-return */
/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import {
  useLinkProcessService,
  useLinkUploadService,
  userVideoInfoService,
  useUploadVideoFileService,
} from '@/dataServices/salina';
import { TRANSCRIPT_YT } from '@/lib/constants';
import {
  extractServerErrorMessage,
  getHostname,
  getVideoId,
  redirectToHome,
} from '@/lib/helpers/stringHelpers';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAudioStreamService } from '@/dataServices/salina/audioStream';
import useCreateVideoChatService, {
  CreateChatRoomPayload,
} from '@/dataServices/salina/createVideoChat';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { chatLang } from '@/lib/lang/chatLang';
import useWebSocketHook from './useWebsocket';
import { useSetPlayerLink } from './useSetPlayerLink';

export type CreateFileIdAndRoomIdProps = {
  transcriptionName?: string;
  fileSize?: number;
  type?: string;
  progressBar: string;
  processId: string;
  fileName: string;
  fileType: string;
  videoSource: string;
  uploadedFileType: string;
  chat_room_id?: string;
  to_be_summarized?: boolean;
};

/**
 * Manages the upload process for video files and handles related operations.
 */
const useUploadFile = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const { pathname } = location;
  const isInMyFiles = pathname.includes('/files');
  const isInVideoChat = pathname === '/transcriptions/chat';
  const isInChatroom = pathname === '/chat';
  const isInHomeCard = pathname === '/home';
  const navigate = useNavigate();
  const { singleFile } = useFileStore();
  const { setOpenUploadVideoModal } = useMainStore(['setOpenUploadVideoModal']);
  const { useLinkProcess } = useLinkProcessService();
  const { useUploadVideoFile } = useUploadVideoFileService();

  const [, setSearcParams] = useSearchParams();
  const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  const {
    setUploadedTranscribePercentage,
    setUploadedTranscriptPercentage,
    setCurrentStateInWords,
    resetState,
    setDownloadInProgress,
  } = useUploadStore();

  const { setVideoLink, setVideoDetails, setAudioStreamLink } = transcribeStore(
    ['setVideoLink', 'setVideoDetails', 'setAudioStreamLink'],
  );
  const { audioStream } = useAudioStreamService();
  const { userVideoInfo } = userVideoInfoService();
  const { useLinkUpload } = useLinkUploadService();
  const { useCreateVideoChat } = useCreateVideoChatService();

  const { currentRoomId } = useChatroomStore();
  const { setCurrentFileId } = useFileStore();

  const { chat, setIsVideoAttaching, setIsFileAttaching } = useChatStore([
    'chat',
    'setIsVideoAttaching',
    'setIsFileAttaching',
  ]);

  const { setShowPip } = videoPlayerStore(['setShowPip']);

  const { vidToProcess, addVid, setVideoProcessId } = useChatWithVideo();

  const { setSocketUrl, dlpMessage } = useWebSocketHook();

  const { getFileProgressDao } = uploadProgressService();

  const { reset: resetZustandBot } = useChatBotResponseStore();

  const { mutateAsync } = useMutation(useUploadVideoFile);

  const { getVideoLinksDao } = useUploadVideo();

  const { mutateAsync: linkUploadMutation } = useMutation(useLinkUpload);

  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);

  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);

  const { setPlayerLink } = useSetPlayerLink();

  /**
   * Fetches the audio link for a given process ID and updates the state accordingly.
   * @param {Object} params - The parameters for fetching the audio link.
   * @param {string} params.processId - The ID of the process.
   * @param {boolean} [params.hasPIP] - Indicates if PIP should be shown.
   * @param {boolean} [params.forVideo] - Indicates if the audio link is for a video.
   */
  const getAudioLink = async ({
    processId,
    hasPIP,
    forVideo = false,
  }: {
    processId: string;
    hasPIP?: boolean;
    forVideo?: boolean;
    videoJS?: boolean;
  }) => {
    try {
      const response = await audioStream({ process_id: processId });
      const audioUrl = response.data.audio_stream_url;
      if (hasPIP) {
        setShowPip(true);
      }

      if (forVideo) {
        setVideoLink(audioUrl);
        return;
      }

      setAudioStreamLink(audioUrl);
    } catch (error: any) {
      console.error(error);
    }
  };

  /**
   * Retrieves the video link for a given process ID and updates the state with the video and audio data.
   * @param {Object} params - The parameters for fetching the video link.
   * @param {string} params.processId - The ID of the process.
   * @param {boolean} [params.hasPIP] - Indicates if PIP should be shown.
   * @param {string} [params.file_name] - The name of the file.
   */
  const getVideoLink = async ({
    processId,
    hasPIP,
    file_name,
  }: {
    processId: string;
    hasPIP?: boolean;
    file_name?: string;
  }) => {
    try {
      const videoLinkResponse = await getVideoLinksDao({
        process_id: processId,
        file_type: 'mp4',
      });

      const { raw, converted } = videoLinkResponse.data.presigned_urls;

      if (hasPIP) {
        setShowPip(true);
      }

      const getAudio = await fetch(converted);

      const getAudioBlob = await getAudio.blob();
      const audioUrl = URL.createObjectURL(getAudioBlob);
      const getVideo = await fetch(raw);
      const getVideoBlob = await getVideo.blob();
      const videoUrl = URL.createObjectURL(getVideoBlob);

      // setTranscodedData({
      //   file_name,
      //   video_base64: getVideoBlob,
      //   audio_base64: getVideoBlob,
      //   audio_url: audioUrl,
      //   video_url: videoUrl,
      // });

      setPlayerLink({
        file_name: file_name!,
        audioUrl,
        videoUrl,
      });
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      if (message === 'not found') {
        getVideoLink({ processId, hasPIP, file_name });
        return;
      }

      resetZustandBot();

      console.error(error);

      setTimeout(() => {
        navigate('/');
      }, 6000);
    }
  };

  /**
   * Monitors the upload progress of a file and updates the state accordingly.
   * @param {Object} params - The parameters for monitoring upload progress.
   * @param {string} params.fileId - The ID of the file.
   * @param {string} [params.roomId] - The ID of the room.
   * @param {string} [params.processId] - The ID of the process.
   * @param {string} [params.fileType] - The type of the file.
   */
  const getUploadedProgess = async ({
    fileId,
    roomId,
    processId,
    fileType,
  }: {
    fileId: string;
    roomId?: string;
    processId?: string;
    fileType?: string;
  }) => {
    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      setCurrentStateInWords(responseProgress.data.status);
      setUploadedTranscriptPercentage(responseProgress.data.progress);

      if (
        responseProgress.data.progress !== 100 &&
        responseProgress.data.status !== 'Done'
      ) {
        setTimeout(
          () => getUploadedProgess({ fileId, roomId, processId, fileType }),
          700,
        );

        return;
      }

      resetZustandBot();

      if (isInVideoChat) {
        setSearcParams(
          (prevParams) => {
            prevParams.set('fileId', fileId);
            prevParams.set('roomId', roomId!);
            return prevParams;
          },
          { replace: true },
        );
      }

      if (isInHomeCard) {
        setOpenUploadVideoModal(false);
        navigate(
          `${MAIN_ROUTES.TRANSCRIPTION}?processId=${processId}&fileId=${fileId}&type=${fileType}`,
          { replace: true },
        );
      }

      if (singleFile.refetch && isInMyFiles) {
        setTimeout(() => {
          setDownloadInProgress(false);
          queryClient.invalidateQueries({ queryKey: ['all_files_myfiles'] });
          singleFile.refetch();
          navigate(pathname, { state: '', replace: true });
          resetState();
        }, 1000);
      }

      if (isInChatroom && chat.refetch) {
        queryClient.invalidateQueries({ queryKey: ['chat_history'] });
        queryClient.invalidateQueries({ queryKey: ['chatrooms'] });
        setCurrentFileId(fileId);

        chat.refetch();
        setIsFileAttaching(false);
        setIsVideoAttaching(false);
        location.state = null;
        resetZustandBot();
      }
    } catch (error) {
      navigate(pathname, { state: '', replace: true });

      console.error(error);
      resetZustandBot();
      setTimeout(() => {
        navigate('/');
      }, 6000);
    }
  };

  /**
   * Creates a file ID and room ID based on the provided parameters and initiates the upload progress monitoring.
   * @param {CreateFileIdAndRoomIdProps} params - The parameters for creating file and room IDs.
   */
  const createFileIdAndRoomId = async (params: CreateFileIdAndRoomIdProps) => {
    const {
      fileName,
      processId,
      fileType,
      progressBar,
      videoSource,
      uploadedFileType,
      fileSize,
      chat_room_id,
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
      chat_room_id: chat_room_id || undefined,
    };

    try {
      const response: any = await mutateCreateFileIdAndRoomId(payload);
      const fileId = response.file_id;
      const roomId = chat_room_id;
      getUploadedProgess({
        fileId,
        roomId,
        processId,
        fileType: uploadedFileType ?? getHostname(videoSource),
      });
    } catch (error) {
      console.error(error);
      resetZustandBot();

      setTimeout(() => {
        navigate('/');
      }, 6000);
    }
  };

  /**
   * Retrieves video information based on the provided process ID and updates the state accordingly.
   * @param {Object} params - The parameters for fetching video information.
   * @param {string} params.processId - The ID of the process.
   * @param {string} [params.fileName] - The name of the file.
   * @param {boolean} [params.stopProcess] - Indicates if the process should be stopped.
   * @param {boolean} [params.hasVideoLink] - Indicates if a video link should be fetched.
   * @param {boolean} [params.hasPIP] - Indicates if PIP should be shown.
   */
  const videoInfo = async ({
    processId,
    fileName,
    stopProcess,
    hasVideoLink = true,
    hasPIP = true,
  }: {
    processId: string;
    fileName?: string;
    stopProcess?: boolean;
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
      const file_name = transcription.transcription_name;
      const progressBarAsString = transcription.progress_bar.percentDone;
      const progressBarAsNumber =
        transcription.progress_bar.percentDoneAsNumber;
      const progressStatus = transcription.process_status;
      const displayStatus = transcription.current_process;

      if (progressStatus === 'locked') {
        setCurrentStateInWords(progressStatus);

        toast({
          variant: 'default',
          title: chatWithVideo.noToken.error.title,
          description: chatWithVideo.creating.error.description,
        });
        resetZustandBot();

        redirectToHome();

        return '';
      }

      setVideoProcessId(responseProcessId);

      setCurrentStateInWords(displayStatus || chatLang.fileUploading);
      setUploadedTranscribePercentage(progressBarAsNumber);

      if (progressBarAsString !== '100%' || progressStatus !== 'done') {
        setTimeout(() => {
          videoInfo({ processId: responseProcessId });
        }, 1000);

        return '';
      }

      if (hasVideoLink) {
        if (transcription.file_type === TRANSCRIPT_YT && hasVideoLink) {
          if (hasPIP) {
            setShowPip(true);
          }

          const urlHostName = getHostname(transcription.video_source);
          if (urlHostName === 'bbc') {
            getAudioLink({ processId: transcription._id, forVideo: true });

            return '';
          }

          setVideoLink(transcription.video_source);
        } else {
          console.log('file_name', file_name);
          getVideoLink({ processId: transcription._id, hasPIP, file_name });
        }
      }

      setVideoDetails(transcription);
      console.log('hello', transcription);

      if (
        (progressBarAsString === '100%' || progressStatus === 'done') &&
        stopProcess
      ) {
        return transcription;
      }

      const neededParams: CreateFileIdAndRoomIdProps = {
        fileName: transcription.transcription_name! || fileName!,
        processId: transcription._id,
        fileType: transcription.file_type,
        progressBar: transcription.progress_bar.percentDone,
        uploadedFileType: transcription.upload_file_type!,
        videoSource: transcription.video_source,
        fileSize: transcription.file_size_in_bytes!,
        chat_room_id: isInChatroom ? currentRoomId : undefined,
      };

      createFileIdAndRoomId(neededParams);

      return '';
    } catch (error) {
      console.error(error);
      resetZustandBot();
      setTimeout(() => {
        navigate('/');
      }, 6000);
      return '';
    }
  };

  /**
   * Uploads a video file and initiates the video information retrieval process.
   * @param {File} file - The video file to upload.
   */
  const uploadVideoFile = async (file: File) => {
    const payload = {
      data: {
        app_from: 'unified_app',
        transcription_name: file.name,
      },
      file,
    };

    try {
      const response = await mutateAsync(payload);
      videoInfo({ processId: response.process_id });
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Uploads a video link and adds it to the video processing queue.
   * @param {Object} params - The parameters for uploading the video link.
   * @param {string} params.link - The video link to upload.
   * @param {string} [params.selectedModel] - The selected model for processing.
   * @param {boolean} [params.proceedDlp] - Indicates if DLP should proceed.
   */
  const uploadVideoLink = async ({
    link,
    selectedModel,
    proceedDlp = true,
  }: {
    link: string;
    selectedModel?: string;
    proceedDlp?: boolean;
  }) => {
    const payload = {
      transcription_name: getVideoId(link),
      video_source: link,
      app_from: 'unified_app',
    };

    try {
      const response = await linkUploadMutation(payload);
      addVid({
        link,
        model: selectedModel!,
        _id: response.process_id,
        name: getVideoId(link),
      });

      if (proceedDlp) {
        setSocketUrl({
          dlp: `${SALINA.WEBSOCKET.DL_PROGRESS}${response.process_id}`,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Processes the video link for uploading.
   */
  const processLink = async () => {
    try {
      const response = await mutateAsyncProcessVid({
        process_id: vidToProcess._id,
      });
      videoInfo({ processId: response.process_id });
    } catch (error) {
      console.error(error);
    }
  };

  return {
    processLink,
    getVideoLink,
    videoInfo,
    getUploadedProgess,
    uploadVideoFile,
    uploadVideoLink,
    dlpMessage,
    getAudioLink,
  };
};

export default useUploadFile;
