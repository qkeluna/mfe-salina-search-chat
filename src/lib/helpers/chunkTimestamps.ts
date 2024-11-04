import {
  ITranscriptTimestamps,
  ITranslatedCloseCaption,
} from '../typings/ISalina';
import { timestampToSeconds } from './stringHelpers';

export const filterTimestamps = (
  data: ITranscriptTimestamps[] | ITranslatedCloseCaption[],
  currentTime: number,
  rangeSeconds = 30,
) => {
  const halfRange = rangeSeconds / 2;
  const startRange = currentTime - halfRange;
  const endRange = currentTime + halfRange;

  const filteredData = data.filter((segment) => {
    const startSeconds = timestampToSeconds(segment.timestamp_start);
    const endSeconds = timestampToSeconds(segment.timestamp_end);
    return (
      (startSeconds >= startRange && startSeconds <= endRange) ||
      (endSeconds >= startRange && endSeconds <= endRange) ||
      (startSeconds <= startRange && endSeconds >= endRange)
    );
  });

  const uniqueData = filteredData.filter(
    (segment, index, self) =>
      index ===
      self.findIndex(
        (t) =>
          t.timestamp_start === segment.timestamp_start &&
          t.timestamp_end === segment.timestamp_end,
      ),
  );

  return uniqueData;
};
