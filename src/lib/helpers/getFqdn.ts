/* eslint-disable no-useless-escape */
export const getFqdn = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i;

  const match = url.match(regex);
  const fqdn = match ? match[1] : null;

  return fqdn;
};

export const getImageUrl = (url: string, token: string): string => {
  if (!url) {
    return '';
  }

  // Make sure URL is properly formatted
  const imageUrl = `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(url)}&token=${token}`;

  return imageUrl;
};
