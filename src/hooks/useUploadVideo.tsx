/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable no-useless-catch */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
import { buboyFileUploadService } from '@/dataServices/buboy/fileUpload';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { IPart, IUploadUrl } from '@/lib/typings/IBuboyUpload';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';

const useUploadVideo = () => {
  const { promisedUploadRequest, completeUpload, getPresignedUrl } =
    buboyFileUploadService();
  const { setS3url } = useInstructBotFileStore();

  const handleChunkVideo = async (
    file: File,
    urls: string[],
    data: IUploadUrl,
    setProgressBar: any,
    setAbortUpload: any,
    setVideoStatusMessage: any
  ) => {
    const parts: IPart[] = [];
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let currentChunk = 0;
    try {
      const chunkUploadPromises = [];

      for (let i = 0; i < totalChunks; i++) {
        const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        chunkUploadPromises.push(
          promisedUploadRequest(urls[i], chunk).then((etag_value: any) => {
            const new_i = i + 1;
            parts.push({ PartNumber: new_i, ETag: etag_value });
            currentChunk++;
            setProgressBar((currentChunk / totalChunks) * 100 - 5);
          })
        );
      }

      await Promise.all(chunkUploadPromises);

      completeUpload({
        file_path: data.file_path,
        upload_id: data.upload_id,
        parts: parts.sort((a, b) => a.PartNumber - b.PartNumber),
      }).then(() => {
        getPresignedUrl({ file_path: data.file_path }).then((response) => {
          setS3url(response.data);
          setProgressBar(100);
        });
      });
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      setVideoStatusMessage(message);
      setAbortUpload(true);
    }

    return totalChunks;
  };

  return {
    handleChunkVideo,
  };
};

export default useUploadVideo;
