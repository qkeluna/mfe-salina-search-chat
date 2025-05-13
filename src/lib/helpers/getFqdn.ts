/* eslint-disable no-useless-escape */
export const getFqdn = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i;

  const match = url.match(regex);
  const fqdn = match ? match[1] : null;

  return fqdn;
};

export const getImageUrl = (url: string, token: string): string => {
  if (!url) {
    // console.log('getImageUrl: URL is empty or null');
    return '';
  }

  if (!token) {
    // console.log('getImageUrl: Token is empty or null');
    // Still proceed but log the issue
  }

  // Make sure URL is properly formatted
  const imageUrl = `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(url)}&token=${token}`;
  console.log('getImageUrl: generated URL', imageUrl);

  return imageUrl;
};
