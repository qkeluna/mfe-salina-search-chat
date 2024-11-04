/* eslint-disable no-useless-escape */
export const getFqdn = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i;

  const match = url.match(regex);
  const fqdn = match ? match[1] : null;

  return fqdn;
};
