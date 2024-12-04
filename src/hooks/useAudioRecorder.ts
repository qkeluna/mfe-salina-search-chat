/* eslint-disable no-constant-condition */
/* eslint-disable no-promise-executor-return */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-useless-return */
/* eslint-disable import/extensions */
/* eslint-disable prefer-template */
/* eslint-disable no-else-return */
import { useState } from 'react';
import axios from 'axios';
import { CONFIG } from '@/config/config';
import { toast } from '@/components/ui/use-toast';

// Custom hook for handling audio recording and transcription functionality
const useAudioRecorder = () => {
  // AssemblyAI API configuration
  const baseUrl = 'https://api.assemblyai.com/v2';

  const headers = {
    authorization: CONFIG.ASSEMBLYAI_API_KEY,
  };

  // Updated state management
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );
  const [isAudioRecording, setIsAudioRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isSTTLoading, setIsSTTLoading] = useState(false);

  // Initializes the media recorder
  const handleRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      // Move audioChunks inside the function scope
      let audioChunks: BlobPart[] = [];

      recorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      });

      recorder.addEventListener('stop', async () => {
        // Combine all chunks into a single blob
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        // const recordedUrl = URL.createObjectURL(audioBlob);
        // console.log('Recording blob:', audioBlob); // Debug log

        // Optional: Download functionality
        // const downloadLink = document.createElement('a');
        // downloadLink.href = recordedUrl;
        // downloadLink.download = `recording_${new Date().toISOString()}.webm`;
        // document.body.appendChild(downloadLink);
        // downloadLink.click();
        // document.body.removeChild(downloadLink);

        // Upload audio file
        const uploadResponse = await axios.post(
          `${baseUrl}/upload`,
          audioBlob,
          {
            headers,
          },
        );
        const uploadUrl = uploadResponse.data.upload_url;

        const data = {
          audio_url: uploadUrl,
        };

        const url = `${baseUrl}/transcript`;
        const response = await axios.post(url, data, { headers });

        const transcriptId = response.data.id;
        const pollingEndpoint = `${baseUrl}/transcript/${transcriptId}`;

        while (true) {
          const pollingResponse = await axios.get(pollingEndpoint, {
            headers,
          });
          const transcriptionResult = pollingResponse.data;

          if (transcriptionResult.status === 'completed') {
            if (transcriptionResult.text === '') {
              toast({
                variant: 'destructive',
                title: 'No transcription',
                description:
                  'The mic did not hear you clearly. Please try again.',
              });
              setTranscription('');
              setIsSTTLoading(false);
              break;
            } else {
              setTranscription(transcriptionResult.text);
              setIsSTTLoading(false);
              break;
            }
          } else if (transcriptionResult.status === 'error') {
            throw new Error(
              `Transcription failed: ${transcriptionResult.error}`,
            );
          } else {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }

        // Reset audioChunks by creating a new array
        audioChunks = [];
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
      mediaRecorder.stop();
      setIsAudioRecording(false);
      setIsSTTLoading(true);
    }
  };

  return {
    isAudioRecording,
    isSTTLoading,
    transcription,
    handleRecord,
    handleStopRecord,
    setTranscription,
  };
};

export default useAudioRecorder;
