/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import Icon from '@/assets/icons/Icon';
import SelectedVideo from '@/components/customs/UploadVideo/SelectedVideo';
import { Button } from '@/components/ui';
import { MAXIMUM_UPLOADS } from '@/lib/constants';
import { modalLang } from '@/lib/lang/modalLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { cn } from '@/lib/utils';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { CaretRightIcon } from '@radix-ui/react-icons';
import { ChangeEvent, useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
// import { useUploadVideoFile } from '@/dataServices/salina';
// import useUploadFile from '@/hooks/useUploadFile';
// import { MessageType } from '@/lib/typings/IBebotChatHistory';
import BodyText from '@/components/customs/Typography/BodyText';
import Flex from '@/components/customs/Wrappers/Flex';
import { CONFIG } from '@/config/config';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { fileTypeChecker } from '@/lib/helpers/stringHelpers';
import { ICreateChatRoomResponsePayload } from '@/lib/typings/IBebotChatroom';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import sign from 'jwt-encode';

interface Props {
  setActiveMode: (mode: 'none' | 'upload' | 'link') => void;
  isInHomeCard?: boolean;
  // setMessages?: React.Dispatch<React.SetStateAction<MessageType[]>>;
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  multipleFiles?: boolean;
  uploadFrom?: '/chat';
  projectId?: string;
}

const FromComputer = ({
  setActiveMode,
  isInHomeCard,
  canUploadDocuments,
  canUploadVideos,
  multipleFiles,
  uploadFrom,
}: Props) => {
  const {
    closeModal,
    setSelectedPlatform,
    setOpenUploadVideoModal,
    setSelectedSearchSource,
    setShowFilesSidebar,
    setIsFileUploadLoading,
  } = useMainStore([
    'closeModal',
    'setSelectedPlatform',
    'setOpenUploadVideoModal',
    'setSelectedSearchSource',
    'setShowFilesSidebar',
    'setIsFileUploadLoading',
  ]);
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { setMultipleFileId, setCurrentFileId } = useFileStore();
  const {
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
    setIsVideoAttaching,
    setIsFileAttaching,
    uploadFileModalOpen,
    setUploadFileModalOpen,
    setIsUploadingFile,
    isUploadingFile,
    isInModal,
  } = useChatStore([
    'setIsVideoAttaching',
    'setIsFileAttaching',
    'isUploadingFile',
    'uploadVideoModalOpen',
    'setUploadVideoModalOpen',
    'uploadFileModalOpen',
    'setUploadFileModalOpen',
    'setIsUploadingFile',
    'isInModal',
  ]);
  const { resetChatWithVideo } = useChatWithVideo();
  const { resetState, setUploadToApp, isVerifyingLink } = useUploadStore();
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { user } = useAuthStore();
  const { logsParameter: geoInfo } = useLogStore();
  // const { mutateAsync } = useMutation(useUploadVideoFile);
  const { reset: resetZustandBotResponseValue, setBotResponse } =
    useChatBotResponseStore();
  // const { videoUpload } = useUploadFile();
  const { upload } = bebotUploadService();
  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const { mutateAsync: uploadMutation } = useMutation(upload);

  const { setShowPip, setIsVideoPlaying } = videoPlayerStore([
    'setShowPip',
    'setIsVideoPlaying',
  ]);

  const navigate = useNavigate();
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging] = useState<boolean>(false);

  const location = useLocation();
  const { pathname } = location;
  const isInMyFiles = pathname === '/files';
  const isInHome = pathname.includes('/home');

  const { socket } = useWebSocket();

  const handleUpload = async (file: File[]) => {
    try {
      const response = await uploadMutation({
        file_upload: file,
        platform: 'unified',
        project_id: files[0]?.project_id,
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
      });

      if (response.data.files.length !== 0) {
        const fileIds = response.data.files.map((f) => f.file_id);

        fileIds.forEach((fileId) => {
          socket.emit('join_room', fileId);
        });

        if (fileIds.length > 1) {
          const fileIdsString = `[${fileIds.join(', ')}]`;
          setMultipleFileId(fileIdsString);
          setShowFilesSidebar(true);
        }
      }

      setCurrentFileId(response.data.files[0].file_id);
      setCurrentRoomId(response.chat_room_id);
      setSelectedPlatform('bebot');
      setShowFilesSidebar(false);
      setIsFileUploadLoading(false);

      // navigate(
      //   `${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
      //     response.files[0].file_name,
      //   )}&rid=${response.chat_room_id}`,
      // );

      const payload = {
        file_id: response.data.files[0].file_id,
      };

      try {
        const chatroomResponse = await createChatroomMutation({
          ...payload,
          platform: 'unified',
        });

        const roomId = chatroomResponse.data;

        setCurrentRoomId(roomId);
        setIsUploadingFile(true);
        setUploadToApp({
          UploadedFiles: files,
          currentChatRoomId: roomId,
          uploadedTo: 'chatwithdocs',
        });
        navigate(
          `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${response.data.files[0].file_id}&rid=${roomId}`,
          {
            replace: true,
            // state: { prevPath: pathname, prevPathName: pathname },
          },
        );
        closeModal();
        setVideoLink('');
      } catch (err) {
        console.error(err);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateChatroom = () => {
    createChatroomMutation(
      { is_ai_search: true },
      {
        onSuccess: (response: ICreateChatRoomResponsePayload) => {
          setSelectedPlatform('salina');
          setCurrentRoomId(response.data);
          if (files[0].type === 'video') {
            closeModal();
            navigate(`/chat?rid=${response.data}`, {
              state: { file: files[0].file, type: 'video' },
              replace: true,
            });
            setUploadToApp({
              UploadedFiles: files,
              currentChatRoomId: response.data,
              uploadedTo: 'chat',
            });
          }
          if (files[0].type === 'file') {
            if (isInHome && canUploadDocuments) {
              handleUpload([files[0].file]);
            }
          }
          // navigate(
          //   `${MAIN_ROUTES.CHAT}?query=${query}&search=true&rid=${response.chat_room_id}`,
          // );
          // setSearchParams({
          //   query: query || '',
          //   search: 'true',
          //   rid: response.chat_room_id,
          // });
          // setIsSuggestReply(false);
          // setCurrentRoomId(response.chat_room_id);
          // queryClient.invalidateQueries(['chatrooms']);
        },
        onError: (err: any) => {
          console.error(err);
        },
      },
    );
  };

  const uploadChecker = (file: any) => {
    // * when mutiple uploads just return immediately to dont accept new files when reached the limit
    // * change the max upload size to your desire

    if (files.length >= MAXIMUM_UPLOADS) {
      // setError(modalLang.uploadVideo.err.upload.limit);
      return;
    }

    if (!multipleFiles) {
      setFiles([]);
    }

    const isAlreadyUploaded = files.filter(
      (uploaded: IVid) => uploaded.title === file.name,
    ).length;

    if (isAlreadyUploaded)
      return setError(modalLang.uploadVideo.err.upload.exist);

    // if (videoFileTypeChecker(file.name) && canUploadVideos) {
    //   handleVideoFileUpload(file);
    //   setError('');
    //   return;
    // }

    if (fileTypeChecker(file.name) && canUploadDocuments) {
      handleFileUpload(file);
      setError('');
      return;
    }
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

    if (isInMyFiles || isInHomeCard) {
      newFile.to_be_summarized = true;
    }

    // setFiles([newFile]);
    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    setFiles((prev) => [...prev, newFile]);
  };

  // const handleVideoFileUpload = (file: any) => {
  //   // if (!videoFileTypeChecker(file.name)) {
  //   //   setError(modalLang.uploadVideo.err.upload.fileType);
  //   //   return;
  //   // }

  //   // const isAlreadyUploaded = files.filter(
  //   //   (uploaded: IVid) => uploaded.title === file.name,
  //   // ).length;

  //   // if (isAlreadyUploaded)
  //   //   return setError(modalLang.uploadVideo.err.upload.exist);

  //   if (
  //     file.name.includes('.flv') ||
  //     file.name.includes('.avi') ||
  //     file.name.includes('.wmv')
  //   ) {
  //     const newVid: UploadedFileProps = {
  //       title: file.name,
  //       id: Math.random() * 999,
  //       blobLink: '',
  //       duration: '',
  //       type: 'video',
  //       file,
  //     };

  //     if (isInMyFiles || isInHomeCard) {
  //       newVid.to_be_summarized = true;
  //     }

  //     // setFiles([newVid]);
  //     // * uncomment the bottom line and comment the top line if you want to
  //     // * make multiple upload.
  //     setFiles((prev) => [...prev, newVid]);
  //     return;
  //   }

  //   const videoUrl = URL.createObjectURL(file);

  //   const video = document.createElement('video');
  //   video.src = videoUrl;

  //   video.onloadedmetadata = () => {
  //     const duration = video.duration;

  //     if (video.duration < MINIMUM_DURATION) {
  //       return setError(modalLang.uploadVideo.err.upload.duration);
  //     }

  //     const newVid: UploadedFileProps = {
  //       title: file.name,
  //       id: Math.random() * 999,
  //       blobLink: videoUrl,
  //       duration: secondsToDuration(duration),
  //       file,
  //       type: 'video',
  //     };

  //     if (isInMyFiles || isInHomeCard) {
  //       newVid.to_be_summarized = true;
  //     }

  //     // setFiles([newVid]);
  //     // * uncomment the bottom line and comment the top line if you want to
  //     // * make multiple upload.
  //     setFiles((prev) => [...prev, newVid]);
  //   };
  // };

  // const dropHandler = (e: any) => {
  //   e.preventDefault();
  //   const filesFromDrop = Array.from(e.dataTransfer.files);
  //   // filesFromDrop.map((file: any) => handleVideoFileUpload(file));

  //   filesFromDrop
  //     .slice(0, multipleFiles ? MAXIMUM_UPLOADS : 1)
  //     .map((file: any) => uploadChecker(file));
  // };

  // const dragOver = (e: DragEvent<HTMLDivElement>, isOver: boolean) => {
  //   e.preventDefault();
  //   setDragging(isOver);
  // };

  const changeEvent = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // handleVideoFileUpload(arrayOfFiles[0]);
    // uploadChecker(arrayOfFiles[0]);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, multipleFiles ? MAXIMUM_UPLOADS : 1)
      ?.map((file: any) => uploadChecker(file));
  };

  const removeFile = (id: number) => {
    const filtered = files.filter((file: IVid) => file.id !== id);
    setFiles(filtered);
    setError('');
  };

  const submitHandler = (e: any) => {
    e.preventDefault();
    setLoading(false);
    resetChatWithVideo();
    resetState();
    resetZustandBotResponseValue();
    // setDownloadInProgress(true);
    setShowPip(false);

    setSelectedSearchSource(undefined);
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });

    if (isInHome && !isInHomeCard) {
      setBotResponse({ isDone: false });
      setIsVideoAttaching(true);
      handleCreateChatroom();
      setIsUploadingFile(true);
      setVideoLink('');
    }

    if (isInHomeCard) {
      if (files[0].type === 'link') return;

      // uploadVideoFile(files[0].file);
      setUploadToApp({ UploadedFiles: files, uploadedTo: 'chat' });
      closeModal();
      setOpenUploadVideoModal(true);
      setIsUploadingFile(true);
    }

    // * asd go to fileUpload tsx
    // console.log(files);

    if (isInMyFiles) {
      // setFilesFromComputer(files);
      // navigate('/files', {
      //   state: { file: files, selectedModel },
      //   replace: true,
      // });

      setUploadToApp({ UploadedFiles: files, uploadedTo: 'files' });
      closeModal();
    }

    if (uploadFileModalOpen) {
      if (files[0].type === 'video') return;

      setIsFileAttaching(true);
      setUploadFileModalOpen(false);
      setUploadToApp({
        UploadedFiles: files,
        uploadedTo: 'chat',
      });

      if (!isInModal) {
        closeModal();
      }
    }

    if (uploadVideoModalOpen) {
      if (files[0].type === 'file') return;

      // console.log(files);
      setSelectedPlatform('salina');
      // uploadVideoFile(files[0].file);
      setUploadToApp({
        UploadedFiles: files,
        uploadedTo: 'chat',
      });
      setUploadVideoModalOpen(false);
      setIsUploadingFile(true);
      setIsVideoAttaching(true);
      closeModal();
    }

    setLoading(true);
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

    if (files.length >= MAXIMUM_UPLOADS && multipleFiles) {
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
            uploadFrom === '/chat' && 'p-1',
          )}
          onClick={() => {
            if (canUploadDocuments) {
              return;
            }

            const signedToken = sign(
              { access_token: user.token },
              CONFIG.ACCESS_SECRET,
            );

            if (CONFIG.SALINA_TRANSCODER_URL) {
              window.location.href = `${
                CONFIG.SALINA_TRANSCODER_URL
              }?token=${signedToken}${
                pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''
              }`;
            }

            // if (window.location.origin.includes('ai-dev.salina.app')) {
            //   window.location.href = `https://ai-dev.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('localhost')) {
            //   window.location.href = `http://localhost:5173/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('staging')) {
            //   window.location.href = `https://ai-staging.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('beta')) {
            //   window.location.href = `https://ai-beta.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // }
          }}
          // onDragOver={(e) => dragOver(e, true)}
          // onDragLeave={(e) => dragOver(e, false)}
          // onDrop={dropHandler}
        >
          <Flex variant="startCentered" className="w-full gap-2">
            <Icon.Upload
              className={cn(
                'w-[5rem] [&>path]:fill-icon-main',
                uploadFrom === '/chat' && '[&>path]:fill-primary-500',
              )} // [&>path]:fill-primary-500
            />
            <div>
              <p className="text-base font-semibold text-text-paragraph">
                {uploadFrom === '/chat'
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
            // {...(canUploadVideos &&
            //   canUploadDocuments && {
            //     accept:
            //       'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain',
            //   })}
            {...(canUploadDocuments && {
              accept:
                'application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain',
            })}
            // {...(canUploadVideos && {
            //   accept:
            //     'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv',
            // })}
            accept={acceptedInputFiles()}
            multiple={multipleFiles}
            onChange={changeEvent}
            hidden
            value=""
          />
        </div>
      </label>

      {files?.map((file: IVid, ind) => (
        <SelectedVideo
          key={`file-${ind}`}
          vidInfo={file}
          remove={removeFile}
          isUploadingFile={isUploadingFile}
        />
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
            loading
          }
          className="w-full"
          type="submit"
          loading={loading}
        >
          {modalLang.uploadVideo.btn}
        </Button>
      )}
    </form>
  );
};

export default FromComputer;
