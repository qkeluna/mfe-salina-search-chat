/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/no-loop-func */
import { Dispatch, SetStateAction } from 'react';
import { IPart } from '@/lib/typings/ISalina';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';

export const useVideoChunk = () => {
  const { promisedUploadRequest } = useUploadVideo();
  const fileToBase64 = (file: Blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.addEventListener('load', (e: ProgressEvent<FileReader>) => {
        const base64String =
          e.target && e.target.result && typeof e.target.result === 'string'
            ? e.target.result.split(',')[1]
            : ''; // Remove the data URL prefix
        resolve(base64String);
      });
      reader.onerror = reject;
    });
  };

  // Helper function to convert a Base64 string to a Blob
  const base64ToBlob = (base64: string, mimeType: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const handleChunkVideo = async (
    file: File,
    urls: string[],
    setchunckParts: Dispatch<SetStateAction<IPart[]>>,
  ) => {
    const parts: IPart[] = [];
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let currentChunk = 0;

    try {
      // const urls = await Promise.all(presigned_url);

      const chunkUploadPromises = [];

      for (let i = 0; i < totalChunks; i++) {
        const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        chunkUploadPromises.push(
          promisedUploadRequest(urls[i], chunk).then((etag_value: any) => {
            const new_i = i + 1;
            parts.push({ PartNumber: new_i, ETag: etag_value });

            if (parts.length === totalChunks) {
              setchunckParts(parts);
            }
            // console.log("PARTS: ", parts);
            // console.log({ PartNumber: new_i, ETag: etag_value });
            currentChunk++; // Increment counter for each successfully uploaded chunk
            //   progressElement.innerHTML = `${currentChunk} / ${totalChunks}`; // Update progress element
          }),
          // sendChunk(urls[i], chunk).then((etag_value) => {
          //   parts.push({ PartNumber: i + 1, ETag: etag_value });
          //   currentChunk++; // Increment counter for each successfully uploaded chunk
          //   //   progressElement.innerHTML = `${currentChunk} / ${totalChunks}`; // Update progress element
          // }),
        );
      }

      // setchunckParts(parts);
    } catch (ex: any) {
      throw new Error(ex);
    }

    return totalChunks;
  };

  return {
    base64ToBlob,
    fileToBase64,
    handleChunkVideo,
  };
};
