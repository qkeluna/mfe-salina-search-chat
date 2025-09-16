import { motion } from 'framer-motion';

const ImagePulseLoader = () => {
  return (
    <motion.div
      data-testid="image-pulse-loader"
      id="lazy-loader-image-chatroom"
      className="mb-4 flex h-[200px] w-[450px] items-center rounded-lg bg-hover-dropdown p-4"
      animate={{ opacity: [1, 0.4, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
  );
};

export default ImagePulseLoader;
