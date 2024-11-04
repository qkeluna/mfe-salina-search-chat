import { format as dateFormat } from 'date-fns';

export const durationToTimestamp = (duration: number, format?: string) => {
  // const date = toDate(new Date(0, 0, 0, 0, 0, 0, duration * 1000));
  // console.log('time', duration, format);

  // const seconds = 93083;

  // Calculate hours, minutes, and remaining seconds
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const remainingSeconds = duration % 60;

  // Format the result to the desired time format
  const formattedTime = dateFormat(
    new Date().setHours(
      hours,
      minutes,
      Math.floor(remainingSeconds),
      (remainingSeconds % 1) * 1000,
    ),
    format ?? 'HH:mm:ss.SSS',
  );

  const convertedHrs = hours.toString().padStart(2, '0');

  const newFormattedTime = convertedHrs + formattedTime.substring(2);

  // console.log(
  //   'format',
  //   Math.floor(remainingSeconds),
  //   (remainingSeconds % 1) * 1000
  // );
  // console.log('format', formattedTime);
  // console.log('format', newFormattedTime);

  return format ? newFormattedTime : newFormattedTime;

  // return format ? dateFormat(date, format) : dateFormat(date, 'HH:mm:ss');
};
