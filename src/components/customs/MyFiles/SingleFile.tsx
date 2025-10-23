/* eslint-disable react/destructuring-assignment */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { markDownElements } from '@/hooks/useMarkDown';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { getFileTypeIcon, videoFiles } from '@/lib/static/myFiles/fileType';
import { IFiles } from '@/lib/typings/IFile';
import { cn, getDateDistanceV1 } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { getVideoCover } from '@rajesh896/video-thumbnails-generator';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Img } from 'react-image';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import { useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import DropdownSort from '../DropdownSort/DropdownSort';
import AudioVisualizer3DIcon from '../PIP/AudioVisualizer3DIcon';
import FileMenus from './FileMenus';
import FileProgress from './FileProgress';
import MoveToFolderModal from './MoveToFolderModal';
import ViewChatsModal from './ViewChatsModal';

type Props = { refetch: boolean; filesLenght?: number } & IFiles;

type CardScoreType = {
  chats: number;
  max_chats: number;
  max_desc_line: number;
  min_desc_line: number;
  height_step: Number;
};

const getCardScore = ({
  chats,
  max_chats,
  max_desc_line,
  min_desc_line,
  height_step,
}: CardScoreType) => {
  // # Ensure chats don't go below zero
  const determineNumberOfChats = Math.max(chats, 0);

  // # Calculate a score between 0 and 1 based on the number of chats relative to max
  const numberOfLinesPercentage =
    (determineNumberOfChats / max_chats) * max_desc_line;

  // # Quantize the score using round and multiplication
  const descriptionLines =
    Math.round(numberOfLinesPercentage / Number(height_step)) *
    Number(height_step);

  // added line
  if (descriptionLines > max_desc_line) {
    return max_desc_line;
  }

  if (descriptionLines > min_desc_line) {
    return descriptionLines;
  }

  return min_desc_line;
};

const SingleFile = (props: Props) => {
  const {
    file_type,
    file_name,
    date_created,
    date_updated,
    refetch,
    _id,
    transcription_data,
    description,
    // thumbnail_sources,
    thumbnail_urls,
    transcription_id,
    // platform,
    filesLenght,
    user_total_chat_count,
    chat_rooms,
    foldered_by_user,
    is_default,
    status,
    worknote_id,
  } = props;

  // const { pathname } = useLocation();
  const { folderIdPath } = useParams();
  // const navigate = useNavigate();
  const { socket } = useWebSocket();
  const { isListLayout, setSingleFile, setCurrentFileId } = useFileStore();
  const { salinaToken } = useAuthStore();
  const { selectedFiles, setSelectedFiles, addMyFilesModalOpen } =
    useMyFilesStore();

  const { getVideoLinksDao, useUploadVideoThumbnail } = useUploadVideo();

  const { setCurrentRoomId } = useChatroomStore();
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setModalConfig,
    setShowActivitySidebar,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setShowActivitySidebar',
    'setModalConfig',
  ]);
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { createChatRoom, getInfiniteChatrooms } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  const { theme } = useTheme();

  const [fetchChatRoomData] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [displayCurrentStatus, setDisplayCurrentStatus] = useState(status);

  const isSelectedToAddFiles = selectedFiles.includes(_id!);

  const { selectedNote } = useNotesStore();

  const { data: chatRoomData, isLoading: isChatroomsLoading } =
    getInfiniteChatrooms({
      payload: { file_id: _id || '', limit: 10 },
      enabled: fetchChatRoomData,
    });

  const createChatRoomFn = async ({ file_id }: { file_id?: string }) => {
    const payload = {
      file_id,
    };

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.data;

      setCurrentRoomId(roomId);
      setCurrentFileId(file_id!);

      // Using the correct route structure from MAIN_ROUTES
      window.location.href = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${roomId}`;
      setVideoLink('');
    } catch (error: any) {
      toast({
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  const clickFile = () => {
    if (videoFiles.includes(file_type?.toLowerCase()!)) {
      window.location.href = `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${transcription_id}&fileId=${_id}`;

      socket.emit('join_room', transcription_id);
      return;
    }

    if (chat_rooms.length === 0) {
      createChatRoomFn({ file_id: _id! });
    }
    if (chat_rooms.length === 1) {
      window.location.href = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${chat_rooms[0]._id}`;
      return;
    }
    if (chat_rooms.length > 1) {
      window.location.href = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`;
    }
  };

  const extractThumbnail = () => {
    if (file_type?.toLowerCase() === 'audio') {
      return null;
    }

    if (file_type === 'youtube') {
      const url = transcription_data?.video_source;
      const regex = /(?:\?v=([^&]+)|\/shorts\/([^&]+))/;
      const match = url?.match(regex);
      // const match = url?.match(/[?&]v=([^&]+)|shorts\/([^&]+)/);
      const videoId = match ? (match?.[1] ?? match?.[2]) : '';

      // return `https://i.ytimg.com/vi_webp/${videoId}/maxresdefault.webp`;

      // return `https://i3.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

      // return `http://i3.ytimg.com/vi/${videoId}/sddefault.jpg`;

      return `http://i3.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      // return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }
    // console.log('platform', platform);
    // if (thumbnail_sources && platform === 'bebot') {
    //   return getImageUrl(thumbnail_sources.large, salinaToken.access_token);
    // }

    // if (thumbnail_sources) {
    //   return getImageUrl(thumbnail_sources.small, salinaToken.access_token);
    // }

    // console.log('thumbnail_sources', thumbnail_sources);
    // console.log('thumbnail_sources.large', thumbnail_sources?.large);

    if (thumbnail_urls) {
      return getImageUrl(thumbnail_urls.small, salinaToken.access_token);
    }

    return '';
    // return <Audio2 />;
  };
  // console.log('imageUrl', thumbnail_sources);
  const uploadvideoThumbnail = async ({ processID }: { processID: string }) => {
    try {
      const responseLink = await getVideoLinksDao({
        file_type: 'mp4',
        process_id: processID,
      });

      const thumbnail = await getVideoCover(
        responseLink.data.presigned_urls.raw,
      );

      // console.log('thumbnail', thumbnail);

      useUploadVideoThumbnail({
        extension: 'jpg',
        thumbnail,
        process_id: processID,
      });

      setImageUrl(thumbnail);
    } catch (error) {
      console.error('error uploading thumbnail', error);
    }
  };

  const extractDescription = () => {
    if (!description) return '';

    if (description?.length !== 0) {
      const content = description?.[0]?.content!;
      const descriptionPattern = /\*\*Brief\*\*([\s\S]*)/g;
      const match = content.match(descriptionPattern);

      return match?.[0].replace(/\n/g, ' ').replace(/\*\*Brief\*\*/, '') || '';
    }

    return '';
  };

  const getDisplayFileType = () => {
    if (worknote_id) return 'Worknote';
    if (videoFiles.includes(file_type!)) return file_type;
    return 'Document';
    return 'Document';
  };

  const isFileInNote =
    selectedNote?.file_objects?.some((fileObj: any) => fileObj._id === _id) ||
    false;

  const fileState = () => {
    if (displayCurrentStatus !== 'Done') {
      let progress = 0;

      if (videoFiles.includes(file_type?.toLowerCase()!)) {
        progress = 100;
      }

      return (
        <div className="flex h-[10rem] items-center justify-center bg-card-main px-5 text-text-paragraph">
          <FileProgress
            fileType={file_type!}
            displayCurrentStatus={displayCurrentStatus}
            setDisplayCurrentStatus={setDisplayCurrentStatus}
            progress={progress}
            processId={transcription_id}
            fileId={_id}
          />
        </div>
      );
    }

    if (file_type?.toLowerCase() === 'audio') {
      return (
        <div className="flex h-[10rem] items-center justify-center bg-background-main">
          <AudioVisualizer3DIcon className="size-44" />
        </div>
      );
    }

    return (
      <Img
        src={imageUrl || ''}
        decode={false}
        loader={
          <Skeleton className="h-[10rem] w-full rounded-none bg-slate-900/10" />
        }
        // isLoading={true}
        // onLoad={() => setLoading(false)}
        container={(children) => {
          return (
            <motion.div
              className="w-full"
              initial={{
                height: '10rem',
                opacity: 0,
              }}
              animate={{
                // height: 'auto',
                height: `${videoFiles.includes(file_type?.toLowerCase()!) ? 'auto' : '10rem'}`,
                opacity: 1,
              }}
              transition={{
                height: { delay: 0, duration: 0.4 },
                opacity: { delay: 0.5, duration: 0.4 },
              }}
            >
              {children}
            </motion.div>
          );
        }}
        loading="lazy"
        unloader={<Skeleton className="h-[10rem] w-full rounded-none" />}
        // className="w-full max-h-[20rem] h-auto object-cover border border-solid border-b-0"
        className="h-auto max-h-[20rem] w-full object-cover"
      />
    );
  };

  useEffect(() => {
    const thumbnail = extractThumbnail();

    if (thumbnail) {
      setImageUrl(thumbnail);
      return;
    }

    if (transcription_id && file_type?.toLowerCase() === 'video') {
      uploadvideoThumbnail({ processID: transcription_id });
    }

    setImageUrl(null);
  }, []);

  useEffect(() => {
    if (fetchChatRoomData && !isChatroomsLoading) {
      const data = chatRoomData?.pages?.[0]?.data?.length ?? 0;

      if (data > 1) {
        window.location.href = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`;
      } else {
        setShowDocumentChat(true);
        setShowPdfViewer(true);
        setShowActivitySidebar(false);
        createChatRoomFn({ file_id: _id! });
      }
    }
  }, [fetchChatRoomData, isChatroomsLoading, chatRoomData]);

  return (
    <>
      {isListLayout && (
        <div className="flex flex-wrap items-center gap-2 border-b border-t border-stroke-card px-4 py-2 min-[850px]:flex-nowrap">
          <div className="flex w-full items-center gap-4 bg-red-500/0 min-[850px]:w-[65%]">
            <div
              className={cn(
                'w-[1.5rem] flex-shrink-0',
                file_type === 'audio' && 'w-[1.1rem]',
                file_type === 'facebook' && 'w-[2rem]',
              )}
            >
              {getFileTypeIcon(file_type!)}
            </div>
            <div className="overflow-hidden bg-red-500/0">
              <p
                className={cn('cursor-pointer truncate bg-red-500/0')}
                title={file_name}
                onClick={clickFile}
              >
                {file_name}
              </p>
            </div>
          </div>

          <div className="ml-0 flex w-full items-center justify-between gap-4 min-[850px]:ml-auto min-[850px]:justify-end">
            <p className="flex-shrink-0 text-xs text-black/90">
              Last opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
            </p>
            <DropdownSort
              disabled={refetch}
              icon={
                <Icon.ThreeVerticalDots
                  className={cn('w-[1rem] text-black/90')}
                />
              }
              sortChildren={<FileMenus {...props} />}
              buttonClassName="border-none shadow-none focus-visible:ring-[#71717A]/0 bg-transparent hover:bg-transparent p-0"
            />
          </div>
        </div>
      )}

      {!isListLayout && (
        <motion.div
          className={cn(
            'stom-shadow isolate cursor-pointer overflow-hidden rounded-md bg-card-main shadow-sm transition duration-500 hover:shadow-xl',
            isSelectedToAddFiles &&
              addMyFilesModalOpen &&
              'border border-primary-500',
            addMyFilesModalOpen &&
              isFileInNote &&
              'pointer-events-none opacity-30 hover:shadow-none',
            displayCurrentStatus !== 'Done' && 'cursor-default',
          )}
          onClick={() => {
            if (addMyFilesModalOpen && isFileInNote) {
              return;
            }

            if (displayCurrentStatus === 'Done') {
              if (!isSelectedToAddFiles && addMyFilesModalOpen) {
                setSelectedFiles([...selectedFiles, _id!]);
              } else if (isSelectedToAddFiles && addMyFilesModalOpen) {
                const filteredArray = selectedFiles.filter(
                  (item) => item !== _id,
                );
                setSelectedFiles(filteredArray);
              } else {
                clickFile();
              }
            }
          }}
        >
          <motion.div
            initial={{
              height: '10rem',
            }}
            animate={{
              height: 'auto',
            }}
            transition={{
              height: { delay: 0, duration: 0.4 },
            }}
            className="bg-slate-900/10 dark:bg-slate-50/10"
          >
            {fileState()}
          </motion.div>

          <div
            className={cn(
              'relative z-10 border-t-2 border-stroke-card bg-card-main p-3 pt-1 text-text-paragraph hover:bg-hover-collection-card',
              isSelectedToAddFiles &&
                addMyFilesModalOpen &&
                `${theme === 'light' ? 'bg-hover-collection-card' : 'bg-hover-collection-card'}`,
            )}
          >
            <div className="my-1 flex w-full items-center gap-[.5rem] bg-red-500/0">
              <div
                className={cn(
                  'aspect-square w-[1.5rem] flex-shrink-0 bg-red-500/0',
                  file_type === 'audio' && 'w-[1.5rem]',
                  file_type === 'facebook' && 'w-[2rem]',
                  file_type === 'mixcloud' && 'w-[2.5rem]',
                  file_type === 'soundcloud' && 'w-[2.5rem]',
                  file_type === 'bbc' && 'w-[3rem]',
                  file_type === 'twitch' && 'w-[2rem]',
                )}
              >
                {getFileTypeIcon(file_type!)}
              </div>

              <div className="w-[80%] bg-red-500/0">
                <p
                  className={cn(
                    'flex-1 truncate bg-red-500/0 text-[.9rem] font-medium capitalize',
                  )}
                >
                  {getDisplayFileType()}
                </p>
              </div>

              <p
                className={cn(
                  'text-nowrap text-[.7rem] font-medium text-[#606060]',
                  addMyFilesModalOpen && 'hidden',
                )}
              >
                Last Opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
              </p>
            </div>
            <div className="mx-auto w-[100%] bg-blue-500/0">
              <div className="">
                <p title={file_name} className="truncate font-semibold">
                  {file_name}
                </p>
                {description?.length !== 0 && (
                  <div
                    style={{
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: getCardScore({
                        chats: user_total_chat_count,
                        height_step: 1,
                        max_chats: filesLenght || 0,
                        max_desc_line: 4,
                        min_desc_line: 1,
                      }),
                    }}
                    title={extractDescription()}
                  >
                    <ReactMarkdown
                      className="mt-1 text-[.7rem]"
                      children={extractDescription()}
                      remarkPlugins={[remarkGfm]}
                      components={markDownElements({
                        customP:
                          'line whitespace-wrap mb-0 break-words text-[12px] leading-[18px]',
                        customA: 'mb-6 text-[.5rem] leading-[1.5rem] underline',
                        customH1:
                          'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                        customH2:
                          'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                        customH3:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        customH4:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        // customPre: 'auto w-max-[5rem]',
                      })}
                    />
                  </div>
                )}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 bg-red-500/0 text-[.7rem] text-placeholder-main">
                <p className="flex items-center gap-1 bg-red-500/0">
                  <Clock className="aspect-square w-[.7rem] translate-y-[.05rem]" />
                  {getDateDistanceV1(date_created!, { h: 8 }, true, true)}
                </p>
                {addMyFilesModalOpen ? (
                  <p className="text-nowrap text-[.7rem] font-medium text-[#606060]">
                    Last Opened{' '}
                    {getDateDistanceV1(date_updated!, { h: 8 }, true)}
                  </p>
                ) : (
                  <div className={cn('flex items-center')}>
                    <Button
                      id="view-chats-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={
                        <Icon.ChatBubbleIcon className="size-4 stroke-icon-main" />
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <ViewChatsModal
                              processId={transcription_id!}
                              fileId={_id!}
                              fileType={file_type!}
                            />
                          ),
                          modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                        });
                      }}
                    />
                    <Button
                      id="move-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={<Icon.Move className="h-4 w-4 text-icon-main" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <MoveToFolderModal
                              fromFolder={foldered_by_user?.[0]?.folder_id!}
                              folderIdPath={folderIdPath}
                            />
                          ),
                          modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8',
                        });
                      }}
                    />

                    {!is_default && (
                      <DropdownSort
                        disabled={refetch}
                        icon={
                          <Icon.ThreeVerticalDots
                            className={cn(
                              'w-[1rem] rotate-90 text-icon-main text-inherit',
                            )}
                          />
                        }
                        sortChildren={<FileMenus {...props} />}
                        variant="ghost"
                        buttonClassName="border-none shadow-none focus-visible:ring-[#71717A]/0 bg-transparent p-1 rounded-full h-fit hover:bg-hover-main hover:text-text-paragraph"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default SingleFile;
