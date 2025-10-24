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

    // Progress animation (0 to 90% over 10 seconds, then slow down, cap at 99%)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 99) return 99; // Cap at 99% until suggestions are ready
        if (prev >= 95) return prev + 0.5; // Slow down near completion
        return prev + 5; // 9% per second for first 10 seconds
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

  // Complete progress only when suggestions are actually showing
  useEffect(() => {
    if (!isLoading && wasLoading && isShowingSuggestions) {
      // Ensure minimum progress for instant API responses
      const startProgress = Math.max(progress, 10); // At least 10% to show animation

      // Calculate animation duration based on remaining progress
      // Minimum 500ms even for instant responses to ensure visible animation
      const remainingProgress = 100 - startProgress;
      const minDuration = 500;
      const baseDuration = 300;
      const animationDuration = Math.max(
        minDuration,
        baseDuration + remainingProgress * 5,
      );

      const startTime = Date.now();

      const animateToComplete = () => {
        const elapsed = Date.now() - startTime;
        const animationProgress = Math.min(elapsed / animationDuration, 1);

        // Ease out animation
        const easedProgress =
          startProgress +
          (100 - startProgress) * (1 - (1 - animationProgress) ** 3);

        setProgress(easedProgress);

        if (animationProgress < 1) {
          requestAnimationFrame(animateToComplete);
        } else {
          // Animation complete, show skeleton after brief pause
          setTimeout(() => {
            setShowSkeleton(true);
            setProgress(0);
            setTime(0);
            setMessageIndex(0);
            setWasLoading(false);
          }, 200); // Brief pause at 100% before showing skeleton
        }
      };

      requestAnimationFrame(animateToComplete);
    }
    // Reset if loading was cancelled without suggestions after a delay
    else if (
      !isLoading &&
      wasLoading &&
      !isShowingSuggestions &&
      progress > 0
    ) {
      setTimeout(() => {
        if (!isShowingSuggestions) {
          setProgress(0);
          setTime(0);
          setMessageIndex(0);
          setWasLoading(false);
        }
      }, 2000); // Wait 2 seconds in case suggestions are coming
    }
  }, [isLoading, wasLoading, isShowingSuggestions]);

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
              {/* Title (no animation) */}
              <div className="relative h-8 w-full overflow-hidden">
                <p className="absolute inset-0 flex items-center justify-center font-['Inter'] text-lg font-semibold text-zinc-900 dark:text-white">
                  {LOADING_MESSAGES[messageIndex].title}
                </p>
              </div>

              {/* Subtitle (no animation) */}
              <div className="relative h-8 w-full overflow-hidden">
                <p className="absolute inset-0 flex items-center justify-center font-['Inter'] text-sm text-slate-600 dark:text-slate-400">
                  {LOADING_MESSAGES[messageIndex].subtitle}
                </p>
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
