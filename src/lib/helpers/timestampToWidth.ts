import { timestampToSeconds } from './stringHelpers';

export const timestampToWidth = (
  start: string,
  end: string,
  zoomSize?: number,
) => {
  const startWidth = timestampToSeconds(start || '');
  const endWidth = timestampToSeconds(end || '');

  const totalClipSeconds = endWidth - startWidth;

  return +totalClipSeconds * (zoomSize ?? 70);
};
