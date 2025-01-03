/* eslint-disable jsx-a11y/control-has-associated-label */
import { IconProps } from '@/lib/typings/IconProps';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

type BlinkingMicProps = IconProps & {
  onClick?: () => void;
};

const BlinkingMic = ({
  className,
  height,
  width,
  onClick,
}: BlinkingMicProps) => {
  return (
    <motion.button
      className={className}
      type="button"
      onClick={onClick}
      animate={{
        scale: [1, 1.3, 0.7],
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
