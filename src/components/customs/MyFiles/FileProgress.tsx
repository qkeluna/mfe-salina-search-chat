/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { toast } from '@/components/ui/use-toast';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from 'react-query';
import ProgressBar from '../ProgressBar/ProgressBar';

type FileProgressProps = {
  progress: number;
  fileId: string;
  processId: string | null | undefined;
  setDisplayCurrentStatus: React.Dispatch<
    React.SetStateAction<string | undefined>
  >;
  displayCurrentStatus: string | undefined;
  fileType?: string;
};

const FileProgress = ({
  progress,
  fileId,
  processId,
  setDisplayCurrentStatus,
  displayCurrentStatus,
  fileType,
}: FileProgressProps) => {
  const queryClient = useQueryClient();

  const { socket, websocketIsConnected } = useWebSocket();

  const { pushAudioToSieve, getVideoLinks } = useUploadVideo();
  const { getFileProgress } = uploadProgressService();

  const { data: audioVideoLinks } = getVideoLinks({
    payload: { process_id: processId || '', file_type: 'mp4' },
    retry: 0,
  });

  const { data: fileProgress } = getFileProgress(fileId);

  const [extractionProgress, setExtractionProgress] = useState(0);

  const pushToSieve = async () => {
    try {
      if (
        audioVideoLinks?.data?.presigned_urls?.converted &&
        fileId &&
        processId
      ) {
        pushAudioToSieve({
          url: audioVideoLinks.data.presigned_urls.converted,
          file_id: fileId,
          process_id: processId,
          type: fileType?.toLowerCase(),
        });
      }
    } catch (error) {
      const { message: errorMessage } = extractServerErrorMessage(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage || 'Error pushing to sieve',
      });
    }
  };

  useEffect(() => {
    if (processId) {
      if (websocketIsConnected) {
        socket.emit('join_room', processId || '');

        if (audioVideoLinks?.data?.presigned_urls?.converted && fileId) {
          pushToSieve();
        }
      }
    }
  }, [processId, audioVideoLinks, websocketIsConnected, fileId]);

  useEffect(() => {
    if (fileId && displayCurrentStatus !== 'Done') {
      socket.emit('join_room', fileId);

      socket.on(`extraction_status_${fileId}`, (data: any) => {
        const parsedData = JSON.parse(data) as {
          status: string;
          progress_bar: number;
          error?: string;
        };

        if (parsedData.error) {
          setDisplayCurrentStatus(parsedData.error);

          toast({
            variant: 'destructive',
            title: 'Error',
            description: parsedData.error,
          });

          queryClient.invalidateQueries(['all_files_myfiles']);
          return;
        }

        setExtractionProgress(parsedData.progress_bar);
        setDisplayCurrentStatus(parsedData.status);

        if (parsedData.progress_bar === 100 && parsedData.status === 'Done') {
          socket.off(`extraction_status_${fileId}`);
        }
      });
    }

    return () => {
      socket.off(`extraction_status_${fileId}`);
    };
  }, [fileId]);

  const progressPercentage = useMemo(() => {
    if (videoFiles.includes(fileType?.toLowerCase()!)) {
      return `${(extractionProgress + progress) / 2}`;
    }

    return `${extractionProgress}`;
  }, [extractionProgress, progress, fileType]);

  useEffect(() => {
    if (fileProgress?.data?.progress) {
      setExtractionProgress(fileProgress.data.progress);
      setDisplayCurrentStatus(fileProgress.data.status);
    }
  }, [fileProgress]);

  return (
    <ProgressBar
      uploadStatus={displayCurrentStatus}
      className=""
      progress={progressPercentage}
      innerClassName="bg-icon-main"
      hasStatus
      timer
    />
  );
};

export default FileProgress;
