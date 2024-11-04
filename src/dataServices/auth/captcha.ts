import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { ICaptchaRequest } from '@/lib/typings/IAuth';
import { AUTH } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const captchaService = () => {
  const captcha = async (payload?: ICaptchaRequest) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST<any>({
      url: AUTH.CAPTCHA,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  };

  return {
    captcha,
  };
};
