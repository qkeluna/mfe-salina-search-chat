import { AnimatePresence, motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import WorknoteSkeleton from './WorknoteSkeleton';

interface SmartSuggestionLoaderProps {
  isLoading: boolean;
  isShowingSuggestions: boolean;
  padding?: number;
}

// ✅ Loading messages that cycle through
const LOADING_MESSAGES = [
  {
    title: 'Working on it',
    subtitle: 'Updating content in real-time',
  },
  {
    title: 'Making Changes',
    subtitle: 'Processing smart suggestions',
  },
  {
    title: 'Processing Updates',
    subtitle: 'Carefully reviewing and implementing modifications',
  },
  {
    title: 'Refining Content',
    subtitle: 'Smart edits are being processed and integrated',
  },
  {
    title: 'Optimizing',
    subtitle: 'Processing improvements and enhancing your document quality',
  },
  {
    title: 'Enhancing Document',
    subtitle: 'Changes are underway to improve clarity',
  },
  {
    title: 'Tweaking Details',
    subtitle: 'Updates are being processed to ensure everything looks good',
  },
  {
    title: 'Polishing up',
    subtitle: 'Making it perfect by applying the latest changes',
  },
  {
    title: 'Fine-Tuning',
    subtitle:
      'Applying modifications carefully to preserve your original intent',
  },
  {
    title: 'Almost there',
    subtitle: 'Finalizing updates and preparing your document for review',
  },
];

const SmartSuggestionLoader = ({
  isLoading,
  isShowingSuggestions,
  padding = 200,
}: SmartSuggestionLoaderProps) => {
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [wasLoading, setWasLoading] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      setTime(0);
      setMessageIndex(0);
      return undefined;
    }

    setWasLoading(true);

    // Progress animation (0 to 90% over 10 seconds, then slow down)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev + 0.5; // Slow down near completion
        return prev + 9; // 9% per second for first 10 seconds
      });
    }, 1000);

    // Time counter
    const timeInterval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);

    // ✅ Cycle through messages every 3 seconds
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 3000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(timeInterval);
      clearInterval(messageInterval);
    };
  }, [isLoading]);

  // Complete progress when loading finishes and show skeleton
  useEffect(() => {
    if (!isLoading && wasLoading && progress > 0) {
      setProgress(100);
      // Show skeleton after loader completes
      setTimeout(() => {
        setShowSkeleton(true);
        setProgress(0);
        setTime(0);
        setMessageIndex(0);
        setWasLoading(false);
      }, 500);
    }
  }, [isLoading, progress, wasLoading]);

  // Hide skeleton when suggestions appear
  useEffect(() => {
    if (isShowingSuggestions && showSkeleton) {
      // Keep skeleton for a brief moment then hide
      setTimeout(() => {
        setShowSkeleton(false);
      }, 800);
    }
  }, [isShowingSuggestions, showSkeleton]);

  // Show skeleton after loading completes
  if (showSkeleton) {
    return (
      <div
        className="relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
        style={{ backgroundColor: 'rgb(var(--color-background-translated))' }}
      >
        <div
          className="relative w-full"
          style={{ paddingLeft: padding, paddingRight: padding }}
        >
          <WorknoteSkeleton />
        </div>
      </div>
    );
  }

  if (!isLoading && progress === 0) return null;

  return (
    <div
      className="flex h-full w-full items-center justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
      style={{ backgroundColor: 'rgb(var(--color-background-translated))' }}
    >
      <div
        className="relative flex w-full items-center justify-center"
        style={{ paddingLeft: padding, paddingRight: padding }}
      >
        <div className="w-full gap-0 rounded-lg bg-transparent p-8">
          {/* ✅ Animated text that cycles through messages - separate animations for title and subtitle */}
          <div className="relative mb-4 h-20 overflow-hidden text-center">
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {/* Title animation */}
              <div className="relative h-8 w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`title-${messageIndex}`}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className="items-bottom absolute inset-0 flex justify-center font-['Inter'] text-lg font-semibold text-zinc-900 dark:text-white"
                  >
                    {LOADING_MESSAGES[messageIndex].title}
                  </motion.p>
                </AnimatePresence>
              </div>
              {/* Subtitle animation with slight delay */}
              <div className="relative h-8 w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`subtitle-${messageIndex}`}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{
                      duration: 0.5,
                      ease: 'easeInOut',
                      delay: 0.1,
                    }}
                    className="items-top absolute inset-0 flex justify-center font-['Inter'] text-sm text-slate-600 dark:text-slate-400"
                  >
                    {LOADING_MESSAGES[messageIndex].subtitle}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-2 rounded-full bg-[#E05044] transition-all duration-1000"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>
          <div className="text-center font-['Inter'] text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{time}s</span>
              </div>
              <div className="">{Math.min(Math.round(progress), 100)}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartSuggestionLoader;
