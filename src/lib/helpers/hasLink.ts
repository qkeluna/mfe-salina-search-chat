export const hasLink = (text: string) => {
  const pattern =
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:.*(?:\?|\\&)v=|shorts\/)|youtu\.be\/)([\w-]+)|(https?:\/\/(?:www\.)?mixcloud\.com\/\S+)|(https?:\/\/(?:www\.)?soundcloud\.com\/\S+)|(https?:\/\/(?:www\.)?music\.youtube\.com\/\S+))/;

  // (https?:\/\/(?:www\.)?facebook\.com\/\S+)|
  // |(https?:\/\/(?:www\.)?bbc\.co\.uk\/\S+)
  // |(https?:\/\/(?:www\.)?tunein\.com\/\S+)
  // |(https?:\/\/(?:www\.)?twitch\.tv\/\S+)

  const match = text.match(pattern);

  return {
    url: match ? match[0] : null,
    text,
    hasLink: !!match,
  };
};

export const isDLPLinkOnHold = (text: string) => {
  const pattern =
    /(https?:\/\/(?:www\.)?facebook\.com\/\S+)|(https?:\/\/(?:www\.)?bbc\.co\.uk\/\S+)|(https?:\/\/(?:www\.)?tunein\.com\/\S+)|(https?:\/\/(?:www\.)?twitch\.tv\/\S+)/;
  const match = text.match(pattern);

  return !!match;
};
