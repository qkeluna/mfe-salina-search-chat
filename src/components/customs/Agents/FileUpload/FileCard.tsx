import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { getFileTypeIconForAttachment } from '@/lib/helpers/getFileTypeIcon';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IFileDetails } from '@/lib/typings/IAgentChatThread';
import { Dot } from 'lucide-react';

interface IFileCardProps {
  file: IFileDetails;
}

const FileCard = ({ file }: IFileCardProps) => {
  return (
    <div className="flex items-center w-full gap-2 p-2 bg-input-and-foreground-main border rounded-md border-stroke-card">
      <div className="size-6">
        {getFileTypeIconForAttachment(file.file_type)}
      </div>
      <div className="w-full">
        <p className="text-sm font-semibold line-clamp-1 break-all">
          {file.file_name}
        </p>
        <p className="flex items-center text-xs lowercase">
          <span>{convertMimeToExtension(file.file_type)}</span>
          <Dot />
          <span>{bytesToMB(file.file_size)} mb</span>
        </p>
      </div>
    </div>
  );
};

export default FileCard;
