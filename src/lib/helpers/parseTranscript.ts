/* eslint-disable no-underscore-dangle */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-plusplus */
import {
  IProgressiveTranscription,
  IProgressiveTranslation,
  ISegments,
} from '@/zustand/stores/videoStore';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from './stringHelpers';

export const parseTranscript = (
  transcriptionSegments: ISegments[],
  interval?: number,
) => {
  const transcriptSegments: any[] = [];
  let first = true;
  let previousTimestampEnd: any;

  let combinedArray: any[] = [];
  let combinedTexts = '';
  let startingTime: any = '';
  let limit: any = null;
  let idx = -1;
  const INTERVAL = interval || 30; // seconds

  // let prevHasSpace = false;

  if (transcriptionSegments.length === 0) return [];

  transcriptionSegments.forEach((timestamp, key) => {
    if (first) {
      combinedTexts += timestamp.timestamp_text;
      previousTimestampEnd = timestampToSeconds(timestamp.timestamp_end);
      startingTime = timestampToSeconds(timestamp.timestamp_start);
      combinedArray.push(timestamp);
      limit = startingTime + INTERVAL;
      idx = key;
      first = false;
      if (timestamp.timestamp_text.slice(-1) === ' ') {
        // prevHasSpace = true;
      }
      return; // continue to next iteration
    }

    if (!startingTime) {
      startingTime = timestampToSeconds(timestamp.timestamp_start);
    }

    const currentTimestampEnd = timestampToSeconds(timestamp.timestamp_end);
    if (currentTimestampEnd <= limit) {
      if (
        currentTimestampEnd === limit ||
        key === transcriptionSegments.length - 1
      ) {
        combinedTexts += ` ${timestamp.timestamp_text}`;
        combinedTexts = combinedTexts.replace('  ', ' ');
        combinedArray.push(timestamp);
        transcriptSegments.push({
          segment_idx: idx,
          timestamp_text: combinedTexts,
          timestamp_start: startingTime,
          timestamp_end: timestampToSeconds(timestamp.timestamp_end),
          timestamp_cps: calculateCps({
            text: combinedTexts,
            endTimeInSec: previousTimestampEnd,
            startTimeInSec: startingTime,
          }),
          timestamp_cpm: calculateCpm({
            text: combinedTexts,
            endTimeInSec: previousTimestampEnd,
            startTimeInSec: startingTime,
          }),
          timestamp_wpm: calculateWpm({
            text: combinedTexts,
            endTimeInSec: previousTimestampEnd,
            startTimeInSec: startingTime,
          }),
          timestamp_wps: calculateWps({
            text: combinedTexts,
            endTimeInSec: previousTimestampEnd,
            startTimeInSec: startingTime,
          }),
          timestamp_cpl: combinedTexts.length,
          segments: combinedArray,
        });

        combinedTexts = '';
        previousTimestampEnd = timestampToSeconds(timestamp.timestamp_end);
        startingTime = null;
        limit += INTERVAL;
        idx++;
        combinedArray = [];

        return; // continue to next iteration
      }

      combinedTexts += ` ${timestamp.timestamp_text}`;
      combinedTexts = combinedTexts.replace('  ', ' ');
      previousTimestampEnd = timestampToSeconds(timestamp.timestamp_end);
      combinedArray.push(timestamp);

      // continue to next iteration
    } else {
      // Append
      combinedTexts = combinedTexts.replace('  ', ' ');
      combinedArray.push(timestamp);
      transcriptSegments.push({
        segments: combinedArray,
        segment_idx: idx,
        timestamp_text: combinedTexts,
        timestamp_start: startingTime,
        timestamp_end: previousTimestampEnd,
        timestamp_cps: calculateCps({
          text: combinedTexts,
          startTimeInSec: startingTime,
          endTimeInSec: previousTimestampEnd,
        }),
        timestamp_cpm: calculateCpm({
          text: combinedTexts,
          startTimeInSec: startingTime,
          endTimeInSec: previousTimestampEnd,
        }),
        timestamp_wpm: calculateWpm({
          text: combinedTexts,
          startTimeInSec: startingTime,
          endTimeInSec: previousTimestampEnd,
        }),
        timestamp_wps: calculateWps({
          text: combinedTexts,
          startTimeInSec: startingTime,
          endTimeInSec: previousTimestampEnd,
        }),
        timestamp_cpl: combinedTexts.length,
      });

      // Reset
      combinedArray = [];
      combinedTexts = timestamp.timestamp_text;
      previousTimestampEnd = timestampToSeconds(timestamp.timestamp_end);
      startingTime = timestampToSeconds(timestamp.timestamp_start);
      limit += INTERVAL;
      idx++;
    }
  });

  return transcriptSegments;
};

