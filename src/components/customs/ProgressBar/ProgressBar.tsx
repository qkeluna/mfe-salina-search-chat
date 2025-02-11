/* eslint-disable consistent-return */
import { gsap } from 'gsap/all';
import { CSSPlugin } from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useStopwatch } from 'react-timer-hook';
import { ClockIcon } from '@radix-ui/react-icons';

interface Props {
  className?: string;
  innerClassName?: string;
  progress: string;
  hasStatus?: boolean;
  statusClassname?: string;
  timer?: boolean;
}

const ProgressBar = ({
  className,
  innerClassName,
  progress = '0',
  hasStatus = false,
  statusClassname,
  timer = false,
}: Props) => {
  const [progressBar, setProgressBar] = useState(
    Number(progress) < 0 ? 0 : Number(progress),
  );
  const bar = useRef<HTMLDivElement>(null);
  gsap.registerPlugin(CSSPlugin);

  const { minutes, seconds, start } = useStopwatch();

  // useEffect(() => {
  //   const timeline = gsap.timeline();
  //   timeline.to(bar.current, {
  //     width: `${progress}%`,
  //     duration: 4,
  //     ease: 'power1.inOut',
  //   });
  // }, [progress]);

  // const a = () => {
  //   if (progressBar > 90) return 1000;

  //   return 10;
  // };

  useEffect(() => {
    // if (progressBar < 1) return;
    const countInterval = setInterval(() => {
      if (progressBar === Number(progress)) {
        clearInterval(countInterval);
        return;
      }

      setProgressBar((prev) => {
        if (prev < Number(progress) && prev < 100) {
          return prev + 1;
        }
        return prev;
      });
    }, 10);

    // const timeline = gsap.timeline();
    // timeline.to(bar.current, {
    //   width: `${progress}%`,
    //   duration: 0.8,
    //   ease: 'power1.inOut',
    // });

    return () => {
      clearInterval(countInterval);
    };
  }, [progressBar, progress]);

  useEffect(() => {
    start();
  }, []);

  return (
    <div className="w-full">
      <div className="flex items-center w-full gap-2">
        <div
          data-progress={progress}
          className={cn(
            `flex-auto w-full h-2 border border-[#32D291] rounded-lg bg-gray-500`,
            className,
          )}
        >
          <div
            ref={bar}
            className={cn(
              `bg-[#32D291] duration-1000 transition-all ease-out h-full w-0 rounded-full`,
              innerClassName,
            )}
            style={{ width: `${progress}%` }}
          />
        </div>

        {hasStatus && (
          <p
            className={cn(
              'flex items-center justify-end tabular-nums bg-red-500/0 w-[2.5rem] transition-all duration-1000 ease-in',
              statusClassname,
            )}
          >
            {progressBar}%
          </p>
        )}
      </div>
      {timer && (
        <div className="flex items-center gap-1">
          <ClockIcon />
          <p className="text-xs text-main">
            {minutes.toString().padStart(2, '0')}:
            {seconds.toString().padStart(2, '0')}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
