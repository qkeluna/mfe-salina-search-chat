/* eslint-disable no-plusplus */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import videoJS from 'video.js';
import 'video.js/dist/video-js.css';

import { useTheme } from '@/providers/ThemeProvider';
import '@/styles/videojs.css';
import AudioVisualizer3D from '../PIP/AudioVisualizer3D';

// Define the options type based on the Video.js documentation

export type Track = {
  default?: boolean;
  kind: string;
  label: string;
  src: string;
  srclang: string;
};
interface VideoPlayerOptions {
  autoplay?: boolean;
  controls?: boolean;
  sources: Array<{ src: string; type: string }>;
  tracks: Track[];
  // Add other Video.js options as needed
}

interface VideoPlayerProps {
  options: VideoPlayerOptions;
  onReady?: (player: any) => void;
}

const createCustomButton = ({
  player,
  innerHTML,
  onClick,
  onMouseEnter,
  onMouseLeave,
  additionalClassname,
  index = 0,
  buttonName,
}: {
  player: any;
  innerHTML: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  additionalClassname?: string;
  index: number;
  buttonName: string;
}) => {
  // const controlbarChildren = player.controlBar.children();

  const myButton = player.controlBar.addChild(
    'button',
    {
      name_: buttonName,
    },
    index,
  );

  // There are many functions available for button component
  // like below mentioned in this docs
  // https://docs.videojs.com/button.
  // You can set attributes and clasess as well.

  // Getting html DOM
  const myButtonDom = myButton.el();
  // Since now you have the html dom element
  // you can add click events

  // Now I am setting the text as you needed.
  myButtonDom.innerHTML = innerHTML;
  myButtonDom.name_ = 'custom-button';

  if (additionalClassname) {
    myButtonDom.classList.add(additionalClassname);
  }

  // Adding a click event function

  if (onClick) {
    myButtonDom.addEventListener('click', () => {
      onClick();
    });
  }

  if (onMouseEnter) {
    myButtonDom.addEventListener('mouseenter', () => {
      // const customControlButton = document.querySelector(
      //   '.custom-captions-button',
      // );
      // console.log(customControlButton);

      onMouseEnter();
    });
  }

  if (onMouseLeave) {
    myButtonDom.addEventListener('mouseleave', () => {
      // console.log('mouseleave');
      const customDiv = document.querySelector('.customDiv');
      if (customDiv) {
        myButtonDom.removeChild(customDiv);
      }
      onMouseLeave();
    });
  }
};

const handleKeydown = (event: KeyboardEvent, player: videojs.VideoJsPlayer) => {
  if (player.paused()) return;

  switch (event.code) {
    case 'Space':
      // Toggle play/pause
      player.paused() ? player.play() : player.pause();
      break;
    case 'ArrowRight':
      // Jump forward 10 seconds
      player.currentTime(player.currentTime() + 10);
      break;
    case 'ArrowLeft':
      // Jump backward 10 seconds
      player.currentTime(player.currentTime() - 10);
      break;
    case 'ArrowUp':
      // Increase volume
      player.volume(Math.min(player.volume() + 0.1, 1));
      break;
    case 'ArrowDown':
      // Decrease volume
      player.volume(Math.max(player.volume() - 0.1, 0));
      break;
    case 'KeyM':
      // Toggle mute
      player.muted(!player.muted());
      break;
    default:
      break;
  }
};

