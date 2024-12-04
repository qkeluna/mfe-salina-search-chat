/* eslint-disable import/no-cycle */
/* eslint-disable no-alert */
/* eslint-disable no-console */
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import newTokenService from '@/dataServices/auth/newToken';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { IAxios } from '@/lib/typings/IAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import axios, { AxiosResponse } from 'axios'; // AxiosRequestConfig
// import { newTokenService } from '@/dataServices/auth/newToken';

export const useAxios = () => {
  // const { salinaToken, setSalinaToken } = useAuthStore.getState();

  const instance = axios.create({
    baseURL: CONFIG.API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    (request) => {
      const { salinaToken } = useAuthStore.getState();

      // const tokens = localStorage.getItem('unified_salina_user');

      // const accessToken = JSON.parse(tokens as string).state.salinaToken
      //   .access_token;

      if (salinaToken.access_token) {
        request.headers.Authorization = `Bearer ${salinaToken.access_token}`;
      }
      // if (CONFIG.isDevelopment) {
      //   console.log(
      //     `%c ${request?.method} request for ${request.url}\n`,
      //     'color:white;background-color:#fa8c16;padding:5px;border-radius:5px;',
      //     request.data
      //   );
      //   console.log({ params: request.params });
      // }
      return request;
    },
    (error) => {
      // if (CONFIG.isDevelopment) console.log(error);

      return Promise.reject(error);
    },
  );

  instance.interceptors.response.use(
    (response) => {
      // if (CONFIG.isDevelopment) {
      //   console.log(
      //     `%c response from ${response.config.url}\n`,
      //     'color:white;background-color:#1890ff;padding:5px;border-radius:5px;',
      //     response.data
      //   );
      // }

      return response;
    },
    async (error) => {
      if (
        error.response?.status === 401 &&
        (error.response?.data?.error === 'Token expired' ||
          error.response?.data?.error === 'Token not provided' ||
          error.response?.data?.error === 'Token invalid')
      ) {
        // console.log('TOKEN CHECK', error);
        try {
          const newToken = await newTokenService().getNewToken();

          // console.log('PROCEED NEW TOKENS', newToken);

          const { setSalinaToken } = useAuthStore.getState();
          setSalinaToken({
            access_token: newToken.access_token,
            refresh_token: newToken.refresh_token,
          });

          const { salinaToken } = useAuthStore.getState();

          // Clone original request to avoid modifying the original request configuration
          const originalRequest = { ...error.config };

          // Set the new authorization header
          originalRequest.headers.Authorization = `Bearer ${salinaToken.access_token}`;

          // Retry the original request with the new token
          return await instance(originalRequest);
        } catch (tokenRefreshError) {
          const { removeSalinaToken, removeUser } = useAuthStore.getState();
          removeSalinaToken();
          removeUser();
          return Promise.reject(tokenRefreshError);
        }
      }

      if (
        !window.navigator.onLine &&
        !error.response &&
        error.code === 'ERR_NETWORK'
      ) {
        alert(`No internet connection (${error.code})

Try:
  · Checking the network cables, modem, and router
  · Reconnecting to Wi-Fi
  · Running Windows Network Diagnostics`);
        window.location.reload();
        return Promise.reject(error);
      }

      if (error.response) {
        const { message, serverResponse } = extractServerErrorMessage(error);

        if (
          error.response.config.url.includes(SALINA.TRANSCRIBE.TRANSLATE.GET) &&
          error.response.status === 404
        ) {
          return Promise.reject(error);
        }

        const toastMessage = message || serverResponse;

        toast({
          variant: 'destructive',
          title: 'Something went wrong',
          ...(toastMessage && {
            description: toastMessage,
          }),
        });
      }
      // if (CONFIG.isDevelopment) console.log(error);
      return Promise.reject(error);
    },
  );

  const GET = async <R, P = unknown, B = unknown>(
    args: IAxios<P, B> & { signal?: AbortSignal },
  ): Promise<AxiosResponse<R>> => {
    // console.log('args', args);

    // abort api call using signal
    // const { signal, ...rest } = args;

    // const config: AxiosRequestConfig = {
    //   ...rest,
    //   method: 'GET',
    //   signal,
    // };

    // return axios(config);

    return instance({
      ...args,
      method: 'GET',
    });
  };
  const POST = async <R,>(args: any): Promise<AxiosResponse<R>> => {
    // try {
    //   return await instance({
    //     ...args,
    //     method: 'POST',
    //   });
    // } catch (e) {
    //   throw e;
    // }
    return instance({
      ...args,
      method: 'POST',
    });
  };

  const PUT = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: 'PUT',
    });
  };

  const DELETE = async <P, B>(args: IAxios<P, B>): Promise<AxiosResponse> => {
    return instance({
      ...args,
      method: 'DELETE',
    });
  };

  return {
    instance,
    GET,
    POST,
    PUT,
    DELETE,
  };
};
