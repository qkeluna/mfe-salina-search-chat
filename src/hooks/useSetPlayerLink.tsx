import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

type Props = {
  file_name: string;
  audioUrl: string;
  videoUrl: string;
};

/**
 * Sets the player link based on the provided file name and URLs.
 *
 * Determines whether to set the audio or video link based on the file type.
 *
 * @param {Object} params - The parameters for setting the player link.
 * @param {string} params.file_name - The name of the file.
 * @param {string} params.audioUrl - The URL for the audio file.
 * @param {string} params.videoUrl - The URL for the video file.
 */
export const useSetPlayerLink = () => {
  const { setVideoLink } = transcribeStore(['setVideoLink']);

  const setPlayerLink = ({ file_name, audioUrl, videoUrl }: Props) => {
    console.log('file_name', file_name);
    console.log('audioUrl', audioUrl);
    console.log('videoUrl', videoUrl);
    if (file_name) {
      if (uploadFileTypeChecker(file_name) === 'audio') {
        return setVideoLink(audioUrl);
      }
      return setVideoLink(videoUrl);
    }
    return setVideoLink('');
  };

  return { setPlayerLink };
};
