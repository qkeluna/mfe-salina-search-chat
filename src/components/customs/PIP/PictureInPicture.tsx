import Drag from '@/assets/icons/Drag';
import Button from '@/components/ui/button';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion, useDragControls } from 'framer-motion';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import Flex from '../Wrappers/Flex';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { transcodedData } = useVideoStore(['transcodedData']);
  const { modalConfig, isInactiveModalOpen, share } = useMainStore([
    'modalConfig',
    'isInactiveModalOpen',
    'share',
  ]);
  const dragControls = useDragControls();
  const { addMyFilesModalOpen } = useMyFilesStore();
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
      dragMomentum={false}
      className={cn(
        'absolute z-[999] bg-background-main rounded-md aspect-video group bottom-5 right-5 border border-stroke-card',
        uploadFileTypeChecker(transcodedData.file_name) === 'audio' &&
          'bg-white shadow-2xl',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen ||
          addMyFilesModalOpen) &&
          'z-[1]',
      )}
    >
      <Flex
        onPointerDown={(e) => dragControls.start(e)}
        variant="betweenCentered"
        className="w-full absolute px-2 z-10 group-hover:visible invisible duration-150 transition-all top-0 bg-black/50"
      >
        <Button
          className="h-fit p-0 hover:bg-tranparent"
          variant="ghost"
          icon={
            <Drag className="w-8 h-8 cursor-grab fill-white active:cursor-grabbing" />
          }
        />
      </Flex>
      <VideoUploadPlayer isPip />
    </motion.div>
  );
};

export default PictureInPicture;
