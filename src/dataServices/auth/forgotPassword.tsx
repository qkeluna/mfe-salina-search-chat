import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IChangePassword, IForgotPassword } from '@/lib/typings/IAuth';
import { IResponse } from '@/lib/typings/ICommon';
import { AUTH } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export const forgotPasswordService = () => {
  const forgotPassword = async (payload: IForgotPassword) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST<IResponse>({
      url: AUTH.FORGOT_PASSWORD,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const changePassword = async (payload: IChangePassword) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST<IResponse>({
      url: AUTH.CHANGE_PASSWORD,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    forgotPassword,
    changePassword,
  };
};
