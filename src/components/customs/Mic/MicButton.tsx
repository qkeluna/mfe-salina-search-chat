/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-lonely-if */
/* eslint-disable no-else-return */
import Plus from '@/assets/icons/Plus';
import { Button } from '@/components/ui';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { Icon } from '@iconify/react';
import { useEffect } from 'react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import { TooltipWrapper } from '../Wrappers';
import BlinkingMic from './BlinkingMic';

type MicButtonProps = {
  id: string;
  height: number;
  width: number;
  isDisabled: boolean | undefined;
  isMessageBarFocused: boolean;
  loaderClassName?: string;
  stopClassName?: string;
  playClassName?: string;
  setIsMicActive?: (isActive: boolean) => void;
  voiceTextResponse?: (text: string) => void;
  onMediaRecorderChange?: (mediaRecorder: MediaRecorder | null) => void;
};

const MicButton = ({
  id,
  height,
  width,
  isDisabled,
  isMessageBarFocused,
  loaderClassName,
  stopClassName,
  playClassName,
  setIsMicActive,
  voiceTextResponse,
  onMediaRecorderChange,
}: MicButtonProps) => {
  const {
    isAudioRecording,
    isSTTLoading,
    mediaRecorder,
    handleRecord,
    handleStopRecord,
    handleCancelRecord,
  } = useAudioRecorder({
    onTranscriptionComplete: (text) => {
      if (voiceTextResponse) {
        voiceTextResponse(text);
      }
    },
    setIsMicActive,
  });

  const { isAnyWorknoteEditing } = useWorknoteUI();

  const { theme } = useTheme();

  // Notify parent component about mediaRecorder changes
  useEffect(() => {
    if (onMediaRecorderChange) {
      onMediaRecorderChange(mediaRecorder);
    }
  }, [mediaRecorder, onMediaRecorderChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancelRecord();
      } else if (e.key === 'm' || e.key === 'M') {
        const textareaElement = document.getElementById(
          'query-bar-textarea-chat',
        ) as HTMLTextAreaElement;
        const textareaElementProjects = document.getElementById(
          'query-bar-textarea-projects',
        ) as HTMLTextAreaElement;
        const isTextareaFocused =
          (textareaElement && document.activeElement === textareaElement) ||
          (textareaElementProjects &&
            document.activeElement === textareaElementProjects);

        // activate mic if textarea is not focused
        if (!isTextareaFocused && !isAnyWorknoteEditing) {
          handleRecord();
          setIsMicActive?.(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleCancelRecord, handleRecord, setIsMicActive, isAnyWorknoteEditing]);

  if (isSTTLoading) {
    return (
      <div
        id={id}
        className={cn(
          'pointer-events-none rounded-full border-0 p-1 transition duration-200 md:p-2',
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
        <div className="flex gap-1">
          <TooltipWrapper
            content="Cancel"
            side={isMessageBarFocused ? 'bottom' : 'left'}
          >
            <Button
              id="cancel-record"
              variant="ghost"
              size="sm"
              className="rounded-lg px-[6px] hover:bg-hover-button-chat focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent"
              icon={
                <Plus className="size-[18px] rotate-45 text-text-paragraph" />
              }
              onClick={() => {
                handleCancelRecord();
              }}
            />
          </TooltipWrapper>

          <TooltipWrapper
            content="Stop Recording"
            side={isMessageBarFocused ? 'bottom' : 'left'}
          >
            <div>
              <BlinkingMic
                id={id}
                className={cn(
                  'rounded-full border-0 bg-accent-main p-1 transition duration-200 hover:bg-accent-main/80 md:p-2',
                  stopClassName,
                )}
                height={height}
                width={width}
                onClick={() => {
                  handleStopRecord();
                }}
              />
            </div>
          </TooltipWrapper>
        </div>
      );
    } else {
      return (
        <Button
          id={id}
          className={cn(
            'px-2 transition duration-200 hover:bg-hover-button-chat',
            playClassName,
          )}
          variant="ghost"
          onClick={() => {
            handleRecord();
            setIsMicActive?.(true);
          }}
          disabled={isDisabled}
        >
          <Icon
            icon="material-symbols:mic"
            className={cn(
              'text-placeholder-dark',
              theme !== 'light' && 'text-[#FFFFFF]',
            )}
            height={height}
            width={width}
          />
        </Button>
      );
    }
  }
};

export default MicButton;
