import UploadFileCard from '@/assets/icons/UploadFileCard';
import useUpload from '@/hooks/useUpload';
import { MAXIMUM_FILES_UPLOADS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';

interface FileUploadInputCardProps {
  isDragging: boolean;
  disabled: boolean | undefined;
  changeEvent: (e: React.ChangeEvent<HTMLInputElement>) => void;
  dragOver: (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => void;
  dropHandler: (e: React.DragEvent<HTMLDivElement>) => void;
  type: 'document' | 'media';
  // isFfmpegLoaded?: boolean;
  multipleFiles?: boolean;
  uploadFrom?: 'chat' | 'project' | 'myFiles';
}

const FileUploadInputCard = ({
  isDragging,
  disabled,
  changeEvent,
  dragOver,
  dropHandler,
  type,
  // isFfmpegLoaded,
  multipleFiles,
  uploadFrom,
}: FileUploadInputCardProps) => {
  const { theme } = useTheme();
  const { handleSelectFile } = useUpload();

  return (
    <div
      id={`${type}-upload-card`}
      className={cn(
        'group mb-2 flex w-full cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-gray-500 p-10 transition-colors duration-200 hover:border-primary-500 hover:bg-home-card',
        isDragging && 'border-primary-500 bg-home-card',
        disabled && 'pointer-events-none opacity-50',
      )}
      style={
        {
          '--transision-value': '200',
          '--hover-translate-x': '1.8rem',
          '--hover-translate-y': '0.5rem',
        } as React.CSSProperties
      }
      onDragOver={(e) => dragOver(e, true)}
      onDragLeave={(e) => dragOver(e, false)}
      onDrop={dropHandler}
    >
      <UploadFileCard
        isDraggingFile={isDragging}
        cardBackgroundColor={theme === 'light' ? '#FFFFFF' : '#2B2A27'}
        cardBorderColor={theme === 'light' ? '#EDEDED' : '#6C6A60'}
        iconColor={theme === 'light' ? '#333333' : '#FAFAFA'}
      />

      <div className="flex flex-col items-center justify-center gap-1">
        <p className="text-base font-medium leading-[1.8]">Upload file</p>
        <p className="text-sm leading-[1.8]">
          Click to browse or drag and drop files here
        </p>
        <p
          className={cn(
            'mt-1 break-words text-center !text-xxs uppercase text-[#697586CC]',
            theme !== 'light' && 'text-placeholder-main',
          )}
        >
          {type === 'media'
            ? 'AAC, AVI, FLV, MOV, MP3, MP4, OGG, OGV, WAV'
            : 'DOCX, PDF, PPTX, TXT, XLSX'}
        </p>
      </div>

      <input
        disabled={disabled}
        type="file"
        name="file"
        accept={
          type === 'media'
            ? '.aac, .avi, .flv, .mov, .mp3, .mp4, .ogg, .ogv, .wav, audio/aac, audio/mpeg, audio/mp3, audio/wav, audio/webm, audio/ogg, video/x-flv, video/quicktime, video/mp4, video/webm, video/ogg'
            : '.pdf, .docx, .xlsx, .pptx, .txt, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain'
        }
        multiple={multipleFiles || false}
        onChange={
          uploadFrom === 'project'
            ? (e) => handleSelectFile(e, MAXIMUM_FILES_UPLOADS)
            : changeEvent
        }
        hidden
        value=""
      />
    </div>
  );
};

export default FileUploadInputCard;
