import Icon from '@/assets/icons/Icon';
import { userVideoInfoService } from '@/dataServices/salina';
import {
  getVttLink,
  IGetVttLinkRequestPayload,
} from '@/dataServices/salina/new-workflow/vttFileService';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export type Track = {
  default?: boolean;
  kind: string;
  label: string;
  src: string;
  srclang: string;
};

/**
 * Fetches video options based on the provided URL and search parameters.
 * Retrieves VTT links for captions and sets up video player options.
 *
 * @param {Object} params - The parameters for the hook.
 * @param {string} params.url - The URL of the video to be played.
 */
export default function useVideojsOption({ url }: { url: string }) {
  const [searchParams] = useSearchParams();

  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const translationServiceFromParams = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');

  const { getUserVideoInfo } = userVideoInfoService();

  const { videoDetails } = transcribeStore(['videoDetails']);
  const { status } = useVideoStore(['status']);
  const { showTranslatedCloseCaption, translationTargetLanguage } =
    useTranslatedStore([
      'showTranslatedCloseCaption',
      'translationTargetLanguage',
    ]);

  const [vttLink, setVttLink] = useState({
    original: '',
    translated: '',
  });

  /**
   * Fetches VTT links for captions based on the provided payload.
   * Updates the state with original and translated VTT links.
   *
   * @param {IGetVttLinkRequestPayload} payload - The payload containing parameters for fetching VTT links.
   */
  const handleGetVttLink = async (payload: IGetVttLinkRequestPayload) => {
    try {
      const response = await getVttLink(payload);

      setVttLink({
        original: response.original,
        translated: response.translated,
      });
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Generates video player options based on current state and parameters.
   * Returns an object containing configuration for the video player.
   */
  const videoOptions = useMemo(() => {
    return {
      autoplay: false,
      controls: true,
      fluid: true,
      enableSmoothSeeking: true,
      experimentalSvgIcons: true,

      icons: {
        play: {
          filled: <Icon.PlayIcon className="w-[2rem]" />,
        },
      },

      enableDocumentPictureInPicture: true,
      responsive: true,
      preload: 'auto',
      crossOrigin: 'anonymous',

      controlBar: {
        volumePanel: {
          inline: false,
        },
        timeDivider: true,
        currentTimeDisplay: true,
        durationDisplay: true,
        remainingTimeDisplay: false,

        chaptersButton: true,
        playToggle: false,
        pictureInPictureToggle: true,
      },
      language: 'english',
      userActions: {
        hotkeys: true,
      },

      sources: [
        {
          src: url || '', // Replace with your video URL
          type: 'video/mp4',
        },
      ],

      tracks: [
        vttLink.original && {
          kind: 'captions',
          src: vttLink.original,
          srclang: '',
          label: videoDetails?.transcribe_language,
          default: true,
        },
        vttLink.translated && {
          kind: 'captions',
          src: vttLink.translated,
          srclang: translationLanguageFromParams || '',
          label: translationTargetLanguage.label,
        },
      ].filter(Boolean) as Track[],
    };
  }, [
    url,
    vttLink,
    videoDetails,
    translationLanguageFromParams,
    translationTargetLanguage,
  ]);

  /**
   * Fetches user video information and VTT links synchronously based on parameters.
   * Calls handleGetVttLink with the appropriate payload if conditions are met.
   */
  const handleFetchSynchronously = async () => {
    if (processIdFromParams && status === 'complete') {
      await getUserVideoInfo({ _id: processIdFromParams });

      handleGetVttLink({
        process_id: processIdFromParams!,
        ...(translationLanguageFromParams &&
          showTranslatedCloseCaption.length && {
            target_language: translationLanguageFromParams,
          }),
        ...(translationServiceFromParams &&
          showTranslatedCloseCaption.length && {
            translation_model: translationServiceFromParams,
          }),
      });
    }
  };

  useEffect(() => {
    handleFetchSynchronously();
  }, [processIdFromParams, status, showTranslatedCloseCaption]);

  return videoOptions;
}
