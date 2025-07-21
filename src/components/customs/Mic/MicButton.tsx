/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-lonely-if */
/* eslint-disable no-else-return */
import { Button } from '@/components/ui';
import useAudioRecorder from '@/hooks/useAudioRecorder';
import { cn } from '@/lib/utils';
import { Icon } from '@iconify/react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BlinkingMic from './BlinkingMic';

type MicButtonProps = {
  id: string;
  height: number;
  width: number;
  isDisabled: boolean | undefined;
  loaderClassName?: string;
  stopClassName?: string;
  playClassName?: string;
  handleMessageComplete?: (message: string) => void;
};

const MicButton = ({
  id,
  height,
  width,
  isDisabled,
  loaderClassName,
  stopClassName,
  playClassName,
  handleMessageComplete,
}: MicButtonProps) => {
  const { isAudioRecording, isSTTLoading, handleRecord, handleStopRecord } =
    useAudioRecorder({ onMessageComplete: handleMessageComplete });

  if (isSTTLoading) {
    return (
      <div
        id={id}
        className={cn(
          'pointer-events-none border-0 p-1 md:p-2 rounded-full transition duration-200',
          loaderClassName,
        )}
      >
        <AnimatedLoader
          className="!me-0 flex-shrink-0 text-text-paragraph"
          height={20}
          width={20}
        />
      </div>
    );
  } else {
    if (isAudioRecording) {
      return (
        <BlinkingMic
          id={id}
          className={cn(
            'bg-accent-main hover:bg-accent-main/80 border-0 p-1 md:p-2 rounded-full transition duration-200',
            stopClassName,
          )}
          height={height}
          width={width}
          onClick={handleStopRecord}
        />
      );
    } else {
      return (
        <Button
          id={id}
          className={cn(
            'px-2 opacity-40 hover:opacity-100 hover:bg-hover-button-chat transition duration-200',
            playClassName,
          )}
          variant="ghost"
          onClick={handleRecord}
          disabled={isDisabled}
        >
          <Icon
            icon="material-symbols:mic"
            className="text-placeholder-dark"
            height={height}
            width={width}
          />
        </Button>
      );
    }
  }
};

export default MicButton;
