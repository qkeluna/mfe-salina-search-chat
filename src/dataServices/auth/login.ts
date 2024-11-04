// import { transformPayload } from '@/lib/transformPayload';
import { useAxios } from '@/hooks/useAxios';
import { ILogin, ILoginResponse } from '@/lib/typings/IAuth';
import { AUTH } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const loginService = async (payload?: ILogin) => {
  // const transformedPayload = transformPayload(payload);

  // const data = new FormData();
  // data.append('token', transformedPayload);

  const response = await POST<ILoginResponse>({
    url: AUTH.LOGIN,
    data: payload,
    // @ts-ignore
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response?.data;
};
