import Drag from '@/assets/icons/Drag';
import Button from '@/components/ui/button';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion, useDragControls } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import VideoUploadPlayer from '../Transcript/VideoUploadPlayer';
import Flex from '../Wrappers/Flex';

type Props = {
  parentRef?: any;
};

const PictureInPicture = ({ parentRef }: Props) => {
  const { transcodedData } = useVideoStore(['transcodedData']);
  const { videoLink } = transcribeStore(['videoLink']);
  const { modalConfig, isInactiveModalOpen, share, toggleActiveIcon } =
    useMainStore([
      'modalConfig',
      'isInactiveModalOpen',
      'share',
      'toggleActiveIcon',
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
        'group absolute bottom-5 right-5 z-[999] aspect-video rounded-md border border-stroke-card bg-background-main',
        uploadFileTypeChecker(transcodedData.file_name) === 'audio' &&
          'bg-white shadow-2xl',
        (modalConfig.modalOpen ||
          isInactiveModalOpen ||
          uploadVideoModalOpen ||
          uploadFileModalOpen ||
          share.shareModalOpen ||
          addMyFilesModalOpen) &&
          'z-[1]',
        videoLink === '' && 'hidden',
      )}
    >
      <Flex
        variant="betweenCentered"
        className="invisible absolute top-0 z-10 w-full bg-black/50 px-2 py-1 transition-all duration-150 group-hover:visible"
      >
        <Button
          onPointerDown={(e) => dragControls.start(e)}
          className="m-0 h-fit p-0 hover:bg-transparent"
          variant="ghost"
          icon={
            <Drag className="size-6 cursor-grab fill-white active:cursor-grabbing" />
          }
        />

        <Button
          className="m-0 h-fit p-0 hover:bg-transparent"
          variant="ghost"
          icon={<FiX className="cursor-pointer text-white" size={16} />}
          onClick={(e) => {
            e.preventDefault();
            toggleActiveIcon({ value: 'pip', pathname: '/chat' });
          }}
        />
      </Flex>
      <VideoUploadPlayer />
    </motion.div>
  );
};

export default PictureInPicture;
