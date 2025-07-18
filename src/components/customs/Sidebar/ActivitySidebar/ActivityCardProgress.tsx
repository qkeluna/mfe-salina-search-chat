import Icon from '@/assets/icons/Icon';
import { Progress } from '@/components/ui/progress';
import { truncatedFileName } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';

type Props = {
  status?: string;
  progress?: number;
  duration?: number;
};

const ActivityCardProgress = ({ status, progress, duration }: Props) => {
  const { activityHeaderTitle, activityProgress, activityDuration } =
    useChatStore([
      'activityHeaderTitle',
      'activityProgress',
      'activityDuration',
    ]);

  return (
    <div className="w-full pl-4 pr-2 flex flex-col gap-2 ">
      <p className="font-semibold text-sm text-text-paragraph truncate">
        {truncatedFileName({
          value:
            status ||
            activityHeaderTitle ||
            'Analyzing Query Intent and Context...',
          maxLength: 50,
        })}
      </p>
      <Progress
        value={progress || activityProgress}
        indicatorColor="bg-icon-main"
      />
      <div className="flex items-center justify-between">
        <p
          className={cn(
            'flex items-center justify-center gap-1',
            // (duration || activityDuration) && 'hidden',
          )}
        >
          <Icon.ClockOutlined
            width={12}
            height={13}
            className="text-[#71717A]"
          />
          <span className="text-xxs text-[#71717A]">
            {duration || activityDuration}s
          </span>
        </p>
        <p className="text-placeholder-dark text-xs font-medium text-right self-end w-full">
          {progress || activityProgress} %
        </p>
      </div>
    </div>
  );
};

export default ActivityCardProgress;
