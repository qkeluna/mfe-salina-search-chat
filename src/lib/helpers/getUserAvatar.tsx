import { CONFIG } from '@/config/config';
import { getImageUrl } from './getFqdn';

export const getUserAvatar = (
  profileImage: string,
  accessToken: string | null,
): string => {
  if (!profileImage) return '';

  const containsHttps = profileImage.includes('https');

  const finalUrl = containsHttps
    ? profileImage
    : `${CONFIG.API_URL}${!profileImage.startsWith('/') ? '/' : ''}${profileImage}`;

  return getImageUrl(finalUrl, accessToken || '');
};
