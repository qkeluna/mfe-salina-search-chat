import { Progress } from '@/components/ui/progress';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IUploadProgressResponsePayload } from '@/lib/typings/IBebotUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from 'react-query';

type StatusProps = {
  status?: string;
  progress?: number;
  isProgressVisible?: boolean;
  isInChatHistory?: boolean;
};

type Props = {
  fileId: string;
  status?: (props: StatusProps) => void;
  isInChatHistory?: boolean;
  hideProgressBar?: boolean;
};

const FileCardProgressbar = ({
  fileId,
  status,
  isInChatHistory,
  hideProgressBar,
}: Props) => {
  const { socket } = useWebSocket();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { setIsUploadingFile } = useChatStore(['setIsUploadingFile']);
  const { addOperation, removeOperation } = useCriticalOperationsStore();

  const [fileProgressBar, setFileProgressBar] = useState<null | number>(null);
  const [fileCurrentStatus, setFileCurrentStatus] = useState('');
  const [isProgressVisible, setIsProgressVisible] = useState(false);
  const [operationId, setOperationId] = useState<string>('');

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return 'bg-[#32D291]';
    if (progress <= 40) return 'bg-[#FBCC42]';
    if (progress > 40 && progress <= 99) return 'bg-[#3090FB]';
    return 'bg-[#27286D]'; // Default color
  };

  const disregardWebsocket = useRef<boolean>(false);

  const fileProgressData =
    queryClient.getQueryData<IUploadProgressResponsePayload>([
      'file_progress',
      fileId!,
    ]);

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
          removeOperation(operationId);
        }, 1000);
      } else {
        setIsProgressVisible(true);
        setIsUploadingFile(true);
      }
    }
  }, [fileProgressData]);

  useEffect(() => {
    socket.emit('join_room', fileId);
    setOperationId(`file_upload_${fileId}_${Date.now()}`);

    addOperation({
      id: operationId,
      type: 'file_upload',
      description: `Uploading document: ${fileId}`,
      startedAt: Date.now(),
    });

    const statusEvent = `extraction_status_${fileId}`;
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
          removeOperation(operationId);
          setIsProgressVisible(false);
          // setFileProgressBar(100);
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
  }, [fileId, socket]);

  useEffect(() => {
    if (status) {
      status({
        status: fileCurrentStatus || '',
        progress: fileProgressBar || 0,
        isProgressVisible,
      });
    }
  }, [fileCurrentStatus, fileProgressBar, isProgressVisible]);

  return (
    <div
      className={cn(
        'mt-2 hidden w-full items-center justify-between',
        fileProgressBar !== null && isProgressVisible && 'flex',
        (hideProgressBar || (fileProgressBar === 100 && isInChatHistory)) &&
          'hidden',
      )}
    >
      {/* {file && fileProgress !== 100 && ( */}
      <div className="flex w-full items-end gap-2">
        <div className={cn('flex w-full flex-col', isInChatHistory && '')}>
          <p
            className={cn(
              'text-sm font-normal text-[#484848]',
              theme !== 'light' && 'text-[#71717A]',
              isInChatHistory && 'text-[.9rem]',
            )}
          >
            {ellipseText(`${fileCurrentStatus}`, 50)}
          </p>

          <div
            className={cn(
              'm-0 flex w-full items-center gap-1 p-0',
              isInChatHistory && 'flex-col',
            )}
          >
            <Progress
              value={fileProgressBar || 0}
              className="relative h-2 w-full"
              indicatorColor={getProgressBarColor(fileProgressBar || 0)}
            />
            <span
              className={cn(
                'text-sm font-normal text-[#484848]',
                theme !== 'light' && 'text-[#71717A]',
                isInChatHistory && 'self-end',
              )}
            >
              {fileProgressBar}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileCardProgressbar;
