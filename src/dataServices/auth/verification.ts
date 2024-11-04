import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IResendVerify } from '@/lib/typings/IAuth';
import { IResponse, VerifyResponse } from '@/lib/typings/ICommon';
import { AUTH } from '@/shared/endpoints/endpoints';
import { AxiosRequestHeaders } from 'axios';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

export const verificationService = () => {
  const getVerifiedUser = async (token: string) => {
    const response = await GET<IResponse>({
      url: AUTH.VERIFY,
      params: {
        token,
      },
      headers: {} as AxiosRequestHeaders,
    });

    return response.data;
  };

  const verify = (token: string) =>
    useQuery<VerifyResponse, Error>(
      ['verify'],
      () => getVerifiedUser(token || ''),
      {
        enabled: !!token,
        staleTime: Infinity,
      },
    );

  const resendEmailVerification = async (payload?: IResendVerify) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST<any>({
      url: AUTH.RESEND,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  };

  return {
    verify,
    resendEmailVerification,
  };
};
