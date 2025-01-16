import { useAxios } from '@/hooks/useAxios';
import { ITranscribeSchemaResponseSchema } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

/**
 * Provides services to fetch user video information.
 *
 * @returns {Object} An object containing userVideoInfo and getUserVideoInfo functions.
 */
const userVideoInfoService = () => {
  const { GET } = useAxios();

  const { setVideoDetails } = transcribeStore(['setVideoDetails']);

  /**
   * Fetches video information based on the provided payload.
   *
   * @param {any} payload - The payload containing video information.
   * @returns {Promise<any>} The response data from the API.
   */
  const userVideoInfo = async (payload: any) => {
    // const transformedPayload = transformPayload(payload);
    const response = await GET<ITranscribeSchemaResponseSchema>({
      url: SALINA.TRANSCRIBE.GET_INFO,
      params: payload,
    });

    return response.data;
  };

  /**
   * Retrieves user video information and updates the video details in the store.
   *
   * @param {Object} payload - The payload containing the video ID.
   * @param {string} payload._id - The ID of the video to fetch.
   * @returns {Promise<any|null>} The response data or null in case of an error.
   */
  const getUserVideoInfo = async (payload: { _id: string }) => {
    try {
      const response = await userVideoInfo(payload);
      setVideoDetails(response.data[0]);
      return response.data;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  return {
    userVideoInfo,
    getUserVideoInfo,
  };
};

export default userVideoInfoService;
