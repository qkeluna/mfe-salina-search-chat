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
            className={`${isDragging && 'opacity-50 border border-primary-500 '} p-3 w-auto duration-300 transition-all flex flex-col gap-2 border h-fit hover:border-primary-500 border-dashed border-stroke-card rounded-md justify-center items-center`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center w-full gap-3">
              <div>
                <UploadCircle />
              </div>
              <p className="text-sm font-medium text-center">
                <span
                  className={cn(
                    'underline cursor-pointer',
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
              <p className="text-xs text-center text-textPrimary-400/60 max-w-96">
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
