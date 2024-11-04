export const toTitleCase = (value: string) => {
  return value
    ?.split('')
    .map((char, index) => {
      return index === 0 ? char.toUpperCase() : char;
    })
    .join('');
};

export const snakeCaseToTitleCase = (input: string) => {
  // Split the input string into an array of words
  const words = input?.split('_');

  // Capitalize the first letter of each word and join them with spaces
  const titleCaseWords = words?.map((word) => {
    // Capitalize the first letter of the word and make the rest lowercase
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });

  // Join the words to form the title case string
  const titleCaseString = titleCaseWords.join(' ');

  return titleCaseString;
};
