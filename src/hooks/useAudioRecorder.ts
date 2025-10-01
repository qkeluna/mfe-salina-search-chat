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
}: {
  onTranscriptionComplete?: (text: string) => void;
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
      const pollingResponse = await axios.get(pollingEndpoint, { headers });
      const transcriptionResult = pollingResponse.data;

      if (transcriptionResult.status === 'completed') {
        setTranscription(transcriptionResult.text);

        if (onTranscriptionComplete) {
          onTranscriptionComplete(transcriptionResult.text);
        }
        setIsSTTLoading(false);
        return;
      } else if (transcriptionResult.status === 'error') {
        throw new Error(`Transcription failed: ${transcriptionResult.error}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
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
