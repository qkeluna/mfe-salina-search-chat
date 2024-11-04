import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { AUTH } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const updateUserDetailService = () => {
  const updateUserDetails = async (payload?: Partial<UserData>) => {
    const imageFile = payload?.profile_image;

    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);
    data.append('profile_image', imageFile);

    // console.log(data, imageFile);

    const response = await POST({
      url: AUTH.UPDATE,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  };

  return {
    updateUserDetails,
  };
};