export const parseInitialTranscript = (
  initialTranscript: ISegments[],
  limit: number = 30,
  index?: number,
) => {
  if (initialTranscript.length === 0) return [];

  const bundledSegments: IProgressiveTranscription[] = [];
  let currentBundle: ISegments[] = [];
  let bundleStartTime = timestampToSeconds(
    initialTranscript[0].timestamp_start,
  );

  initialTranscript.forEach((segment) => {
    const segmentStartTime = timestampToSeconds(segment.timestamp_start);

    if (segmentStartTime - bundleStartTime < limit) {
      currentBundle.push(segment);
    } else {
      bundledSegments.push({
        language_code: '',
        segments: currentBundle,
        text: currentBundle.map((item) => item.timestamp_text).join(' '),
        transcription_segment: index,
      });
      currentBundle = [segment];
      bundleStartTime = segmentStartTime;
    }
  });

  if (currentBundle.length > 0) {
    bundledSegments.push({
      language_code: '',
      segments: currentBundle,
      text: currentBundle.map((item) => item.timestamp_text).join(' '),
      transcription_segment: index,
    });
  }

  return bundledSegments;
};

export const parseTranslation = (
  translatedSegments: IProgressiveTranslation[],
  combinedSegmentsInitialValue: any[] = [],
) => {
  const initialValue = [...combinedSegmentsInitialValue];

  if (initialValue.length === 0) return [];

  // console.log('initialValue', initialValue);
  function removeDuplicates(segments: Omit<ISegments, 'words'>[]) {
    return segments.filter(
      (segment, idx, self) =>
        idx ===
        self.findIndex((t) => t?.timestamp_start === segment?.timestamp_start),
    );
  }

  function combineSegments(segments: Omit<ISegments, 'words'>[]) {
    const combinedSegments: any[] = [];
    let segmentIdx = 0;

    initialValue.forEach((initialSegment) => {
      const initialStart = timestampToSeconds(initialSegment.timestamp_start);
      const initialEnd = timestampToSeconds(initialSegment.timestamp_end);

      let currentText = '';
      const combinedGroup: any[] = [];

      segments.forEach((translatedSegment) => {
        const translatedStart = timestampToSeconds(
          translatedSegment.timestamp_start,
        );
        const translatedEnd = timestampToSeconds(
          translatedSegment.timestamp_end,
        );
        const translatedText = translatedSegment.timestamp_text;

        // Check if translated segment overlaps with initial segment
        if (
          (translatedStart >= initialStart && translatedStart <= initialEnd) ||
          (translatedEnd >= initialStart && translatedEnd <= initialEnd) ||
          (translatedStart <= initialStart && translatedEnd >= initialEnd)
        ) {
          combinedGroup.push(translatedSegment);
          currentText += ` ${translatedText}`;
        }
      });

      // Push combined group to result
      if (combinedGroup.length > 0) {
        combinedSegments.push({
          segment_idx: segmentIdx++,
          segments: combinedGroup,
          timestamp_cpl: calculateCpl({
            text: currentText,
            endTimeInSec: initialEnd,
            startTimeInSec: initialStart,
          }),
          timestamp_cpm: calculateCpm({
            text: currentText,
            endTimeInSec: initialEnd,
            startTimeInSec: initialStart,
          }),
          timestamp_cps: calculateCps({
            text: currentText,
            endTimeInSec: initialEnd,
            startTimeInSec: initialStart,
          }),
          timestamp_start: initialSegment.timestamp_start,
          timestamp_end: initialSegment.timestamp_end,
          timestamp_text: currentText.trim(),
          timestamp_wpm: calculateWpm({
            text: currentText,
            endTimeInSec: initialEnd,
            startTimeInSec: initialStart,
          }),
          timestamp_wps: calculateWps({
            text: currentText,
            endTimeInSec: initialEnd,
            startTimeInSec: initialStart,
          }),
        });
      }
    });

    return combinedSegments;
  }

  // Extract segments from the data
  const allSegments: any[] = translatedSegments
    .map((item) => item.segments)
    .flat(1);

  // Remove duplicates
  const uniqueSegments = removeDuplicates(allSegments);

  // Combine segments into 30-second intervals
  const combinedData = combineSegments(uniqueSegments);

  return combinedData;
};
