export const ellipseText = (text: string, count = 30) => {
  if (!text) {
    return '';
  }
  return text.length > count ? `${text.substring(0, count)}...` : text;
};
