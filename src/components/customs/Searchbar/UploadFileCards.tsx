/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */

import { File } from '@/assets/icons';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Dot, X } from 'lucide-react';
import { LuFileVideo } from 'react-icons/lu';
import { PiFileAudioBold } from 'react-icons/pi';

interface Props {
  data: File;
  handleResetInput: (name?: string) => void;
}

const UploadFileCards = ({ data, handleResetInput }: Props) => {
  const { isFileUploadLoading } = useMainStore(['isFileUploadLoading']);
  const getFileTypeIcon = (file: File) => {
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.pdf'))
      return <File className="text-[#3090FB]" width={16} height={16} />;
    if (fileName.endsWith('.mp3') || fileName.endsWith('.wav'))
      return <PiFileAudioBold className="w-4 h-4" />;
    if (fileName.match(/\.(mp4|mov)$/))
      return <LuFileVideo width={24} height={24} />;
    if (fileName.match(/\.(doc|docx|txt)$/))
      return <File className="text-[#3090FB]" width={16} height={16} />;
    return <File className="text-[#3090FB]" width={16} height={16} />; // Default icon for unknown file types
  };

  return (
    <div
      key={`upload-file-card-${data.name}`}
      className="relative bg-input-and-foreground-main text-text-paragraph flex gap-2 items-center border px-2 pr-4 border-stroke-card w-fit p-1 rounded-md mt-2"
    >
      {getFileTypeIcon(data)}
      <p className="text-xs flex items-center font-medium">
        {ellipseText(data.name, 25)} <Dot /> {bytesToMB(data?.size)}mb
      </p>
      {/* <Button variant="ghost" size="sm" className="px-1 py-0"> */}
      {!isFileUploadLoading && (
        <div
          className="bg-black hover:cursor-pointer absolute -right-[6px] -top-[6px] rounded-full p-[2px]"
          onClick={() => handleResetInput(data.name)}
        >
          <X size={8} className="text-white" />
        </div>
      )}
    </div>
  );
};

export default UploadFileCards;
