import sign from 'jwt-encode';
import { CONFIG } from '@/config/config';
import { jwtDecode } from 'jwt-decode';

export const transformPayload = <T>(payload?: T): string => {
  const userInfoString = localStorage.getItem('unified_salina_user') || '';
  if (!userInfoString) return '';
  const userInfo = JSON.parse(userInfoString);

  // Check if userInfo and userInfo.state exist before trying to destructure
  const { state } = userInfo || {};
  const { user } = state || {};
  const { token } = user || {};

  const data = {
    ...payload,
    access_token: token !== '' ? token : undefined,
  };

  const jwt = sign(data, CONFIG.ACCESS_SECRET);
  return jwt;
};

export function decodeToken<T>(token?: string | null): T | null {
  if (!token) return null;

  return jwtDecode(token);
}
