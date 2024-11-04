const padZero = (number: number) => {
  return String(number).padStart(2, '0');
};

const padZeroWithDecimal = (number: number) => {
  return String(number.toFixed(3)).padStart(6, '0');
};

export const pxToTimestamp = (position: number, pixelsPerSecond: number) => {
  const seconds = position / pixelsPerSecond;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const timestamp = `${padZero(hours)}:${padZero(minutes)}:${padZeroWithDecimal(
    remainingSeconds,
  )}`;
  return timestamp;
};

// code here to set timestamp end after dragging
//   const pixelsPerSecond = 70; // Number of pixels per second
//   const newRightAdjustment = 70; // Number of pixels of the current position

//   const timestamp = pxToTimestamp(newRightAdjustment, pixelsPerSecond);
