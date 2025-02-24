/* eslint-disable no-nested-ternary */
import { Progress } from '@/components/ui/progress';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
// import { FileIcon } from 'lucide-react';
import { DateTime } from 'luxon';

import Icon from '@/assets/icons/Icon';
// import { videoFiles } from '@/lib/static/myFiles/fileType';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useChatStore } from '@/zustand/stores/chatStore';
// import { useFileStore } from '@/zustand/stores/fileStore';

interface Props {
  file: FileItem;
}

const FileCard = ({ file }: Props) => {
  // const { fileList } = useFileStore();

  const { socket } = useWebSocket();
  const { setIsUploadingFile } = useChatStore(['setIsUploadingFile']);

  const [fileProgressBar, setFileProgressBar] = useState(0);
  const [fileCurrentStatus, setFileCurrentStatus] = useState('');
  const [isProgressVisible, setIsProgressVisible] = useState(false);

  useEffect(() => {
    socket.emit('join_room', file.file_id);

    const statusEvent = `extraction_status_${file.file_id}`;
    socket.on(statusEvent, (data: any) => {
      // setFileProgressBar(data);
      const parsedData = JSON.parse(data) as {
        status: string;
        progress_bar: number;
      };
      setFileProgressBar(parsedData.progress_bar);
      setFileCurrentStatus(parsedData.status);

      if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
        setIsUploadingFile(false);
        setTimeout(() => {
          setIsProgressVisible(false);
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
          fileProgressBar && isProgressVisible && 'flex',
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
                indicatorColor={
                  fileProgressBar === 100
                    ? 'bg-[#32D291]'
                    : fileProgressBar && fileProgressBar <= 40
                      ? 'bg-[#FBCC42]'
                      : fileProgressBar &&
                          fileProgressBar <= 99 &&
                          fileProgressBar > 40
                        ? 'bg-[#3090FB]'
                        : 'bg-[#27286D]'
                }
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
