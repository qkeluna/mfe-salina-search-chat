import { useAxios } from '@/hooks/useAxios';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { transformPayload } from '@/lib/transformPayload';
import { IPDFMarkdownGetResponse } from '@/lib/typings/ISalina';
import { MarkdownText } from '@/zustand/stores/mainStore';

const { GET, POST } = useAxios();

type PDFMarkdownPayload = {
  file_id: string;
  page_number: number;
  paragraphs_per_page: number;
  uploaded_by: string;
};

type PDFMarkdownUpdatePayload = {
  _id: string;
  object_id: number;
  edited_sentences: MarkdownText;
  uploaded_by: string;
};

const getUserTranslateService = () => {
  const getUserTranslate = async (payload: any) => {
    const transformedPayload = transformPayload(payload);
    // console.log(transformedPayload);
    const response = await GET<any>({
      url: SALINA.TRANSCRIBE.TRANSLATE.GET,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const getPDFMarkdown = async (payload: PDFMarkdownPayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IPDFMarkdownGetResponse>({
      url: BEBOT.DOCUMENT.ORIGINAL_MARKDOWN.ORIGINAL_DOCUMENT_PAGINATED,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const updatePDFMarkdown = async (payload: PDFMarkdownUpdatePayload) => {
    const transformedPayload = transformPayload(payload);

    const response = await POST<any>({
      url: BEBOT.DOCUMENT.ORIGINAL_MARKDOWN.UPDATE_DOCUMENT,
      data: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  return {
    getUserTranslate,
    getPDFMarkdown,
    updatePDFMarkdown,
  };
};

export default getUserTranslateService;
