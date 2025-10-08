import { Clock, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import WorknoteSkeleton from './WorknoteSkeleton';

interface SmartSuggestionLoaderProps {
  isLoading: boolean;
  isShowingSuggestions: boolean;
  padding?: number;
}

const SmartSuggestionLoader = ({
  isLoading,
  isShowingSuggestions,
  padding = 200,
}: SmartSuggestionLoaderProps) => {
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [wasLoading, setWasLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      setTime(0);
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

    return () => {
      clearInterval(progressInterval);
      clearInterval(timeInterval);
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
        <div className="w-full rounded-lg bg-transparent p-8">
          <div className="mb-4 flex justify-center">
            <Loader2 className="text-neutral-text dark:text-neutral-text h-12 w-12 animate-spin" />
          </div>
          <div className="mb-4 text-center">
            <p className="font-['Inter'] text-lg font-semibold text-zinc-900 dark:text-white">
              Making Changes
            </p>
            <p className="font-['Inter'] text-sm text-slate-600 dark:text-slate-400">
              Processing Smart Suggestion
            </p>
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
