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

  const { theme } = useTheme();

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
      <div className="flex w-full flex-col">
        {column.map((language) => {
          return (
            <div
              id={`${language.value}-item-column`}
              key={language.value}
              className={cn(
                'flex w-[120px] cursor-pointer flex-row rounded-lg px-2 py-1 text-sm hover:bg-card-hover focus:bg-card-hover',
                renderTranslatedLanguage({ language }) &&
                  'bg-[#F0FFF2] text-black hover:text-text-paragraph focus:bg-[#F0FFF2] focus:text-black',
                selectedTranslatedOption({ language }) &&
                  'bg-[#BEFFC6] text-black focus:bg-[#BEFFC6] focus:text-black',
                translationLanguage &&
                  translationLanguage === language.value &&
                  'pointer-events-none',
                selectedLanguage?.value === language.value &&
                  'bg-[#E8F3FF] text-black focus:bg-[#E8F3FF] focus:text-black',
                selectedLanguage?.value === language.value &&
                  theme === 'dark' &&
                  'bg-card-hover text-white focus:bg-card-hover focus:text-white',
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
                <span className="w-[20px] items-center pr-3 text-base font-medium text-[#E05044]">
                  {language.firstLetter}
                </span>
              )}
              {language.index > 0 && (
                <span className="invisible w-[20px] pr-3 font-bold">
                  {language.firstLetter}
                </span>
              )}
              <div className="flex w-[90px] items-center justify-between text-base">
                <span className="truncate">{language.label}</span>
                {selectedTranslatedOption({ language }) && (
                  <div className="items-end">
                    <Icon.CheckCircle
                      checkColor="rgb(34 197 94)"
                      className="ml-2 h-full w-4 text-green-500"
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
