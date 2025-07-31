/* eslint-disable no-underscore-dangle */
import { useMainStore } from '@/zustand/stores/mainStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useLocation } from 'react-router-dom';

interface Props {
  time: number;
  isPlaying?: boolean;
  playVideo?: boolean;
  pauseVideo?: boolean;
}

const useMoveTime = () => {
  const {
    isVideoPlaying,
    setIsVideoPlaying,
    setVideoCurrentTime,
    playerRef,
    setShowPip,
    showVideo,
    videoJSPlayerRef,
  } = videoPlayerStore([
    'isVideoPlaying',
    'setIsVideoPlaying',
    'setVideoCurrentTime',
    'playerRef',
    'setShowPip',
    'showVideo',
    'videoJSPlayerRef',
  ]);
  const { setActiveIcon } = useMainStore(['setActiveIcon']);
  const { pathname } = useLocation();

  const handleMoveTime = ({ time, isPlaying }: Props) => {
    if (
      showVideo === true &&
      (pathname.includes('transcription') || pathname.includes('/video'))
    ) {
      setShowPip(false);
    } else {
      setShowPip(true);
      setActiveIcon(['pip']);
    }

    let newTime = time;
    if (time < 1) {
      // newTime = Math.round(time * 100); // Rounds to the nearest integer
      newTime = 0; // set time to start if time is less than 1
    }
    // Output: 36

    if (playerRef && playerRef.current) {
      playerRef.current.seekTo(newTime);
      setVideoCurrentTime(newTime);
      const playingHolder = isPlaying || false;
      setIsVideoPlaying(isVideoPlaying || playingHolder);
      // setVideoPlayer({
      //   // videoCurrentTime: newTime,
      //   videoIsPlaying: videoPlayer.videoIsPlaying || isPlaying,
      // });
    }
  };

  const jumpTime = ({
    time,
    playVideo,
    pauseVideo,
  }: Omit<Props, 'isPlaying'>) => {
    if (videoJSPlayerRef.player_) {
      videoJSPlayerRef.currentTime(time);

      if (playVideo) {
        videoJSPlayerRef.play();
      }

      if (pauseVideo) {
        videoJSPlayerRef.pause();
      }
    }
  };

  const handleVideoControls = ({ playVideo }: { playVideo?: boolean }) => {
    if (!videoJSPlayerRef.player_) {
      return;
    }

    if (playVideo) {
      videoJSPlayerRef.play();
    } else {
      videoJSPlayerRef.pause();
    }
  };

  return {
    jumpTime,
    handleMoveTime,
    handleVideoControls,
  };
};

export default useMoveTime;
