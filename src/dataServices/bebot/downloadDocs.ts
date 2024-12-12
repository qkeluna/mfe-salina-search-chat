import { useAxios } from '@/hooks/useAxios';
import {
  IDownloadDocsAsDocxRequestPayload,
  IDownloadDocsAsDocxResponsePayload,
  IDownloadDocsAsPDFRequestPayload,
  IDownloadDocsAsPDFResponsePayload,
  IDownloadDocsAsTxtRequestPayload,
  IDownloadDocsAsTxtResponsePayload,
} from '@/lib/typings/IBebotDownload';
import { BEBOT } from '@/shared/endpoints/endpoints';

const { GET } = useAxios();

export const useDownloadDocsService = () => {
  const downloadTranslatedAsPDF = async (
    payload: IDownloadDocsAsPDFRequestPayload,
  ) => {
    const response = await GET<IDownloadDocsAsPDFResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_PDF,
      params: payload,
      responseType: 'blob',
    });

    return response.data;
  };

  const downloadTranslatedAsTxt = async (
    payload: IDownloadDocsAsTxtRequestPayload,
  ) => {
    const response = await GET<IDownloadDocsAsTxtResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_TEXT,
      params: payload,
    });

    return response.data;
  };

  const downloadTranslatedAsDocx = async (
    payload: IDownloadDocsAsDocxRequestPayload,
  ) => {
    const response = await GET<IDownloadDocsAsDocxResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_DOC,
      params: payload,
      responseType: 'blob',
    });

    return response.data;
  };

  return {
    downloadTranslatedAsPDF,
    downloadTranslatedAsTxt,
    downloadTranslatedAsDocx,
  };
};
