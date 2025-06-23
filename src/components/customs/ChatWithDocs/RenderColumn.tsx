/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
import Icon from '@/assets/icons/Icon';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

type RenderLanguageProps = {
  index: number;
  firstLetter?: string;
} & LanguageProps;

const RenderColumn: React.FC<{
  languageOptions: LanguageProps[];
  columns: number;
}> = ({ languageOptions, columns }) => {
  const [searchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');

  const {
    selectedPlatform,
    setHideTranslatedData,
    translatedBy,
    fileTranslatedData,
    selectedLanguage,
    setSelectedLanguage,
  } = useTranslatedStore([
    'selectedPlatform',
    'setHideTranslatedData',
    'translatedBy',
    'fileTranslatedData',
    'selectedLanguage',
    'setSelectedLanguage',
  ]);

  const { theme } = useTheme();

  const sortedLanguages = languageOptions
    .filter((lang) => lang.value !== '')
    .slice()
    .sort((a, b) => a.label.localeCompare(b.label)) as RenderLanguageProps[];

  const groupedByFirstLetter = sortedLanguages.reduce(
    (result, language) => {
      const firstLetter = language.label.charAt(0).toUpperCase();
      result[firstLetter] = [...(result[firstLetter] || []), language];
      return result;
    },
    {} as Record<string, RenderLanguageProps[]>,
  );

  const columnsArray: RenderLanguageProps[][] = Array.from(
    { length: columns },
    () => [],
  );

  let columnIndex = 0;
  let languagesAdded = 0;

  Object.entries(groupedByFirstLetter).forEach(([firstLetter, group]) => {
    group.forEach((language, index) => {
      const languageWithIndex = {
        ...language,
        firstLetter,
        index,
      } as RenderLanguageProps & { firstLetter: string; index: number };

      columnsArray[columnIndex].push(languageWithIndex);
      languagesAdded++;

      if (languagesAdded === MAX_LANG_PER_COL) {
        languagesAdded = 0;
        columnIndex++;
      }
    });
  });

  const selectedTranslatedOption = useCallback(
    ({ language }: { language: RenderLanguageProps }) => {
      return (
        language.value.toLocaleLowerCase() === translationLanguage &&
        selectedPlatform === translationService
      );
    },
    [translationLanguage, translatedBy.length, selectedPlatform],
  );

  const renderTranslatedLanguage = ({
    language,
  }: {
    language: RenderLanguageProps;
  }) => {
    return fileTranslatedData?.some(
      (file) => file.language_code === language.value,
    );
  };

  return columnsArray.map((column, columnIndex) => (
    <div key={columnIndex} className="flex w-full">
      <div className="flex flex-col w-full">
        {column.map((language) => {
          return (
            <div
              id={`${language.value}-item-column`}
              key={language.value}
              className={cn(
                'px-2 py-1 rounded-lg flex flex-row cursor-pointer text-sm w-[120px] focus:bg-hover-main hover:bg-hover-main',
                renderTranslatedLanguage({ language }) &&
                  'bg-[#F0FFF2] focus:bg-[#F0FFF2] text-black focus:text-black',
                selectedTranslatedOption({ language }) &&
                  'bg-[#BEFFC6] focus:bg-[#BEFFC6] text-black focus:text-black',
                selectedLanguage?.value &&
                  selectedLanguage.value === language.value &&
                  'bg-[#E8F3FF] focus:bg-[#E8F3FF] text-black focus:text-black',
                translationLanguage && translationLanguage === language.value && 'pointer-events-none',
              )}
              onClick={() => {
                const validateSelectedLanguage = selectedTranslatedOption({
                  language,
                });

                if (validateSelectedLanguage) {
                  setHideTranslatedData(false);
                  return;
                }

                setSelectedLanguage(language);
              }}
            >
              {language.index === 0 && (
                <span
                  className={cn(
                    'pr-3 text-text-[#A4A39F] items-center font-bold w-[20px]',
                    theme === 'light' && 'text-[#27286D]',
                  )}
                >
                  {language.firstLetter}
                </span>
              )}
              {language.index > 0 && (
                <span className="pr-3 invisible font-bold w-[20px]">
                  {language.firstLetter}
                </span>
              )}
              <div className="flex items-center justify-between w-[90px]">
                <span className="truncate">{language.label}</span>
                {selectedTranslatedOption({ language }) && (
                  <div className="items-end">
                    <Icon.CheckCircle
                      checkColor="rgb(34 197 94)"
                      className="w-4 text-green-500 ml-2 h-full"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  ));
};

export default RenderColumn;
