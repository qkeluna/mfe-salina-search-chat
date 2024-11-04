export const splitTextByCPL = (text: string, cpl: number) => {
  const words = text.split(' ');
  const segments = [];
  let currentSegment = '';

  words.forEach((word) => {
    if ((currentSegment + word).length <= cpl) {
      currentSegment += (currentSegment ? ' ' : '') + word;
    } else {
      if (currentSegment) {
        segments.push(currentSegment);
      }
      currentSegment = word;
    }
  });

  if (currentSegment) {
    segments.push(currentSegment);
  }

  return segments;
};
