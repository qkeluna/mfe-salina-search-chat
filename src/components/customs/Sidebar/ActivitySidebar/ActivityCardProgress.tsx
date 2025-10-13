/* eslint-disable consistent-return */
import Icon from '@/assets/icons/Icon';
import { Progress } from '@/components/ui/progress';
import { truncatedFileName } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useRef, useState } from 'react';

type Props = {
  status?: string;
  progress?: number;
  duration?: number;
};

const ActivityCardProgress = ({ status, progress, duration }: Props) => {
  const { theme } = useTheme();

  const { activityHeaderTitle, activityProgress, activityDuration } =
    useChatStore([
      'activityHeaderTitle',
      'activityProgress',
      'activityDuration',
    ]);

  const shouldUseTimer =
    !duration && (!activityDuration || activityDuration === '0.00');

  const [elapsed, setElapsed] = useState(0); // milliseconds
  const startTimeRef = useRef<number | null>(null);

  // set the timer if the duration is not provided
  useEffect(() => {
    if (!shouldUseTimer) return;

    startTimeRef.current = performance.now();
    const interval = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsed(performance.now() - startTimeRef.current);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [shouldUseTimer]);

  const displayTime = shouldUseTimer
    ? `${(elapsed / 1000).toFixed(2)}s`
    : `${Number(duration ?? activityDuration ?? 0).toFixed(2)}s`;

  return (
    <div className="flex w-full flex-col gap-2 pr-2">
      <p
        className={cn(
          'truncate text-sm font-normal text-[#484848]',
          theme !== 'light' && 'text-[#71717A]',
        )}
      >
        {truncatedFileName({
          value:
            status ||
            activityHeaderTitle ||
            'Analyzing Query Intent and Context...',
          maxLength: 50,
        })}
      </p>

      <Progress
        className="bg-[#E9E6E6]"
        value={progress || activityProgress}
        indicatorColor="bg-icon-main"
      />

      <div className="flex items-center justify-between">
        <p className={cn('flex items-center justify-center gap-1')}>
          <Icon.ClockOutlined
            width={12}
            height={13}
            className="text-[#71717A]"
          />
          <span className="text-xxs text-[#71717A]">{displayTime}</span>
        </p>
        <p className="w-full self-end text-right text-xs font-medium text-placeholder-dark">
          {progress || activityProgress} %
        </p>
      </div>
    </div>
  );
};

export default ActivityCardProgress;
