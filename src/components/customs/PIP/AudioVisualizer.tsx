/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef, useState } from 'react';

interface AudioVisualizerProps {
  isIconOnly?: boolean;
  className?: string;
}

// Global audio context and source to prevent recreation issues
let globalAudioContext: AudioContext | null = null;
let globalAudioSource: MediaElementAudioSourceNode | null = null;
let globalMediaElement: HTMLMediaElement | null = null;

const AudioVisualizer = ({
  className,
  isIconOnly = false,
}: AudioVisualizerProps) => {
  const {
    videoJSPlayerRef,
    isVideoPlaying,
    resetAudioContext,
    setResetAudioContext,
  } = videoPlayerStore([
    'videoJSPlayerRef',
    'isVideoPlaying',
    'resetAudioContext',
    'setResetAudioContext',
  ]);

  const [audioLevels, setAudioLevels] = useState<number[]>([0, 0, 0, 0]);
  const [isInitialized, setIsInitialized] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();

  const analyzeAudio = () => {
    if (!analyserRef.current || !dataArrayRef.current) return;

    analyserRef.current.getByteFrequencyData(dataArrayRef.current);

    // Calculate average levels for different frequency ranges
    const dataArray = dataArrayRef.current;
    const { length } = dataArray;

    // Split frequency data into 4 ranges for 4 circles
    const rangeSize = Math.floor(length / 4);
    const newLevels = [];

    for (let i = 0; i < 4; i += 1) {
      const start = i * rangeSize;
      const end = Math.min(start + rangeSize, length);
      let sum = 0;

      for (let j = start; j < end; j += 1) {
        sum += dataArray[j];
      }

      // Normalize to 0-1 range and apply some scaling for better visual effect
      const average = sum / (end - start);
      const normalized = Math.min(average / 255, 1);
      const scaled = normalized ** 0.7 * 1.2; // Enhance sensitivity
      newLevels.push(Math.min(scaled, 1));
    }

    setAudioLevels(newLevels);

    // Continue animation if playing
    if (isVideoPlaying) {
      animationFrameRef.current = requestAnimationFrame(analyzeAudio);
    }
  };

  const initializeAudioAnalysis = () => {
    if (!videoJSPlayerRef?.el()?.querySelector('audio, video') || isInitialized)
      return;

    try {
      const mediaElement = videoJSPlayerRef
        .el()
        .querySelector('audio, video') as HTMLMediaElement;

      // Check if we need to create a new global context or reuse existing one
      if (
        !globalAudioContext ||
        globalAudioContext.state === 'closed' ||
        globalMediaElement !== mediaElement
      ) {
        // Create new audio context
        globalAudioContext = new (window.AudioContext ||
          (window as any).webkitAudioContext)();

        // Create new source only if media element changed
        if (globalMediaElement !== mediaElement) {
          globalAudioSource =
            globalAudioContext.createMediaElementSource(mediaElement);
          globalMediaElement = mediaElement;

          // Connect source directly to destination to ensure audio playback
          globalAudioSource.connect(globalAudioContext.destination);
        }
      }

      // Use the global context and source
      audioContextRef.current = globalAudioContext;
      sourceRef.current = globalAudioSource;

      // Create a new analyser for this instance
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;

      // Connect source to analyser (but keep the direct connection to destination)
      if (sourceRef.current && analyserRef.current) {
        sourceRef.current.connect(analyserRef.current);
      }

      // Initialize data array
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      setIsInitialized(true);

      // Start analysis if currently playing
      if (isVideoPlaying) {
        analyzeAudio();
      }
    } catch (error) {
      // Audio analysis initialization failed - silently continue
    }
  };

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Only disconnect our analyser, not the global source
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch (error) {
        // Error disconnecting analyser - continue cleanup
      }
    }

    // Reset only our local references, keep global ones intact
    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
    dataArrayRef.current = undefined;
    setIsInitialized(false);
  };

  // Initialize audio analysis when player is ready (regardless of play state)
  useEffect(() => {
    if (videoJSPlayerRef && !isInitialized && !isIconOnly) {
      // Small delay to ensure media element is ready
      const timer = setTimeout(() => {
        initializeAudioAnalysis();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [videoJSPlayerRef, isInitialized, isIconOnly]);

  // Handle play/pause state changes
  useEffect(() => {
    if (isVideoPlaying && isInitialized && analyserRef.current) {
      // Resume audio context if suspended
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      analyzeAudio();
    } else {
      // Cancel animation when paused
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Gradually fade out the levels when paused
      if (!isVideoPlaying) {
        setAudioLevels((prev) => prev.map((level) => level * 0.9));
      }
    }
  }, [isVideoPlaying, isInitialized]);

  // Handle audio context reset when entering/exiting PiP
  useEffect(() => {
    if (resetAudioContext) {
      // Only cleanup our local analyser, not the global audio context
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (error) {
          // Continue cleanup
        }
      }

      // Reset local state
      analyserRef.current = null;
      setIsInitialized(false);
      setResetAudioContext(false);
      // Reinitialize after a short delay
      const timer = setTimeout(() => {
        if (videoJSPlayerRef) {
          initializeAudioAnalysis();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [resetAudioContext]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, []);

  return (
    <div
      className={cn(
        'pointer-events-none relative flex items-center justify-center',
        className,
      )}
    >
      {/* map audio levels to circles from outer to inner */}
      {audioLevels.map((level, index) => {
        const baseSize = 90 - index * 15; // Base sizes: 90, 75, 60, 45
        const animatedSize = baseSize + level * 20; // add up to 20px based on audio level

        const circleStyles = [
          { color: '#C2C2C2', baseOpacity: 0.3 }, // Outermost circle
          { color: '#9B9B9B', baseOpacity: 0.5 }, // Second circle
          { color: '#9A9A9A', baseOpacity: 0.7 }, // Third circle
          { color: '#D9D9D9', baseOpacity: 0.7 },
        ];

        const { color, baseOpacity } = circleStyles[index];
        const dynamicOpacity = baseOpacity + level * 0.2; // dynamic opacity based on audio level

        return (
          <div
            key={`audio-visualizer-${baseSize}`}
            className="absolute rounded-full transition-all duration-75 ease-in-out"
            style={{
              width: `${animatedSize}px`,
              height: `${animatedSize}px`,
              backgroundColor: color,
              opacity: Math.min(dynamicOpacity, 1), // max opacity is 1 (100%)
              transform: `scale(${1 + level * 0.3})`, // scale effect to make the circle bigger when the audio is louder
            }}
          />
        );
      })}

      {/* Center audio icon */}
      <div className="bg-[#D9D9D9]/59 relative z-10 flex size-8 items-center justify-center rounded-full p-1 drop-shadow-[0_0_4px_rgba(0,0,0,0.25)]">
        <svg
          width="49"
          height="33"
          viewBox="0 0 49 33"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M46.9815 14.2507H48.8147V18.4416H46.9815V14.2507ZM43.3692 19.6687H45.2023V13.0237H43.3692V19.6687ZM39.8175 23.1058H41.6507V9.5866H39.8175V23.1058ZM36.4412 25.758H38.2743V7.0581H36.4412V25.7535V25.758ZM32.8266 21.1913H34.6597V11.501H32.8266V21.1913ZM29.1547 28.5237H30.9878V3.75396H29.1489V28.5237H29.1547ZM25.5412 32.0752H27.3743V0.617188H25.5412V32.0752ZM21.9895 27.2186H23.8226V5.47366H21.9895V27.2187V27.2186ZM18.3153 21.0435H20.1484V11.8779H18.3153V21.0435ZM14.7637 18.8585H16.5969V13.8258H14.7637V18.8668V18.8585ZM11.2121 21.551H13.0452V11.1378H11.2121V21.5544V21.551ZM7.71768 26.5919H9.55081V5.50461H7.71779V26.5955L7.71768 26.5919ZM4.16612 23.3703H5.99925V9.14096H4.16612V23.3739V23.3703ZM0.546875 19.6687H2.38V13.0237H0.546875V19.6687Z"
            fill="black"
          />
        </svg>
      </div>
    </div>
  );
};

export default AudioVisualizer;