const VideoPlayer = ({ options, onReady }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const animationFrameId = useRef<number>();
  const audioVisualizerRef = useRef<HTMLDivElement | null>(null);
  const fullscreenAudioVisualizerRef = useRef<HTMLDivElement | null>(null);
  const [pipOverlayContainer, setPipOverlayContainer] =
    useState<HTMLDivElement | null>(null);
  const [fullscreenOverlayContainer, setFullscreenOverlayContainer] =
    useState<HTMLDivElement | null>(null);
  const { theme } = useTheme();

  const { videoDetails } = transcribeStore(['videoDetails']);

  const {
    setVideoCurrentTime,
    setVideoDuration,
    videoPlayer,
    setVideoPlayer,
    setIsVideoPlaying,
    setVideoJSPlayerRef,
    setIsInPiP,
    isInPiP,
    setResetAudioContext,
    isFullscreen,
    setIsFullscreen,
  } = videoPlayerStore([
    'setVideoCurrentTime',
    'setVideoDuration',
    'setVideoPlayer',
    'videoPlayer',
    'setIsVideoPlaying',
    'setVideoJSPlayerRef',
    'setResetAudioContext',
    'setIsInPiP',
    'isInPiP',
    'isFullscreen',
    'setIsFullscreen',
  ]);

  // update theme attribute on every theme chage
  useEffect(() => {
    const player = playerRef.current;

    if (player && (isInPiP || isFullscreen)) {
      const playerEl = player.el();

      const overlay = isInPiP
        ? audioVisualizerRef.current
        : fullscreenAudioVisualizerRef.current;

      if (overlay) {
        playerEl.setAttribute('data-theme', theme);

        const backgroundColor = theme === 'dark' ? '#3A3A3A' : '#f5f5f5';
        overlay.style.background = backgroundColor;
      }
    }
  }, [theme, isInPiP, isFullscreen]);

  useEffect(() => {
    // Make sure Video.js player is only initialized once
    const mediaType =
      uploadFileTypeChecker(videoDetails?.transcription_name!) === 'audio';

    if (!playerRef.current) {
      const videoElement = document.createElement('video-js');

      videoElement.classList.add('vjs-big-play-centered', 'vjs-theme-city'); // Add video-specific classes
      if (mediaType) {
        videoElement.classList.add('vjs-default-skin', 'videojs-audio');
      }

      // videoElement.classList.add('vjs-big-play-centered');
      if (videoRef.current) {
        videoRef.current.appendChild(videoElement);
      }

      // Initialize the player
      const player = videoJS(videoElement, options, () => {
        videoJS.log('player is ready');
        onReady && onReady(player);
      }) as any;

      setVideoJSPlayerRef(player);

      player.on('enterpictureinpicture', () => {
        setIsInPiP(true);

        // Reset audio context to allow new MediaElementSource creation
        if (mediaType) {
          setResetAudioContext(true);
        }

        // Add audio visualizer overlay for audio files in PiP
        if (mediaType) {
          const playerEl = player.el();

          // Set theme attribute on player element for CSS targeting
          playerEl.setAttribute('data-theme', theme);

          const pipOverlay = document.createElement('div');
          pipOverlay.className = 'pip-audio-visualizer-overlay';

          const backgroundColor = theme === 'dark' ? '#3A3A3A' : 'transparent';
          pipOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: calc(100% - 50px);
            background: ${backgroundColor};
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1;
            pointer-events: none;
            border-radius: 8px 8px 0 0;
          `;

          playerEl.appendChild(pipOverlay);
          audioVisualizerRef.current = pipOverlay;
          setPipOverlayContainer(pipOverlay);

          // Ensure controls are visible and accessible in PiP
          const controlBar = playerEl.querySelector('.vjs-control-bar');
          if (controlBar) {
            controlBar.style.cssText += `
              position: absolute;
              bottom: 0;
              left: 0;
              right: 0;
              z-index: 10;
              background: rgba(0, 0, 0, 0.9);
              backdrop-filter: blur(4px);
              border-radius: 0 0 8px 8px;
              opacity: 1;
              visibility: visible;
              display: flex;
              transform: translateY(0);
            `;
          }

          // Force the player to always show controls in PiP
          player.userActive(true);

          if (!player._originalUserActive) {
            player._originalUserActive = player.userActive;
            player.userActive = () => true;
          }
        }
      });

      player.on('leavepictureinpicture', () => {
        setIsInPiP(false);

        // Reset audio context when leaving PiP to allow reinitialization
        if (mediaType) {
          setResetAudioContext(true);
        }

        // Remove audio visualizer overlay when leaving PiP
        if (audioVisualizerRef.current) {
          audioVisualizerRef.current.remove();
          audioVisualizerRef.current = null;
          setPipOverlayContainer(null);
        }

        // Remove theme attribute when leaving PiP
        if (mediaType) {
          const playerEl = player.el();
          playerEl.removeAttribute('data-theme');
        }

        // Reset control bar styles when leaving PiP
        if (mediaType) {
          const playerEl = player.el();
          const controlBar = playerEl.querySelector('.vjs-control-bar');
          if (controlBar) {
            // Reset control bar styles
            controlBar.style.cssText = controlBar.style.cssText.replace(
              /position:\s*absolute;[^}]*transform:\s*translateY\(0\);/g,
              '',
            );
          }

          // Restore original userActive behavior
          if (player._originalUserActive) {
            player.userActive = player._originalUserActive;
            delete player._originalUserActive;
          }
        }
      });

      // Handle fullscreen events for audio visualizer
      player.on('fullscreenchange', () => {
        const isNowFullscreen = player.isFullscreen();
        setIsFullscreen(isNowFullscreen);

        if (isNowFullscreen && mediaType) {
          const playerEl = player.el();

          playerEl.setAttribute('data-theme', theme);

          const fullscreenOverlay = document.createElement('div');
          fullscreenOverlay.className = 'fullscreen-audio-visualizer-overlay';

          const backgroundColor = theme === 'dark' ? '#3A3A3A' : '#f5f5f5';
          fullscreenOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: ${backgroundColor};
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: -1;
            pointer-events: none;
          `;

          playerEl.appendChild(fullscreenOverlay);
          fullscreenAudioVisualizerRef.current = fullscreenOverlay;
          setFullscreenOverlayContainer(fullscreenOverlay);

          // Reset audio context for fullscreen mode
          setResetAudioContext(true);
        } else if (!isNowFullscreen) {
          // Leaving fullscreen - cleanup for both audio and video files
          if (fullscreenAudioVisualizerRef.current) {
            fullscreenAudioVisualizerRef.current.remove();
            fullscreenAudioVisualizerRef.current = null;
            setFullscreenOverlayContainer(null);
          }

          const playerEl = player.el();
          playerEl.removeAttribute('data-theme');

          // Reset audio context when leaving fullscreen (only for audio files)
          if (mediaType) {
            setResetAudioContext(true);
          }
        }
      });

      player.on('ready', () => {
        // Change the SVG of the existing play button

        window.addEventListener('keydown', (event) =>
          handleKeydown(event, player),
        );

        const element = document.querySelector(
          '.video-js .vjs-progress-control .vjs-progress-holder',
        ) as HTMLElement;

        if (element) {
          element.style.margin = '0px';
        }

        const bigPlayButtonIcon = player.bigPlayButton.el().childNodes[1];

        const captionsButton = player.controlBar.getChild('SubsCapsButton');
        const pip = player.controlBar.getChild('PictureInPictureToggle');

        const pipSvg = pip.el().childNodes[1];
        const svg = captionsButton.el().childNodes[0].childNodes[1];

        // Attach a click event to .vjs-default-button to mimic .vjs-close-button behavior
        const defaultButton = document.querySelector('.vjs-default-button');
        const closeButton = document.querySelector('.vjs-close-button');

        if (defaultButton && closeButton) {
          defaultButton.addEventListener('click', () => {
            // Trigger the existing close button click
            (closeButton as HTMLElement).click();
          });
        }

        const subtitleSettingsButton = document.querySelector(
          '.vjs-menu-item-text',
        );

        if (subtitleSettingsButton) {
          subtitleSettingsButton.textContent = 'CC';
        }

        if (bigPlayButtonIcon) {
          bigPlayButtonIcon.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M17.8749 10.9024C17.4709 12.3349 15.5619 13.3472 11.7436 15.3718C8.05256 17.3289 6.20708 18.3076 4.7198 17.9142C4.10491 17.7515 3.54467 17.4427 3.09284 17.0173C2 15.9881 2 13.9921 2 9.99999C2 6.00789 2 4.01184 3.09284 2.98274C3.54467 2.55728 4.10491 2.24841 4.7198 2.08578C6.20708 1.69243 8.05256 2.67101 11.7436 4.62819C15.5619 6.65276 17.4709 7.66506 17.8749 9.09759C18.0417 9.68895 18.0417 10.311 17.8749 10.9024Z" fill="white"/>
</svg>`;
        }

        if (svg) {
          svg.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          // <path d="M1.66602 10C1.66602 6.68361 1.66602 5.02541 2.54335 3.91834C2.68367 3.74128 2.83833 3.57752 3.00557 3.42894C4.05112 2.5 5.6172 2.5 8.74935 2.5H11.2493C14.3815 2.5 15.9476 2.5 16.9931 3.42894C17.1603 3.57752 17.315 3.74128 17.4553 3.91834C18.3327 5.02541 18.3327 6.68361 18.3327 10C18.3327 13.3164 18.3327 14.9746 17.4553 16.0817C17.315 16.2587 17.1603 16.4225 16.9931 16.5711C15.9476 17.5 14.3815 17.5 11.2493 17.5H8.74935C5.6172 17.5 4.05112 17.5 3.00557 16.5711C2.83833 16.4225 2.68367 16.2587 2.54335 16.0817C1.66602 14.9746 1.66602 13.3164 1.66602 10Z" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
          // <path d="M8.75065 7.5H8.33398C7.55742 7.5 7.16913 7.5 6.86284 7.62687C6.45447 7.79602 6.13001 8.12048 5.96085 8.52883C5.83398 8.83517 5.83398 9.22342 5.83398 10C5.83398 10.7766 5.83398 11.1648 5.96085 11.4712C6.13001 11.8795 6.45447 12.204 6.86284 12.3732C7.16913 12.5 7.55742 12.5 8.33398 12.5H8.75065M14.1673 7.5H13.7507C12.9741 7.5 12.5858 7.5 12.2795 7.62687C11.8712 7.79602 11.5467 8.12048 11.3775 8.52883C11.2507 8.83517 11.2507 9.22342 11.2507 10C11.2507 10.7766 11.2507 11.1648 11.3775 11.4712C11.5467 11.8795 11.8712 12.204 12.2795 12.3732C12.5858 12.5 12.9741 12.5 13.7507 12.5H14.1673" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
          // </svg>`;
        }

        if (pipSvg) {
          pipSvg.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9.58464 16.6693H8.33464C5.19194 16.6693 3.62059 16.6693 2.64428 15.6929C1.66797 14.7167 1.66797 13.1453 1.66797 10.0026C1.66797 6.8599 1.66797 5.28856 2.64428 4.31225C3.62059 3.33594 5.19194 3.33594 8.33464 3.33594H11.668C14.8106 3.33594 16.3821 3.33594 17.3583 4.31225C18.2905 5.24442 18.3326 6.71905 18.3346 9.58594" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M17.0846 11.6641H12.918C12.2276 11.6641 11.668 12.2237 11.668 12.9141V15.4141C11.668 16.1044 12.2276 16.6641 12.918 16.6641H17.0846C17.775 16.6641 18.3346 16.1044 18.3346 15.4141V12.9141C18.3346 12.2237 17.775 11.6641 17.0846 11.6641Z" stroke="white" stroke-width="1.5"/>
<path d="M9.16667 7.91406V9.9974C9.20625 10.4761 8.83617 10.8506 8.33333 10.8307H6.25M5 6.66406L8.33333 9.9974" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
        }

        const controlGroup = document.createElement('div');

        controlGroup.appendChild(
          player.controlBar.getChild('customPlayforwardButton').el(),
        );
        controlGroup.appendChild(
          player.controlBar.getChild('customPlaybackButton').el(),
        );
        controlGroup.appendChild(
          player.controlBar.getChild('customPlayButton').el(),
        );
        controlGroup.appendChild(
          player.controlBar.getChild('customPlaybackButton').el(),
        );
      });

      player.on('play', () => {
        setIsVideoPlaying(true);
      });
      player.on('pause', () => {
        setIsVideoPlaying(false);
      });

      player.on('loadedmetadata', () => {
        const videoDuration = player.duration();
        setVideoDuration(videoDuration || 0); // Assuming setVideoDuration updates the store with the duration
        setVideoPlayer({
          ...videoPlayer,
          videoDuration: videoDuration || 0,
        });
      });

      const controlbarChildren = player.controlBar.children();

      const updateTime = () => {
        setVideoCurrentTime(player.currentTime());
        animationFrameId.current = requestAnimationFrame(updateTime); // Loop the updates
      };

      player.on('play', () => {
        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
        }

        animationFrameId.current = requestAnimationFrame(updateTime); // Loop the updates
        // player.off('timeupdate', () => {});
        player.bigPlayButton.hide();
        const pausedButton = controlbarChildren.filter(
          (button: any) => button.options_.name_ === 'customPausedButton',
        );
        const playButton = controlbarChildren.filter(
          (button: any) => button.options_.name_ === 'customPlayButton',
        );

        playButton[0].show();
        pausedButton[0].hide();
      });

      player.on('pause', () => {
        setIsVideoPlaying(false);

        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
        }

        // Only show big play button for video files, hide it for audio files
        if (mediaType) {
          player.bigPlayButton.hide();
        } else {
          player.bigPlayButton.show();
        }

        const pausedButton = controlbarChildren.filter(
          (button: any) => button.options_.name_ === 'customPausedButton',
        );
        const playButton = controlbarChildren.filter(
          (button: any) => button.options_.name_ === 'customPlayButton',
        );

        playButton[0].hide();
        pausedButton[0].show();
      });

      // custom button for paused
      createCustomButton({
        player,
        innerHTML: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M17.8749 10.9024C17.4709 12.3349 15.5619 13.3472 11.7436 15.3718C8.05256 17.3289 6.20708 18.3076 4.7198 17.9142C4.10491 17.7515 3.54467 17.4427 3.09284 17.0173C2 15.9881 2 13.9921 2 9.99999C2 6.00789 2 4.01184 3.09284 2.98274C3.54467 2.55728 4.10491 2.24841 4.7198 2.08578C6.20708 1.69243 8.05256 2.67101 11.7436 4.62819C15.5619 6.65276 17.4709 7.66506 17.8749 9.09759C18.0417 9.68895 18.0417 10.311 17.8749 10.9024Z" fill="white"/>
</svg>`,
        onClick: () => {
          player.play();
        },
        additionalClassname: 'custom-paused-button',
        index: 1,
        buttonName: 'customPausedButton',
      });

      // custom button for play
      createCustomButton({
        player,
        innerHTML: ` <svg
  width="20" height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z"
        fill="currentColor"
      />
      <path
        d="M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z"
        fill="currentColor"
      />
    </svg>`,
        onClick: () => {
          player.pause();
        },
        additionalClassname: 'custom-play-button',
        index: 1,
        buttonName: 'customPlayButton',
      });

      // custom button for playback
      createCustomButton({
        player,
        innerHTML: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.00065 3.33203L7.26472 2.30176C6.99072 1.9181 6.85365 1.72628 6.94018 1.5481C7.02672 1.36992 7.24658 1.35972 7.68638 1.33931C7.79052 1.33448 7.89532 1.33203 8.00065 1.33203C11.6825 1.33203 14.6673 4.3168 14.6673 7.9987C14.6673 11.6806 11.6825 14.6654 8.00065 14.6654C4.31875 14.6654 1.33398 11.6806 1.33398 7.9987C1.33398 5.8176 2.38139 3.88115 4.00065 2.66488" stroke="white" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M5.32812 7.33441C5.68012 7.05441 6.00013 6.5927 6.20013 6.67841C6.40013 6.76415 6.33613 7.04641 6.33613 7.48641C6.33613 7.92641 6.33613 9.78821 6.33613 10.6704" stroke="white" stroke-linecap="round"/>
<path d="M10.6681 8.39925C10.6681 7.47925 10.7121 7.23125 10.5361 6.93525C10.3601 6.63925 9.92012 6.66485 9.48012 6.66485C9.04012 6.66485 8.72013 6.63925 8.50813 6.87925C8.24813 7.15925 8.36013 7.67925 8.32812 8.39925C8.40013 9.35925 8.20412 10.1192 8.50412 10.4392C8.72012 10.7032 9.10353 10.6632 9.56013 10.6712C10.0134 10.6657 10.2881 10.6872 10.5121 10.4312C10.7601 10.2072 10.6401 9.31925 10.6681 8.39925Z" stroke="white" stroke-linecap="round"/>
</svg>`,
        onClick: () => {
          player.currentTime(player.currentTime() - 10);
        },
        additionalClassname: 'custom-playback-button',
        index: 0,
        buttonName: 'customPlaybackButton',
      });

      // custom button for playforward
      createCustomButton({
        player,
        innerHTML: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.00065 3.33203L8.73658 2.30176C9.01058 1.9181 9.14765 1.72628 9.06112 1.5481C8.97458 1.36992 8.75472 1.35972 8.31492 1.33931C8.21078 1.33448 8.10598 1.33203 8.00065 1.33203C4.31878 1.33203 1.33398 4.3168 1.33398 7.9987C1.33398 11.6806 4.31878 14.6654 8.00065 14.6654C11.6826 14.6654 14.6673 11.6806 14.6673 7.9987C14.6673 5.8176 13.6199 3.88115 12.0007 2.66488" stroke="white" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M5.32812 7.33441C5.68012 7.05441 6.00013 6.5927 6.20013 6.67841C6.40013 6.76415 6.33613 7.04641 6.33613 7.48641C6.33613 7.92641 6.33613 9.78821 6.33613 10.6704" stroke="white" stroke-linecap="round"/>
<path d="M10.6681 8.39925C10.6681 7.47925 10.7121 7.23125 10.5361 6.93525C10.3601 6.63925 9.92012 6.66485 9.48012 6.66485C9.04012 6.66485 8.72013 6.63925 8.50813 6.87925C8.24813 7.15925 8.36013 7.67925 8.32812 8.39925C8.40013 9.35925 8.20412 10.1192 8.50412 10.4392C8.72012 10.7032 9.10353 10.6632 9.56013 10.6712C10.0134 10.6657 10.2881 10.6872 10.5121 10.4312C10.7601 10.2072 10.6401 9.31925 10.6681 8.39925Z" stroke="white" stroke-linecap="round"/>
</svg>`,
        onClick: () => {
          player.currentTime(player.currentTime() + 10);
        },
        additionalClassname: 'custom-playforward-button',
        index: 4,
        buttonName: 'customPlayforwardButton',
      });

      playerRef.current = player;
    }
  }, [options, onReady]);

  const removeAllTracks = (player: any) => {
    const existingTracks = player.textTracks();
    for (let i = existingTracks.length - 1; i >= 0; i--) {
      const track = existingTracks[i];
      player.removeRemoteTextTrack(track); // Removes the track from the player
    }
  };

  const trackExists = (player: any, language: string) => {
    const existingTracks = player.textTracks(); // Get all tracks in the player

    for (let i = 0; i < existingTracks.length; i++) {
      if (existingTracks[i].label === language) {
        // Check if the language matches
        return true;
      }
    }
    return false;
  };

  useEffect(() => {
    const player = playerRef.current;

    removeAllTracks(player);

    player.ready(() => {
      if (player && options.tracks.length !== 0) {
        options.tracks.forEach((track) => {
          if (!trackExists(player, track.label)) {
            player.addRemoteTextTrack(track);
          }
        });

        const captionsButton = player.controlBar.getChild('SubsCapsButton');

        const settingsButton = captionsButton.items[0].el().lastElementChild;

        if (settingsButton) {
          settingsButton.innerHTML = `<div
            style="display: flex; justify-content: space-between; width: 100%;">
      <div>CC</div>
      <div><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.6587 5.5707L12.4119 5.1424C12.2253 4.81848 12.132 4.65653 11.9732 4.59194C11.8144 4.52736 11.6348 4.57832 11.2756 4.68024L10.6655 4.85209C10.4362 4.90497 10.1956 4.87497 9.9863 4.7674L9.81785 4.67021C9.6383 4.55522 9.5002 4.38567 9.42375 4.18637L9.2568 3.68768C9.147 3.35767 9.0921 3.19267 8.9614 3.09829C8.83075 3.00391 8.65715 3.00391 8.30995 3.00391H7.75255C7.4054 3.00391 7.2318 3.00391 7.1011 3.09829C6.97042 3.19267 6.91553 3.35767 6.80574 3.68768L6.63876 4.18637C6.56232 4.38567 6.42422 4.55522 6.24468 4.67021L6.07624 4.7674C5.86687 4.87497 5.62629 4.90497 5.39699 4.85209L4.78687 4.68024C4.4277 4.57832 4.24812 4.52736 4.08933 4.59194C3.93054 4.65653 3.83722 4.81848 3.65057 5.1424L3.40378 5.5707C3.22883 5.87432 3.14135 6.02614 3.15833 6.18775C3.1753 6.34936 3.29241 6.47959 3.52663 6.74006L4.04215 7.3164C4.16815 7.4759 4.2576 7.7539 4.2576 8.00385C4.2576 8.2539 4.16818 8.5318 4.04216 8.69135L3.52663 9.2677C3.29241 9.5282 3.17531 9.6584 3.15833 9.82005C3.14135 9.98165 3.22883 10.1335 3.40378 10.4371L3.65057 10.8654C3.83721 11.1893 3.93054 11.3513 4.08933 11.4158C4.24812 11.4804 4.42771 11.4295 4.78688 11.3275L5.39697 11.1557C5.62631 11.1028 5.86693 11.1328 6.07633 11.2404L6.24475 11.3376C6.42425 11.4526 6.56232 11.6221 6.63875 11.8214L6.80574 12.3202C6.91553 12.6502 6.97042 12.8152 7.1011 12.9096C7.2318 13.0039 7.4054 13.0039 7.75255 13.0039H8.30995C8.65715 13.0039 8.83075 13.0039 8.9614 12.9096C9.0921 12.8152 9.147 12.6502 9.2568 12.3202L9.4238 11.8214C9.5002 11.6221 9.63825 11.4526 9.8178 11.3376L9.9862 11.2404C10.1956 11.1328 10.4362 11.1028 10.6655 11.1557L11.2756 11.3275C11.6348 11.4295 11.8144 11.4804 11.9732 11.4158C12.132 11.3513 12.2253 11.1893 12.4119 10.8654L12.6587 10.4371C12.8337 10.1335 12.9211 9.98165 12.9042 9.82005C12.8872 9.6584 12.7701 9.5282 12.5359 9.2677L12.0203 8.69135C11.8943 8.5318 11.8049 8.2539 11.8049 8.00385C11.8049 7.7539 11.8944 7.4759 12.0203 7.3164L12.5359 6.74006C12.7701 6.47959 12.8872 6.34936 12.9042 6.18775C12.9211 6.02614 12.8337 5.87432 12.6587 5.5707Z" stroke="#01010B" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M9.75975 8C9.75975 8.9665 8.97625 9.75 8.00975 9.75C7.04325 9.75 6.25977 8.9665 6.25977 8C6.25977 7.0335 7.04325 6.25 8.00975 6.25C8.97625 6.25 9.75975 7.0335 9.75975 8Z" stroke="#01010B" stroke-width="1.5"/>
    </svg></div>
  
    </div>`;
        }
      }
    });
  }, [options.tracks]);

  useEffect(() => {
    const player = playerRef.current;

    if (player && options.sources.length !== 0) {
      player.src({
        src: options.sources[0].src,
        type: options.sources[0].type,
      });
    }
  }, [options.sources[0].src]);

  // Dispose the Video.js player when the functional component unmounts
  useEffect(() => {
    const player = playerRef.current;

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
        cancelAnimationFrame(animationFrameId.current!);
      }
    };
  }, []);

  return (
    <div data-vjs-player className="size-full">
      <div ref={videoRef} className="video-container size-full rounded-lg" />

      {/* Render audio visualizer in PiP overlay for audio files */}
      {pipOverlayContainer &&
        uploadFileTypeChecker(videoDetails?.transcription_name!) === 'audio' &&
        isInPiP &&
        createPortal(
          <AudioVisualizer3D className="pointer-events-none absolute inset-0" />,
          pipOverlayContainer,
        )}

      {/* Render audio visualizer in fullscreen overlay for audio files */}
      {fullscreenOverlayContainer &&
        uploadFileTypeChecker(videoDetails?.transcription_name!) === 'audio' &&
        isFullscreen &&
        createPortal(
          <AudioVisualizer3D className="pointer-events-none absolute inset-0" />,
          fullscreenOverlayContainer,
        )}
    </div>
  );
};

export default memo(VideoPlayer);
