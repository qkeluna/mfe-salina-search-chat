import { cn } from '@/lib/utils';
import { motion, useDragControls } from 'framer-motion';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useTheme } from '@/providers/ThemeProvider';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { theme } = useTheme();
  const { transcodedData } = useVideoStore(['transcodedData']);
  const { modalConfig, isInactiveModalOpen, share } = useMainStore([
    'modalConfig',
    'isInactiveModalOpen',
    'share',
  ]);
  const dragControls = useDragControls();

  const { uploadVideoModalOpen, uploadFileModalOpen } = useChatStore([
    'uploadVideoModalOpen',
    'uploadFileModalOpen',
  ]);

  return (
    <motion.div
      style={{
        overflow: 'hidden',
        minWidth: '24rem',
        minHeight: '13.5rem',
      }}
      dragListener={false}
      dragControls={dragControls}
      drag
      dragConstraints={parentRef}
      // dragElastic={0.5}
      dragMomentum={false}
      className={cn(
        'absolute z-[999] bg-black rounded-md aspect-video group bottom-5 right-5 border border-stroke-card',
        uploadFileTypeChecker(transcodedData.file_name) === 'audio' &&
          'bg-white shadow-2xl',
        theme !== 'light' && 'bg-black',
        // (isLearn || isInVideoChat || isInChatPage) && videoLink && 'block',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen) &&
          'z-[1]',
        // showPip && videoLink && 'block',
      )}
    >
      <VideoUploadPlayer isPip />
    </motion.div>
  );
};

export default PictureInPicture;
