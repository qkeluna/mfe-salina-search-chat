/* eslint-disable prefer-destructuring */
import { type ClassValue, clsx } from 'clsx';
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
  differenceInSeconds,
  differenceInYears,
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { DateTime } from 'luxon';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getDateDistanceV1 = (
  baseDate: string,
  plus?: { h?: number; s?: number },
  firstLetterOnly?: boolean,
  hasAgoWords?: boolean,
) => {
  const relativeDateUpdated = DateTime.fromFormat(
    baseDate,
    'yyyy-MM-dd HH:mm:ss',
  )
    .plus({ hour: plus?.h, seconds: plus?.s })
    .toRelative();

  if (firstLetterOnly) {
    let timeAgo: string;
    const splitedDate = relativeDateUpdated?.split(' ');
    const wordTime = splitedDate?.[1];
    if (wordTime === 'months' || wordTime === 'month') {
      timeAgo = wordTime.substring(0, 2);
    } else {
      timeAgo = wordTime?.[0]!;
    }
    const time = splitedDate?.[0];
    const ago = splitedDate?.[2];

    return `${time}${timeAgo} ${hasAgoWords ? ago : ''}`;
  }

  return relativeDateUpdated;
};

// get File Extension
export const getFileExtension = (fileName: string | undefined): string => {
  if (!fileName) return '';
  return fileName.split('.').pop() || '';
};

export const maxChunkSize = 10 * 1024 * 1024; // 10MB
export const divisor = 10; // Adjust this divisor as needed
export const minChunkSize = 1 * 1024 * 1024;

export const calculateChunkSize = (size: number): number => {
  return Math.min(
    maxChunkSize,
    Math.max(minChunkSize, Math.ceil(size / divisor)),
  );
};

export const formatTimeAgoCompact = (baseDate: string | Date): string => {
  if (!baseDate || baseDate === '') return '';

  const now = new Date();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // safely parse backend date assuming UTC
  const date = new Date(
    typeof baseDate === 'string' && !baseDate.endsWith('Z')
      ? `${baseDate}Z`
      : baseDate,
  );

  const zonedDate = toZonedTime(date, timeZone);

  const seconds = differenceInSeconds(now, zonedDate);

  if (seconds < 0) {
    return 'Just now';
  }

  if (seconds < 60) {
    return `${seconds} ${seconds === 1 ? 'second' : 'seconds'} ago`;
  }

  const minutes = differenceInMinutes(now, zonedDate);
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const hours = differenceInHours(now, zonedDate);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }

  const months = differenceInMonths(now, zonedDate);
  if (months < 1) {
    const days = differenceInDays(now, zonedDate);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = differenceInYears(now, zonedDate);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
};

// Return separate date and time objects
// edit props here if you want to change the format for time and formattedDate
export const formatDateAndTime = (
  input: string | Date,
  timeZone?: string,
  monthLong?: boolean,
  withSeconds?: boolean,
): { date: string; time: string } | null => {
  if (!input) return null;

  const dateTime =
    typeof input === 'string'
      ? new Date(
          input.endsWith('Z') || input.includes('+') ? input : `${input}Z`,
        )
      : input;

  if (Number.isNaN(dateTime.getTime())) {
    return null;
  }

  const resolvedTimeZone =
    timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;

  const time: string = dateTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: withSeconds ? '2-digit' : undefined,
    hour12: true,
    timeZone: resolvedTimeZone,
  });

  const formattedDate: string = dateTime.toLocaleDateString('en-US', {
    year: 'numeric',
    month: monthLong ? 'long' : '2-digit',
    day: '2-digit',
    timeZone: resolvedTimeZone,
  });

  return { date: formattedDate, time };
};

// Display the date and time in 00:00:00 AM MM/DD/YYYY
export const formatDateTime = (
  input: string | Date,
  timeZone?: string,
): string => {
  const result = formatDateAndTime(input, timeZone, false, true);

  if (!result) return '';

  return `${result.time} ${result.date}`;
};

export const computeDelay = (index: number) => Math.min(index * 0.06, 0.6);
