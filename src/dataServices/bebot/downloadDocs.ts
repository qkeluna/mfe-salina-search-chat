import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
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
    const transformedPayload = transformPayload(payload);

    const response = await GET<IDownloadDocsAsPDFResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_PDF,
      params: {
        token: transformedPayload,
      },
      responseType: 'blob',
    });

    return response.data;
  };

  const downloadTranslatedAsTxt = async (
    payload: IDownloadDocsAsTxtRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IDownloadDocsAsTxtResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_TEXT,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const downloadTranslatedAsDocx = async (
    payload: IDownloadDocsAsDocxRequestPayload,
  ) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IDownloadDocsAsDocxResponsePayload>({
      url: BEBOT.DOCUMENT.DOWNLOAD_AS_DOC,
      params: {
        token: transformedPayload,
      },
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
