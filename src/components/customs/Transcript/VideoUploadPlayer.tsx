/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useSetPlayerLink } from '@/hooks/useSetPlayerLink';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { useVideoStore } from '@/zustand/stores/videoStore';
import VideoJSContainer from './VideoJSContainer';

interface Props {
  isPip?: boolean;
}

/**
 * Render a video upload player that handles audio and video playback.
 * Accepts an optional parameter to enable Picture-in-Picture mode.
 *
 * @param {boolean} isPip - Indicates whether to enable Picture-in-Picture mode.
 */
const VideoUploadPlayer = memo(({ isPip = false }: Props) => {
  const { transcodedData } = useVideoStore(['transcodedData']);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const { videoLink, videoDetails } = transcribeStore([
    'videoLink',
    'videoDetails',
  ]);

  const { setPlayerLink } = useSetPlayerLink();

  const memoizedVideoLink = useMemo(() => {
    return videoLink && <VideoJSContainer url={videoLink} />;
  }, [videoLink]);

  useEffect(() => {
    if (
      !transcodedData.audio_url &&
      !transcodedData.video_url &&
      !videoDetails?.transcription_name
    ) {
      return;
    }

    setPlayerLink({
      file_name: videoDetails?.transcription_name,
      audioUrl: transcodedData.audio_url,
      videoUrl: transcodedData.video_url as string,
    });
  }, [
    transcodedData.audio_url,
    transcodedData.video_url,
    transcodedData.file_name,
    videoDetails?.transcription_name,
  ]);

  return (
    <div
      ref={videoContainerRef}
      className={cn(' relative isolate rounded-md h-full w-full bg-red-500/0')}
    >
      {(videoDetails?.transcription_name?.includes('.mp3') ||
        uploadFileTypeChecker(videoDetails?.transcription_name) ===
          'audio') && (
        <Icon.AudioSound
          className={cn(
            'w-[5rem] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[70%]',
            isPip && '-translate-y-1/2',
          )}
        />
      )}

      {memoizedVideoLink}
    </div>
  );
});

export default VideoUploadPlayer;
