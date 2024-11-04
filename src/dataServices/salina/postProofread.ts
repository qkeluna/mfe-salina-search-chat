import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

const postProofread = () => {
  const updateProofread = async (payload: any) => {
    const transformedPayload = transformPayload(payload);

    const formData = new FormData();
    formData.append('token', transformedPayload);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.UPDATE_PROOFREAD,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
    // return console.log(transformedPayload);
  };

  //   const removeTranscribeTag = async (payload: any) => {
  //     const transformedPayload = transformPayload(payload);

  //     const response = await POST<any>({
  //       url: SALINA.TRANSCRIBE.TAGS.REMOVE,
  //       params: {
  //         token: transformedPayload,
  //       },
  //     });

  //     return response;
  //   };
  return {
    updateProofread,
    // removeTranscribeTag,
  };
};

export default postProofread;
