import { useAxios } from '@/hooks/useAxios';
// import { transformPayload } from '@/lib/transformPayload';
import { IRegister } from '@/lib/typings/IAuth';
import { IResponse } from '@/lib/typings/ICommon';
import { AUTH } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const registerService = async (payload?: IRegister) => {
  // const transformedPayload = transformPayload(payload);

  // const data = new FormData();
  // data.append('token', transformedPayload);

  const response = await POST<IResponse>({
    url: AUTH.REGISTER,
    data: payload,
    // @ts-ignore
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response?.data;
};
