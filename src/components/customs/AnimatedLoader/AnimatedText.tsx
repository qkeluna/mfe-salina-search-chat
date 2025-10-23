import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useEffect, useState } from 'react';

const loadingMessages = [
  'Analyzing your file...',
  'Preparing workspace...',
  'Checking compatibility...',
  'Converting format...',
  'Optimizing quality...',
  'Finalizing process...',
  'Almost done...',
  'Just a moment...',
];

const AnimatedText = () => {
  const [currentText, setCurrentText] = useState(loadingMessages[0]);
  const [backgroundImage, setBackgroundImage] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * loadingMessages.length);
      setCurrentText(loadingMessages[randomIndex]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Shimmer animation using background position
  const x = useMotionValue(0);
  const backgroundX = useTransform(x, [0, 1], ['-100%', '100%']);

  useAnimationFrame((t) => {
    x.set((Math.sin(t / 1000) + 1) / 2);
    setBackgroundImage(`linear-gradient(90deg, #666 25%, #fff 50%, #666 75%)`);
  });

  return (
    <div className="flex h-fit items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={currentText}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.4 }}
          style={{
            fontSize: '0.7rem',
            fontWeight: 500,
            backgroundImage,
            backgroundSize: '200% 100%',
            backgroundPosition: backgroundX,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {currentText}
        </motion.p>
      </AnimatePresence>
    </div>
  );
};

export default AnimatedText;
