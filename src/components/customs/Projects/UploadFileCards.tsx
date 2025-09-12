/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getFileExtension } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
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
      return <Icon.File className="text-[#3090FB]" width={16} height={16} />;
    if (fileName.endsWith('.mp3') || fileName.endsWith('.wav'))
      return <PiFileAudioBold className="h-4 w-4" />;
    if (fileName.match(/\.(mp4|mov)$/))
      return <LuFileVideo width={24} height={24} />;
    if (fileName.match(/\.(doc|docx|txt)$/))
      return <Icon.File className="text-[#3090FB]" width={16} height={16} />;
    return <Icon.File className="text-[#3090FB]" width={16} height={16} />; // Default icon for unknown file types
  };

  return (
    <motion.div
      id={`upload-file-card-${data.name}`}
      key={`upload-file-card-${data.name}`}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 0.2,
        ease: 'easeOut',
      }}
      whileHover={{ scale: 1.02 }}
      className="relative mt-2 flex min-w-[150px] items-center gap-2 rounded-md bg-card-main p-2 text-text-paragraph"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.05, duration: 0.2, ease: 'easeInOut' }}
      >
        {getFileTypeIcon(data)}
      </motion.div>

      <motion.div
        className="flex flex-col items-start text-xs font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.2, ease: 'easeInOut' }}
      >
        <p>{ellipseText(data.name, 25)}</p>
        <span className="text-xxs font-normal uppercase text-text-paragraph">
          {getFileExtension(data.name)}
        </span>
      </motion.div>

      {!isFileUploadLoading && (
        <motion.div
          id={`upload-file-card-${data.name}-close-button`}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.1, ease: 'easeOut' }}
          whileHover={{ scale: 1.4 }}
          whileTap={{ scale: 0.9 }}
          className="absolute -right-[6px] -top-[6px] rounded-full bg-black p-[3px] transition-colors duration-200 hover:cursor-pointer hover:bg-black/70"
          onClick={() => handleResetInput(data.name)}
        >
          <X size={10} className="text-white" />
        </motion.div>
      )}
    </motion.div>
  );
};

export default UploadFileCards;
