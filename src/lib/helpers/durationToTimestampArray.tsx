export const convertDurationToFormat = (length: number): string[] => {
  const intervals: string[] = [];
  const intervalSeconds = 3600; // interval
  // const intervalSeconds = 20; // interval

  for (let seconds = 0; seconds <= length; seconds += intervalSeconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds / 60) % 60);
    const secondsRemainder = seconds % 60;
    const milliseconds = 0;

    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secondsRemainder
      .toString()
      .padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
    intervals.push(timeStr);
  }

  return intervals;
};
