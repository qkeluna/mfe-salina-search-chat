/* eslint-disable @typescript-eslint/return-await */
import {
  IProgressiveTranscription,
  IVideo,
  IVideoDataDB,
  IVideoTranscriptionDB,
  IWaveform,
} from '@/zustand/stores/videoStore';
import localforagemain from 'localforage';

async function persistVideoData(
  stname: string,
  processId: string,
  videodata: IVideo,
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: stname });
  return await localforage.setItem(processId, videodata).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

async function getVideoData(stname: string, processId: string) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: stname });
  return await localforage.getItem(processId).then((value: any) => {
    return value as IVideo;
  });
}

async function getVideoTranslations(
  processId: string,
  service: string | 'all',
  language: string | 'all',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'files' });
  // localforage.config({ storeName: "translations" });
  return await localforage.getItem(processId).then((v: any) => {
    const value = v as any;
    if (value) {
      if (service !== 'all') {
        const translationsObject = value.translations || {};
        const filteredService = translationsObject[service];

        if (filteredService) {
          if (language !== 'all') {
            const filteredLanguage = filteredService[language];

            if (filteredLanguage) {
              return filteredLanguage;
            }

            return null;
          }

          return filteredService;
        }

        return null;
      }

      return value.translations || {};
    }

    return null;
  });
}

async function persistVideoTranslation(
  processId: string,
  service: string,
  language: string,
  translation: any[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'files' });
  // localforage.config({ storeName: "translations" });
  const savedTranslationServices =
    (await getVideoTranslations(processId, 'all', 'all')) || {};
  const savedTranslationsUnderService =
    (await getVideoTranslations(processId, service, 'all')) || {};

  const finalTranslationCompilation = savedTranslationsUnderService;
  finalTranslationCompilation[language] = translation;

  const finalServiceCompilation = savedTranslationServices;
  finalServiceCompilation.translations = {};
  finalServiceCompilation.translations[service] = finalTranslationCompilation;

  const finalVideoData = await getVideoData('files', processId);
  const finalVideoTranslations = finalVideoData.translations || {};
  finalVideoData.translations = {
    ...finalVideoTranslations,
    ...finalServiceCompilation.translations,
  };

  return await localforage.setItem(processId, finalVideoData).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

// NEW WORKFLOW

const getVideoDataIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'metadata' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

const persistVideoDataIDB = async (
  processId: string,
  videodata: IVideoDataDB,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'metadata' });
  return await localforage.setItem(processId, videodata).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

const getVideoBase64IDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'videos' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

const persistVideoBase64IDB = async (
  processId: string,
  video_base64: string | ArrayBuffer | Blob,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'videos' });
  return await localforage.setItem(processId, video_base64).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

const getAudioBase64IDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'audios' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

const persistAudioBase64IDB = async (
  processId: string,
  audio_base64: string | ArrayBuffer | Blob,
) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'audios' });
  return await localforage.setItem(processId, audio_base64).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

const getWaveFormIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'waveforms' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

const persistWaveFormIDB = async (processId: string, waveform: IWaveform) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'waveforms' });
  return await localforage.setItem(processId, waveform).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
};

async function getVideoTranslationsIDB(
  processId: string,
  service: string | 'all',
  language: string | 'all',
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'translations' });
  return await localforage.getItem(processId).then((v: any) => {
    const value = v as any;
    if (value) {
      if (service !== 'all') {
        const translationsObject = value || {};
        const filteredService = translationsObject.translations[service];

        if (filteredService) {
          if (language !== 'all') {
            const filteredLanguage = filteredService[language];

            if (filteredLanguage) {
              return filteredLanguage;
            }

            return null;
          }

          return filteredService;
        }

        return null;
      }

      return value || {};
    }

    return null;
  });
}

async function persistVideoTranslationIDB(
  processId: string,
  service: string,
  language: string,
  translation: any[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'translations' });
  const savedTranslationServices =
    (await getVideoTranslationsIDB(processId, 'all', 'all')) || {};
  const savedTranslationsUnderService =
    (await getVideoTranslationsIDB(processId, service, 'all')) || {};

  const finalTranslationCompilation = await savedTranslationsUnderService;
  finalTranslationCompilation[language] = translation;

  const finalServiceCompilation = await savedTranslationServices;
  finalServiceCompilation.translations = {};
  finalServiceCompilation.translations[service] =
    await finalTranslationCompilation;

  return await localforage
    .setItem(processId, await finalServiceCompilation)
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

const getVideoTranscriptIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'transcriptions' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

async function persistVideoTranscriptIDB(
  processId: string,
  isComplete: boolean | null,
  currentPage: number,
  transcript: IProgressiveTranscription[],
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'transcriptions' });
  const currentVideoTranscript: IVideoTranscriptionDB =
    await getVideoTranscriptIDB(processId);
  return await localforage
    .setItem(processId, {
      isComplete:
        isComplete !== null ? isComplete : currentVideoTranscript.isComplete,
      numberpagescached: currentPage,
      data: transcript,
    })
    .then(async () => {
      return await localforage.getItem(processId).then((value: any) => {
        return value;
      });
    });
}

const getVideoSummaryIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'summaries' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

async function persistVideoSummaryIDB(
  processId: string,
  video_summary: string,
) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'summaries' });
  return await localforage.setItem(processId, video_summary).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

const getVideoThumnailIDB = async (processId: string) => {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'thumbnails' });
  return await localforage.getItem(processId).then((value: any) => {
    return value;
  });
};

async function persistVideoThumbnailIDB(processId: string, thumbnail: string) {
  const localforage = localforagemain.createInstance({
    name: 'salina',
  });
  localforage.setDriver(localforage.INDEXEDDB);
  localforage.config({ storeName: 'thumbnails' });
  return await localforage.setItem(processId, thumbnail).then(async () => {
    return await localforage.getItem(processId).then((value: any) => {
      return value;
    });
  });
}

export {
  getVideoData,
  persistVideoData,
  getVideoTranslations,
  persistVideoTranslation,
  persistVideoDataIDB,
  getVideoDataIDB,
  getVideoBase64IDB,
  persistVideoBase64IDB,
  getAudioBase64IDB,
  persistAudioBase64IDB,
  getWaveFormIDB,
  persistWaveFormIDB,
  persistVideoTranslationIDB,
  getVideoTranscriptIDB,
  persistVideoTranscriptIDB,
  getVideoSummaryIDB,
  persistVideoSummaryIDB,
  getVideoTranslationsIDB,
  getVideoThumnailIDB,
  persistVideoThumbnailIDB,
};
