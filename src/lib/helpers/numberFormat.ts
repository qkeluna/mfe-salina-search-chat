/* eslint-disable no-restricted-globals */
// shorten large number
export const abbreviateNumber = (value: number) => {
  if (isNaN(value) || typeof value === typeof undefined) {
    return 0;
  }
  if (value > 999999999999) {
    return value > 999999999999
      ? `${(value / 1000000000000).toFixed(1)}T`
      : value;
  }
  if (value > 999999999) {
    return value > 999999999 ? `${(value / 1000000000).toFixed(1)}B` : value;
  }
  if (value > 999999) {
    return value > 999999 ? `${(value / 1000000).toFixed(1)}M` : value;
  }
  if (value > 999) {
    return value > 999 ? `${(value / 1000).toFixed(1)}K` : value;
  }
  return parseFloat(value.toString()).toLocaleString(navigator.language, {
    maximumFractionDigits: 2,
  });
};

// convert bytes to mb
export const bytesToMB = (bytes: number) => {
  return (bytes / (1024 * 1024)).toFixed(2);
};

// convert currency
// export const convertNumber = (value: string) => {
//   if (typeof value === typeof undefined) {
//     return 0;
//   }
//   const a = abbreviateNumber(parseFloat(value));
//   return `PHP ${a}`;
// };
