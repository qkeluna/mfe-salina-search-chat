/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-lonely-if */
/* eslint-disable no-else-return */
import { Icon } from '@iconify/react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BlinkingMic from './BlinkingMic';

type MicButtonProps = {
  loaderClassName: string;
  stopClassName: string;
  playClassName: string;
  height: number;
  width: number;
  stopOnClick: () => void;
  playOnClick: () => void;
  isRecording: boolean;
  isLoading: boolean;
  isDisabled: boolean | undefined;
};

const MicButton = ({
  loaderClassName,
  stopClassName,
  playClassName,
  height,
  width,
  stopOnClick,
  playOnClick,
  isRecording,
  isLoading,
  isDisabled,
}: MicButtonProps) => {
  if (isLoading) {
    return (
      <div className={loaderClassName}>
        <AnimatedLoader
          className="!me-0 flex-shrink-0"
          color="#C4C4C4"
          height={24}
          width={24}
        />
      </div>
    );
  } else {
    if (isRecording) {
      return (
        <BlinkingMic
          className={stopClassName}
          height={height}
          width={width}
          onClick={stopOnClick}
        />
      );
    } else {
      return (
        <button
          data-testid="mic-button-chatroom"
          className={playClassName}
          type="button"
          onClick={playOnClick}
          disabled={isDisabled}
        >
          <Icon
            icon="material-symbols:mic"
            className="text-card-main"
            height={24}
            width={24}
          />
        </button>
      );
    }
  }
};

export default MicButton;
