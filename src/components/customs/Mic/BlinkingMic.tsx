/* eslint-disable jsx-a11y/control-has-associated-label */
import { IconProps } from '@/lib/typings/IconProps';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

type BlinkingMicProps = IconProps & {
  onClick?: () => void;
  id: string;
};

const BlinkingMic = ({
  className,
  height,
  width,
  onClick,
  id,
}: BlinkingMicProps) => {
  return (
    <motion.button
      id={id}
      className={className}
      type="button"
      onClick={onClick}
      animate={{
        scale: [0.8, 1, 0.5],
        opacity: [1, 0.9, 1],
      }}
      transition={{
        duration: 1,
        ease: 'easeInOut',
        repeat: Infinity,
        times: [0, 0.5, 1],
      }}
    >
      <Icon
        icon="material-symbols:stop"
        height={height}
        width={width}
        className="z-10 text-card-main"
      />
    </motion.button>
  );
};

export default BlinkingMic;
