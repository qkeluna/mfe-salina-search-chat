/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/no-find-dom-node */
import { AudioSound, Drag, PictureInPictureExit } from '@/assets/icons';
import { Button } from '@/components/ui';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import { TRANSCRIPT_YT, playerConfig } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { OnProgressProps } from 'react-player/base';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Flex } from '../Wrappers';

interface Props {
  isPip?: boolean;
}

const VideoPlayer = ({ isPip = false }: Props) => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type');
  const processId = searchParams.get('processId');
  const { pathname } = useLocation();
  const isInTranscription = pathname.includes('/transcription');
  const isInVideoRoute = pathname.includes('/transcriptions');
  const isInShareRoute = pathname.includes('/transcriptions/shared');
  // const { videoInfo } = useUploadFile();
  const { waveformIsReady } = useTimelineStore(['waveformIsReady']);
  const { getFileLinks } = getFileLinksService();
  const {
    videoPlayer,
    setVideoPlayer,
    isVideoPlaying,
    setIsVideoPlaying,
    setShowPip,
    setShowVideo,
    showPip,
    setPlayerRef,
    setVideoCurrentTime,
    videoCurrentTime,
    // setResetPlayerState,
  } = videoPlayerStore([
    'videoPlayer',
    'setVideoPlayer',
    'isVideoPlaying',
    'setIsVideoPlaying',
    'setShowPip',
    'setShowVideo',
    'showPip',
    'setPlayerRef',
    'setVideoCurrentTime',
    'videoCurrentTime',
  ]);
  const ref = useRef<ReactPlayer>(null);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  const {
    videoLink,
    setVideoLink,
    videoDetails,
    setClickedProgress,
    setShowNotes,
    setShowTranscriptWithCC,
    setShowChatroom,
  } = transcribeStore([
    'videoLink',
    'setVideoLink',
    'videoDetails',
    'setClickedProgress',
    'setShowNotes',
    'setShowTranscriptWithCC',
    'setShowChatroom',
  ]);

  // const { getVideoLinks } = useUploadVideo();

  // const { data: audioVideoLinks } = getVideoLinks({
  //   payload: { process_id: videoDetails?._id || '', file_type: 'mp4' },
  // });

  // Setting Current time
  const handleOnDuration = (duration: number) => {
    if (ref && ref.current && videoCurrentTime !== 0) {
      ref.current.seekTo(videoCurrentTime);
    }
    setIsVideoPlaying(isVideoPlaying);
    setVideoPlayer({
      ...videoPlayer,
      // videoIsPlaying: videoPlayer.videoIsPlaying,
      videoDuration: duration,
      videoIsReady: true,
    });
  };

  // eslint-disable-next-line consistent-return
  const handleOnSeek = (seconds: any) => {
    if (videoLink?.includes('twitch')) {
      // return setVideoPlayer({
      //   ...videoPlayer,
      //   videoIsReady: true,
      //   videoCurrentTime: seconds?.position,
      // });
      return setVideoCurrentTime(seconds?.position);
    }

    setVideoPlayer({
      ...videoPlayer,
      videoIsReady: true,
      // videoCurrentTime: seconds,
    });

    setVideoCurrentTime(seconds);

    setClickedProgress(true);
  };

  // Setting Duration
  // const handleOnProgress = (progress: OnProgressProps) => {
  //   if (videoPlayer.videoIsPlaying) {
  //     setVideoCurrentTime(progress.playedSeconds);
  //   }
  // };

  const handleOnProgress = (progress: OnProgressProps) => {
    if (videoPlayer.videoIsPlaying) {
      // Use requestAnimationFrame for smoother updates
      if (animationFrameId.current !== null) {
        cancelAnimationFrame(animationFrameId.current); // Cancel previous frame
      }
      animationFrameId.current = requestAnimationFrame(() => {
        setVideoCurrentTime(progress.playedSeconds);
      });
    }
  };

  const getVideoLink = async () => {
    if (!processId || videoLink !== '') return;

    const link = await getFileLinks({ process_id: processId! });
    setVideoLink(link.data[0].stream_video_url);
  };

  const handleOnError = () => {
    // eslint-disable-next-line no-console
    if (videoDetails?.file_type === TRANSCRIPT_YT) {
      setVideoPlayer({
        ...videoPlayer,
        playerKey: videoPlayer.playerKey + 1,
      });
    } else {
      getVideoLink();
    }
  };

  // const handleOnClick = () => {
  //   if (!playerRef?.current?.seekTo) return;

  // playerRef.current.seekTo(videoPlayer.videoCurrentTime);

  //   setVideoPlayer({
  //     ...videoPlayer,
  //     videoCurrentTime: videoPlayer.videoCurrentTime,
  //     videoIsPlaying: !videoPlayer.videoIsPlaying,
  //   });
  // };

  const handleOnClick = () => {
    if (!ref.current || !ref || isPip) return;

    setVideoCurrentTime(ref.current?.getCurrentTime() as number);
    setIsVideoPlaying(!ref.current.props.playing);
    setVideoPlayer({
      ...videoPlayer,
      // videoIsPlaying: !ref.current.props.playing,
      videoDuration: ref.current?.getDuration() as number,
      // videoCurrentTime: ref.current?.getCurrentTime() as number,
      videoIsReady: true,
    });

    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: !videoPlayer.videoIsPlaying,
    //   videoDuration: videoPlayer.videoDuration,
    //   videoCurrentTime: videoPlayer.videoCurrentTime,
    //   videoIsReady: true,
    // });
  };

  const handleOnReady = () => {
    setIsVideoPlaying(true);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsReady: true,
    // });
  };

  const handleOnPause = () => {
    setIsVideoPlaying(false);
    // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
  };

  const handleOnPlay = () => {
    if (!ref?.current?.seekTo) return;
    setIsVideoPlaying(true);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: true,
    // });
    // setVideoPlayer({ ...videoPlayer, videoIsPlaying: true });
  };

  useEffect(() => {
    if (ref?.current) {
      setPlayerRef(ref);
    }
  }, [ref]);

  useEffect(() => {
    return () => {
      if (animationFrameId.current !== null) {
        cancelAnimationFrame(animationFrameId.current); // Cleanup on unmount
      }
    };
  }, []);

  // useEffect(() => {
  //   console.log(videoLink);
  //   if (videoLink !== '') return;
  //   setResetPlayerState();
  //   videoInfo({ processId: processId!, stopProcess: true, hasPIP: false });
  // }, [videoLink]);

  return (
    <div
      ref={videoContainerRef}
      className={cn(
        ' relative isolate group rounded-md h-full w-full bg-red-500/0',
        // (type || videoDetails?.upload_file_type || videoDetails?.file_type) ===
        //   'audio' && 'bg-white overflow-hidden',
        // isPip && type === 'audio' && 'shadow-2xl',
      )}
      // onMouseEnter={() => console.log('asd')}
      // onMouseMove={() => console.log('moving')}
    >
      {/* <button type="button" onClick={handleEnablePiP}>
        Toggle PiP
      </button> */}

      {(type || videoDetails?.upload_file_type) === 'audio' && (
        <AudioSound
          className={cn(
            'w-[5rem] aspect-square absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[70%] text-icon-main',
            isPip && '-translate-y-1/2',
          )}
        />
      )}

      {isPip && (
        <Flex
          variant={`${
            isInTranscription || isInVideoRoute
              ? 'betweenCentered'
              : 'endCentered'
          }`}
          className={cn(
            'w-full absolute px-2 z-10 group-hover:visible invisible duration-150 transition-all top-0 bg-black/50',
            (type || videoDetails?.upload_file_type) !== 'audio' && 'top-1',
            !showPip && 'hidden',
          )}
        >
          {(isInTranscription || isInVideoRoute) && (
            <Button
              id="video-controller-for-exit-PIP"
              onClick={() => {
                // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
                setIsVideoPlaying(false);
                setShowVideo(true);
                setShowPip(false);
                setShowChatroom(false);
                setShowNotes(false);
                setShowTranscriptWithCC(false);
              }}
              variant="ghost"
              className="h-fit p-0 hover:bg-tranparent"
              icon={<PictureInPictureExit className="w-[1.5rem]" />}
            />
          )}

          <Drag
            className={cn(
              'w-8 h-8 cursor-grab fill-white active:cursor-grabbing',
              // ((type || videoDetails?.upload_file_type) === 'audio' ||
              //   (type || videoDetails?.upload_file_type) === 'video') &&
              //   'fill-black',
            )}
          />
        </Flex>
      )}

      <ReactPlayer
        style={{
          ...((!waveformIsReady || videoDetails?.file_type === 'audio') &&
            (isInTranscription || isInShareRoute) &&
            !isPip && {
              pointerEvents: 'none',
            }),
          minHeight: '10rem',
          aspectRatio: 'unset',
        }}
        url={videoLink}
        height={`100% `} // ${isPip || isFullscreen ? `100%` : '100%'}
        width="100%"
        ref={ref}
        playing={isVideoPlaying}
        volume={videoPlayer.videoVolume}
        onDuration={handleOnDuration}
        onProgress={handleOnProgress}
        onPause={handleOnPause}
        onPlay={handleOnPlay}
        onSeek={handleOnSeek}
        onError={handleOnError}
        onClick={handleOnClick}
        onReady={handleOnReady}
        progressInterval={0.01}
        key={videoPlayer.playerKey}
        config={playerConfig}
        controls={isPip}
      />
    </div>
  );
};

export default VideoPlayer;
