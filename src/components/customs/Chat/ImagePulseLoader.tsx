import { motion } from 'framer-motion';

const ImagePulseLoader = () => {
  return (
    <motion.div
      data-testid="image-pulse-loader"
      id="lazy-loader-image-chatroom"
      className="bg-hover-dropdown w-[450px] h-[200px] p-4 flex items-center rounded-lg mb-4"
      animate={{ opacity: [1, 0.4, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
  );
};

export default ImagePulseLoader;
