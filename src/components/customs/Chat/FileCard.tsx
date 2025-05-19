/* eslint-disable no-nested-ternary */
import { Progress } from '@/components/ui/progress';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { DateTime } from 'luxon';
import Icon from '@/assets/icons/Icon';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useQueryClient } from 'react-query';
import { IUploadProgressResponsePayload } from '@/lib/typings/IBebotUpload';

interface Props {
  file: FileItem;
}

const FileCard = ({ file }: Props) => {
  const { socket } = useWebSocket();
  const queryClient = useQueryClient();

  // Access cached data using the same query key
  const fileProgressData =
    queryClient.getQueryData<IUploadProgressResponsePayload>([
      'file_progress',
      file.file_id!,
    ]);

  const { setIsUploadingFile } = useChatStore(['setIsUploadingFile']);

  const [fileProgressBar, setFileProgressBar] = useState<null | number>(null);
  const [fileCurrentStatus, setFileCurrentStatus] = useState('');
  const [isProgressVisible, setIsProgressVisible] = useState(false);

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return 'bg-[#32D291]';
    if (progress <= 40) return 'bg-[#FBCC42]';
    if (progress > 40 && progress <= 99) return 'bg-[#3090FB]';
    return 'bg-[#27286D]'; // Default color
  };

  const disregardWebsocket = useRef<boolean>(false);

  useEffect(() => {
    if (fileProgressData) {
      disregardWebsocket.current = true;

      setFileProgressBar((prev) => {
        if (prev && prev >= fileProgressData.data.progress) return prev;
        return fileProgressData.data.progress;
      });
      setFileCurrentStatus(fileProgressData.data.status);

      if (
        fileProgressData.data.progress === 100 &&
        fileProgressData.data.status === 'Done'
      ) {
        setIsUploadingFile(false);
        setTimeout(() => {
          disregardWebsocket.current = false;
          setIsProgressVisible(false);
        }, 1000);
      } else {
        setIsProgressVisible(true);
        setIsUploadingFile(true);
      }
    }
  }, [fileProgressData]);

  useEffect(() => {
    socket.emit('join_room', file.file_id);

    const statusEvent = `extraction_status_${file.file_id}`;
    socket.on(statusEvent, (data: any) => {
      if (disregardWebsocket.current) return;

      const parsedData = JSON.parse(data) as {
        status: string;
        progress_bar: number;
      };

      setFileProgressBar((prev) => {
        if (prev && prev >= parsedData.progress_bar) return prev;
        return parsedData.progress_bar;
      });

      setFileCurrentStatus(parsedData.status);

      if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
        setIsUploadingFile(false);
        setTimeout(() => {
          setIsProgressVisible(false);
          setFileProgressBar(0);
        }, 1000);
        socket.off(statusEvent);
      } else {
        setIsProgressVisible(true);
        setIsUploadingFile(true);
      }
    });

    return () => {
      socket.off(statusEvent);
    };
  }, [file.file_id, socket]);

  return (
    <div
      className={cn(
        'flex flex-col w-full px-4 py-2 my-2 border border-solid rounded-md bg-background-main border-stroke-main transition-all duration-200',
        isProgressVisible ? 'min-w-[300px]' : 'min-w-0',
      )}
    >
      <div className="flex items-center justify-start">
        <div
          className={cn('w-[2.5rem]', file.file_type === 'audio' && 'w-[2rem]')}
        >
          {videoType[file.file_type || 'video'] || (
            <Icon.File width={40} height={40} className="text-[#3090FB]" />
          )}
        </div>
        {/* <File width={40} height={40} color="#3090FB" /> */}
        <div className="flex flex-col items-start justify-start ml-2 text-xs text-text-paragraph">
          <span className="w-full font-bold">
            {ellipseText(file.file_name || file.title || '', 40)}
          </span>

          <span className="text-[.65rem]">
            {file.file_type && convertMimeToExtension(file.file_type) && (
              <span className="font-medium uppercase">{file.file_type}</span>
            )}
            {/* {(file.file_type && convertMimeToExtension(file.file_type)) || (
              <span
                className={cn(
                  'uppercar',
                  !videoFiles.includes(file.file_type) && 'upppercase',
                )}
              >
                {file.file_type}
              </span>
            )} */}
            {file.publisher && `• ${file.publisher}`}{' '}
            {file.file_size && `• ${bytesToMB(file.file_size)}MB`}
            {file.date_published &&
              DateTime.fromFormat(
                file.date_published,
                'yyyy-MM-dd HH:mm:ss',
              ).toFormat('MMMM dd, yyyy')}
          </span>
        </div>
      </div>
      <div
        className={cn(
          'items-center justify-between text-xs mt-2 hidden',
          fileProgressBar !== null && isProgressVisible && 'flex',
        )}
      >
        {/* {file && fileProgress !== 100 && ( */}
        <div className="flex items-end w-full gap-4">
          <div className="flex flex-col w-full gap-1">
            <span className="w-full font-bold break-words">
              {fileCurrentStatus}
            </span>

            <div className="flex items-center gap-2">
              <Progress
                value={fileProgressBar || 0}
                className="relative w-full h-2"
                indicatorColor={getProgressBarColor(fileProgressBar || 0)}
              />
              <span className="font-bold">{fileProgressBar}%</span>
            </div>
          </div>
        </div>
        {/* )} */}
      </div>

      {/* {fileProgressMessage !== '' && (
        <span className="mt-1 text-xs text-red-500">{fileProgressMessage}</span>
      )} */}
    </div>
  );
};

export default FileCard;
