/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import useUpload from '@/hooks/useUpload';
import { useRef, useState } from 'react';
import { Input } from '@/components/ui';
import UploadCircle from '@/assets/icons/UploadCircle';
import { cn } from '@/lib/utils';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import FileUploadInputCards from './FileUploadInputCards';

interface FileUploadInputProps {
  index: number;
}

/**
 * Handles file upload interactions, including click, drag, and drop events.
 *
 * @param {number} index - The index of the file attachment in the array.
 */
const FileUploadInput = ({ index }: FileUploadInputProps) => {
  const { handleSelectSingleFile } = useUpload();
  const { fileAttachment, setFileAttachment } = useInstructBotFileStore();
  const { inputValues, setInputValues } = useInstructBotStore();

  const [isDragging, setIsDragging] = useState(false);

  const hiddenFileInput = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  const handleDragOver = (e: any) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: any) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: any) => {
    const file = e.dataTransfer.files[0];
    const newFileAttachment = [...fileAttachment];
    newFileAttachment[index] = file;
    setFileAttachment(newFileAttachment);
    setIsDragging(false);
  };

  return (
    <>
      {!fileAttachment[index] || fileAttachment[index]?.deleted ? (
        <>
          <div
            className={`${isDragging && 'border border-primary-500 opacity-50'} flex h-fit w-auto flex-col items-center justify-center gap-2 rounded-md border border-dashed border-stroke-card p-3 transition-all duration-300 hover:border-primary-500`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex w-full flex-col items-center gap-3">
              <div>
                <UploadCircle />
              </div>
              <p className="text-center text-sm font-medium">
                <span
                  className={cn(
                    'cursor-pointer underline',
                    fileAttachment[index] &&
                      fileAttachment[index].deleted === false &&
                      'pointer-events-none opacity-50',
                  )}
                  onClick={() => handleClick()}
                >
                  Click to upload
                </span>{' '}
                or Drop files here
              </p>
              <p className="max-w-96 text-center text-xs text-textPrimary-400/60">
                AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV, WAV,
                WEBM, WMV, PDF, DOCX, XLSX, PPTX, TXT
              </p>
            </div>
          </div>

          <Input
            id="file-input-fileupload"
            type="file"
            onChange={(e) => {
              handleSelectSingleFile(
                e,
                index,
                setFileAttachment,
                fileAttachment,
              );
              const updatedValues = [...inputValues];
              updatedValues[index] = e.target.value;
              setInputValues(updatedValues);
            }}
            ref={hiddenFileInput}
            className="hidden"
          />
        </>
      ) : (
        <>
          {fileAttachment[index] && (
            <FileUploadInputCards
              key={fileAttachment[index].id}
              item={fileAttachment[index]}
              index={index}
            />
          )}
        </>
      )}
    </>
  );
};

export default FileUploadInput;
