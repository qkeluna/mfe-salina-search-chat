/* eslint-disable consistent-return */
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface AudioWaveformProps {
  mediaRecorder?: MediaRecorder | null;
  isRecording: boolean;
  className?: string;
  width?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  barColor?: string;
}

const AudioWaveform = ({
  mediaRecorder,
  isRecording,
  className,
  width = 200,
  height = 36,
  barWidth = 2,
  gap = 1,
  barColor = '#32D291',
}: AudioWaveformProps) => {
  const [audioData, setAudioData] = useState<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();
  const dataArrayRef = useRef<Uint8Array>();

  const barCount = Math.floor(width / (barWidth + gap));

  useEffect(() => {
    if (!isRecording || !mediaRecorder || mediaRecorder.state !== 'recording') {
      // Clean up and reset
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close();
      }
      setAudioData(Array(barCount).fill(0));
      return;
    }

    // Set up audio analysis
    const setupAudioAnalysis = async () => {
      try {
        // Get the audio stream from the mediaRecorder
        const { stream } = mediaRecorder;

        const audioContext = new (window.AudioContext ||
          (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();

        // Configure analyser for better visualization
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.6; // Smoother transitions
        analyser.minDecibels = -90;
        analyser.maxDecibels = -10;

        source.connect(analyser);
        analyserRef.current = analyser;
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

        const animate = () => {
          if (!analyserRef.current || !dataArrayRef.current || !isRecording)
            return;

          // @ts-ignore - TypeScript false positive with Uint8Array types
          analyserRef.current.getByteFrequencyData(dataArrayRef.current);

          // Process the frequency data to create natural-looking bars
          const newAudioData: number[] = [];
          const binSize = Math.floor(dataArrayRef.current.length / barCount);

          for (let i = 0; i < barCount; i += 1) {
            const start = i * binSize;
            const end = start + binSize;
            let sum = 0;

            // Average the frequency data for each bar
            for (
              let j = start;
              j < end && j < dataArrayRef.current.length;
              j += 1
            ) {
              sum += dataArrayRef.current[j];
            }

            let average = sum / binSize;

            // Apply frequency-based weighting to create more natural visualization
            // Lower frequencies (first bars) get less emphasis, higher frequencies get more
            const frequencyWeight = Math.min(1, (i / barCount) * 2 + 0.3);
            average *= frequencyWeight;

            // Normalize to 0-1 range with more aggressive scaling for better visual effect
            const normalized = Math.min(1, (average / 255) * 3.5);

            // Set a smaller minimum height for more dynamic range
            const minHeight = 0.05;
            const finalValue = Math.max(minHeight, normalized);

            newAudioData.push(finalValue);
          }

          setAudioData(newAudioData);
          animationFrameRef.current = requestAnimationFrame(animate);
        };

        animate();
      } catch (error) {
        console.error('Error setting up audio analysis:', error);
        setAudioData(Array(barCount).fill(0.2)); // Fallback to slightly more visible bars
      }
    };

    setupAudioAnalysis();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close();
      }
    };
  }, [isRecording, mediaRecorder, barCount]);

  // Placeholder if not recording or no mediaRecorder
  if (!isRecording || !mediaRecorder) {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <div
          className="flex items-center gap-1 rounded-lg"
          style={{ width: `${width}px`, height: `${height}px` }}
        >
          {Array.from({ length: barCount }, (_, index) => (
            <motion.div
              key={`static-bar-${index}`}
              className="rounded-full"
              initial={{ opacity: 0, scaleY: 0.1 }}
              animate={{ opacity: 0.3, scaleY: 1 }}
              transition={{
                duration: 0.3,
                delay: index * 0.03,
                ease: [0.4, 0, 0.2, 1],
              }}
              style={{
                width: `${barWidth}px`,
                height: '8px',
                backgroundColor: barColor,
                transformOrigin: 'bottom',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div
        className="flex items-center gap-0 rounded-lg"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          gap: `${gap}px`,
        }}
      >
        {audioData.map((value, index) => {
          const barHeight = Math.max(3, value * (height - 2));
          const id = `audio-bar-${barCount}-${index}`;

          return (
            <motion.div
              key={id}
              className="rounded-full"
              initial={{
                height: 3,
                opacity: 0.3,
                scaleY: 0.1,
              }}
              animate={{
                height: barHeight,
                opacity: 1,
                scaleY: 1,
              }}
              transition={{
                height: {
                  duration: 0.15,
                  ease: [0.4, 0, 0.2, 1],
                },
                opacity: {
                  duration: 0.2,
                  delay: index * 0.02,
                },
                scaleY: {
                  duration: 0.1,
                  ease: 'easeOut',
                },
              }}
              style={{
                width: `${barWidth}px`,
                backgroundColor: barColor,
                transformOrigin: 'bottom',
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export default AudioWaveform;
