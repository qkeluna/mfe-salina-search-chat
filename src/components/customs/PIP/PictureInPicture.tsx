import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { motion } from 'framer-motion';

import { useChatStore } from '@/zustand/stores/chatStore';
import VideoPlayer from '../Transcript/VideoPlayer';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { uploadVideoModalOpen, uploadFileModalOpen } = useChatStore([
    'uploadVideoModalOpen',
    'uploadFileModalOpen',
  ]);
  const { modalConfig, isInactiveModalOpen, share } = useMainStore([
    'modalConfig',
    'isInactiveModalOpen',
    'share',
  ]);

  return (
    <motion.div
      drag
      dragConstraints={parentRef}
      // dragElastic={0.5}
      dragMomentum={false}
      className={cn(
        'absolute h-[190px] z-[999] bg-black rounded-md w-80 max-w-80 group bottom-5 right-5 border border-stroke-card',
        videoDetails?.upload_file_type === 'audio' && 'bg-white shadow-2xl',
        // (isLearn || isInVideoChat || isInChatPage) && videoLink && 'block',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen) &&
          'z-[1]'
        // showPip && videoLink && 'block',
      )}
    >
      <VideoPlayer isPip />
    </motion.div>
  );
};

export default PictureInPicture;
