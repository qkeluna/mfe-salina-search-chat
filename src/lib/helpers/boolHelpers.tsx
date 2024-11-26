import { toSeconds } from './stringHelpers';

export const isInBetweenCurrent = (
  start: string | undefined | null,
  end: string | undefined | null,
  curr: number | undefined,
) => {
  const timeStart = start ? +toSeconds(start) : 0;
  const timeEnd = end ? +toSeconds(end) : 0;

  if (!curr) return false;

  if (curr >= timeStart && curr <= timeEnd) return true;

  return false;
};

export const isInPrevTime = ({
  // start,
  end,
  curr,
}: {
  start?: string;
  end: string;
  curr: number;
}) => {
  // const timeStart = +toSeconds(start || '');
  const timeEnd = +toSeconds(end || '');

  if (!curr) return false;

  if (curr <= timeEnd) return true;

  return false;
};

export const containsKeywords = (
  title: string,
  ...keywordGroups: string[][]
) => {
  const allKeywords = keywordGroups.flat();
  return allKeywords.some((keyword) => title.includes(keyword));
};
