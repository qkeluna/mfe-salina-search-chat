import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IGoogleUser } from '@/lib/typings/IGoogle';
import { BEBOT, GOOGLE } from '@/shared/endpoints/endpoints';
import axios from 'axios';
import { useQuery } from 'react-query';

const { GET, POST } = useAxios();

export const googleService = () => {
  const profile = async (accessToken: string) => {
    const response = await axios.get<IGoogleUser>(GOOGLE.USER_INFO, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data;
  };

  const getProfile = (accessToken?: string) =>
    useQuery<IGoogleUser, Error>(
      ['google_user'],
      () => profile(accessToken || ''),
      {
        enabled: !!accessToken,
      },
    );

  const getCalendarOauthUrl = async () => {
    const token = transformPayload();
    const response = await GET<string>({
      url: BEBOT.GOOGLE.CALENDAR_OAUTH_SCREEN,
      params: {
        token,
      },
    });

    return response.data;
  };

  const getEmailUrl = async () => {
    const token = transformPayload();
    const response = await GET<string>({
      url: BEBOT.GOOGLE.EMAIL,
      params: {
        token,
      },
    });

    return response.data;
  };

  const linkCalendar = async (payload: { code: string }) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST({
      url: BEBOT.GOOGLE.CALENDAR_LINK_ACCOUNT,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const unlinkCalendar = async () => {
    const transformedPayload = transformPayload();

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST({
      url: BEBOT.GOOGLE.UNLINK_CALENDAR,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const linkEmail = async (payload: { code: string }) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST({
      url: BEBOT.GOOGLE.EMAIL_LINK_ACCOUNT,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const unlinkEmail = async () => {
    const transformedPayload = transformPayload();

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = await POST({
      url: BEBOT.GOOGLE.UNLINK_EMAIL,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  return {
    getProfile,
    getCalendarOauthUrl,
    getEmailUrl,
    linkCalendar,
    linkEmail,
    unlinkEmail,
    unlinkCalendar,
  };
};
