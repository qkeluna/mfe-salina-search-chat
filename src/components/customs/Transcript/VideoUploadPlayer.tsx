/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import Icon from '@/assets/icons/Icon';
import { useSetPlayerLink } from '@/hooks/useSetPlayerLink';
import {
  getAudioBase64IDB,
  getVideoBase64IDB,
} from '@/lib/helpers/localforagehelper';
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { memo, useEffect, useMemo, useRef } from 'react';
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
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const { videoLink, videoDetails } = transcribeStore([
    'videoLink',
    'videoDetails',
  ]);

  const { setPlayerLink } = useSetPlayerLink();

  const memoizedVideoLink = useMemo(() => {
    return videoLink && <VideoJSContainer url={videoLink} />;
  }, [videoLink]);

  const getVideoAndAudioBlob = async (converted: string, raw: string) => {
    const getAudio = await fetch(converted);

    const getAudioBlob = await getAudio.blob();
    const audioUrl = URL.createObjectURL(getAudioBlob);
    const getVideo = await fetch(raw);
    const getVideoBlob = await getVideo.blob();
    const videoUrl = URL.createObjectURL(getVideoBlob);

    return {
      audioUrl,
      videoUrl,
    };
  };

  useEffect(() => {
    const fetchUrls = async () => {
      if (!videoDetails?.file_url?.converted || !videoDetails?.file_url?.raw)
        return;

      const fileType = uploadFileTypeChecker(videoDetails?.transcription_name);

      if (fileType === 'audio') {
        const { audioUrl, videoUrl } = await getVideoAndAudioBlob(
          videoDetails.file_url.converted,
          videoDetails.file_url.raw,
        );

        setPlayerLink({
          file_name: videoDetails?.transcription_name,
          audioUrl,
          videoUrl,
        });
      } else {
        const videoBase64 = await getVideoBase64IDB(videoDetails._id);
        const audioBase64 = await getAudioBase64IDB(videoDetails._id);

        let audioBlob;
        let videoBlob;
        let audioUrl;
        let videoUrl;

        if (audioBase64) {
          audioBlob = audioBase64;
        }

        if (videoBase64) {
          videoBlob = videoBase64;
        }

        if (audioBlob) {
          audioUrl = URL.createObjectURL(audioBlob);
        }

        if (videoBlob) {
          videoUrl = URL.createObjectURL(videoBlob);
        }

        if (audioUrl && videoUrl) {
          setPlayerLink({
            file_name: videoDetails?.transcription_name,
            audioUrl,
            videoUrl,
          });
        }
      }
    };

    fetchUrls();
  }, [videoDetails]);

  return (
    <div
      ref={videoContainerRef}
      className={cn('relative isolate h-full w-full bg-background-main')}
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
