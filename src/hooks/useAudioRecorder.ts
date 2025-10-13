/* eslint-disable no-constant-condition */
/* eslint-disable no-promise-executor-return */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-useless-return */
/* eslint-disable import/extensions */
/* eslint-disable prefer-template */
/* eslint-disable no-else-return */
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import axios from 'axios';
import { useRef, useState } from 'react';

// API Configuration
const baseUrl = 'https://api.assemblyai.com/v2';
const headers = {
  authorization: CONFIG.ASSEMBLYAI_API_KEY,
};

/**
 * Custom hook for handling audio recording and transcription using AssemblyAI
 * Provides functionality to record audio, convert it to text, and manage recording states
 */
export const useAudioRecorder = ({
  onTranscriptionComplete,
  setIsMicActive,
}: {
  onTranscriptionComplete?: (text: string) => void;
  setIsMicActive?: (isActive: boolean) => void;
} = {}) => {
  // State Management
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );
  const [isAudioRecording, setIsAudioRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isSTTLoading, setIsSTTLoading] = useState(false);
  const isCancelledRef = useRef(false);

  /**
   * Handles the transcription process with AssemblyAI
   * @param audioBlob - The recorded audio blob to transcribe
   */
  const handleTranscription = async (audioBlob: Blob) => {
    try {
      // Upload audio file to AssemblyAI
      const uploadResponse = await axios.post(`${baseUrl}/upload`, audioBlob, {
        headers,
      });
      const uploadUrl = uploadResponse.data.upload_url;

      // Initialize transcription
      const response = await axios.post(
        `${baseUrl}/transcript`,
        { audio_url: uploadUrl },
        { headers },
      );

      // Poll for transcription results
      const transcriptId = response.data.id;
      const pollingEndpoint = `${baseUrl}/transcript/${transcriptId}`;

      while (true) {
        if (isCancelledRef.current) {
          setIsSTTLoading(false);
          setIsMicActive?.(false);
          return;
        }

        const pollingResponse = await axios.get(pollingEndpoint, { headers });
        const transcriptionResult = pollingResponse.data;

        if (transcriptionResult.status === 'completed') {
          setTranscription(transcriptionResult.text);

          if (onTranscriptionComplete) {
            onTranscriptionComplete(transcriptionResult.text);
          }
          setIsSTTLoading(false);
          setIsMicActive?.(false);
          return;
        } else if (transcriptionResult.status === 'error') {
          throw new Error(`Transcription failed: ${transcriptionResult.error}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    } catch (error) {
      isCancelledRef.current = true;
      setIsSTTLoading(false);
      setIsAudioRecording(false);
      setIsMicActive?.(false);

      const errorMessage = axios.isAxiosError(error)
        ? `Transcription service error: ${error.response?.data?.error || error.message}`
        : `Transcription failed: ${error instanceof Error ? error.message : 'Unknown error'}`;

      toast({
        variant: 'destructive',
        title: 'Transcription Failed',
        description: errorMessage,
        duration: 3000,
      });

      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }

      throw error;
    }
  };

  /**
   * Initializes and starts the audio recording
   */
  const handleRecord = async () => {
    setTranscription('');
    isCancelledRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const recorder = new MediaRecorder(stream);
      let audioChunks: BlobPart[] = [];

      // Handle incoming audio data
      recorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      });

      // Handle recording stop
      recorder.addEventListener('stop', async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });

        // Optional: Download functionality
        // const downloadLink = document.createElement('a');
        // downloadLink.href = recordedUrl;
        // downloadLink.download = `recording_${new Date().toISOString()}.webm`;
        // document.body.appendChild(downloadLink);
        // downloadLink.click();
        // document.body.removeChild(downloadLink);

        // Stop all tracks in the stream to release microphone
        stream.getTracks().forEach((track) => track.stop());

        // Only process transcription if not cancelled
        if (!isCancelledRef.current) {
          await handleTranscription(audioBlob);
        } else {
          setIsSTTLoading(false);
          setIsMicActive?.(false);
        }

        audioChunks = []; // Reset for next recording
      });

      setMediaRecorder(recorder);
      if (!isAudioRecording && recorder) {
        recorder.start(1000);
        setIsAudioRecording(true);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Microphone Access Denied',
        description: 'Please allow microphone access to continue.',
      });
    }
  };

  // Stops audio recording
  const handleStopRecord = () => {
    if (isAudioRecording && mediaRecorder) {
      isCancelledRef.current = false;
      mediaRecorder.stop();
      setIsAudioRecording(false);
      setIsSTTLoading(true);
    }
  };

  // Cancels recording process
  const handleCancelRecord = () => {
    if (mediaRecorder) {
      isCancelledRef.current = true;
      mediaRecorder.stop();
      setIsAudioRecording(false);
      setIsMicActive?.(false);
    }
  };

  return {
    isAudioRecording,
    isSTTLoading,
    transcription,
    mediaRecorder,
    handleRecord,
    handleStopRecord,
    handleCancelRecord,
    setTranscription,
  };
};
