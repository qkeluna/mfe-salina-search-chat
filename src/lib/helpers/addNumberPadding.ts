export const addNumberPadding = (number: number, length: number) => {
  return String(number).padStart(length, '0');
};
