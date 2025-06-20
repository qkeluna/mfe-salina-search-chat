import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import Icon from '@/assets/icons/Icon';
// import useTranslate from '@/hooks/useTranslate';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import LanguageDropdown from './LanguageDropdown';

const LanguageDropdownButton = () => {
  const [searchParams] = useSearchParams();

  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const location = useLocation();
  const isInDocumentRoute = location.pathname.includes('document');

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    translatedProgress,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    setTranslationTargetLanguage,
    setShowTranslatedCloseCaption,
    setShowTranslatedData,
    setIsTranslatingTranscript,
    setSelectedPlatform,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'translatedProgress',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setTranslationTargetLanguage',
    'setShowTranslatedCloseCaption',
    'setShowTranslatedData',
    'setIsTranslatingTranscript',
    'setSelectedPlatform',
  ]);
  const { supportedLanguages, setSupportedLanguages } =
    useSupportedLanguageStore();

  // const { showTranslatedTranscript } = useTranslate();

  const { processStatus } = transcribeStore(['processStatus']);

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  const sieveLanguagesMemo = useMemo(() => {
    if (sieveSupportedLanguages && sieveSupportedLanguages.length > 0) {
      return Object.entries(sieveSupportedLanguages[0])
        .map(([key, value]) => ({
          label: toTitleCase(value as string),
          value: key,
        }))
        .sort((a: any, b: any) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });
    }
    return [];
  }, [sieveSupportedLanguages]);

  const yandexLanguagesMemo = useMemo(() => {
    if (yandexSupportedLanguages && yandexSupportedLanguages.length > 0) {
      const transformedData = yandexSupportedLanguages
        .map((item: any) => ({
          label: item.origin_language_name,
          value: item.origin_language_code,
        }))
        .sort((a: SelectedLanguage, b: SelectedLanguage) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });

      return transformedData;
    }
    return [];
  }, [yandexSupportedLanguages]);

  const googleLanguagesMemo = useMemo(() => {
    if (allLanguage && allLanguage.length > 0) {
      const transformedData = allLanguage
        .map((item: SelectedLanguage) => ({
          label: item.label,
          value: item.value,
        }))
        .sort((a: SelectedLanguage, b: SelectedLanguage) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });

      return transformedData;
    }
    return [];
  }, [allLanguage]);

  const combinedSupportedLanguage = useMemo(() => {
    const combined = [
      ...sieveLanguagesMemo,
      ...yandexLanguagesMemo,
      ...googleLanguagesMemo,
    ];
    const uniqueLanguages = new Map();

    combined.forEach((language) => {
      uniqueLanguages.set(language.value, language);
    });

    return Array.from(uniqueLanguages.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [sieveLanguagesMemo, yandexLanguagesMemo, allLanguage]);

  const handleTranslate = async ({
    language,
  }: {
    language: SelectedLanguage;
    selectedPlatform?: string;
    showTranslated?: boolean;
  }) => {
    setShowTranslatedData([]);
    setShowTranslatedCloseCaption([]);
    setTranslationTargetLanguage(language);
    // showTranslatedTranscript({
    //   target_translation_iso_code: language.value,
    // });

    setTranslatedProgress(0);
    setHideTranslatedData(false);
    setIsTranslatingTranscript(true);
  };

  useEffect(() => {
    setSelectedPlatform(translationService!);

    setSupportedLanguages({
      sieve: sieveLanguagesMemo,
      yandex: yandexLanguagesMemo,
    });

    if (
      sieveLanguagesMemo.length === 0 ||
      yandexLanguagesMemo.length === 0 ||
      isInDocumentRoute ||
      !(translationLanguage && translationService)
    )
      return;

    const filterCurrentSelectedLanguage = combinedSupportedLanguage.filter(
      (lang) => lang.value.toLowerCase() === translationLanguage,
    );

    const filteredLanguage = {
      label: filterCurrentSelectedLanguage[0]?.label,
      value: filterCurrentSelectedLanguage[0]?.value,
    };

    handleTranslate({
      language: filteredLanguage,
      selectedPlatform: translationService!,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={
          isTranslatingTranscript ||
          processStatus?.statusInPercentage !== '' ||
          supportedLanguages.sieve.length === 0 ||
          supportedLanguages.yandex.length === 0
        }
        className="flex items-center gap-2 focus-visible:outline-none"
      >
        <Button
          id="target-language-button-dropdown"
          className="bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-card"
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass="flex-row-reverse"
          disabled={
            isTranslatingTranscript || processStatus?.statusInPercentage !== ''
          }
        >
          {translationTargetLanguage.label && !hideTranslatedData
            ? `${translationTargetLanguage.label}`
            : 'Translate To'}
        </Button>
        {isTranslatingTranscript && !hideTranslatedData && (
          <div className="flex items-center gap-2 text-text-paragraph">
            <AnimatedLoader className="text-text-paragraph" />
            <span>{translatedProgress} %</span>
          </div>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="-translate-x-[2px]" align="start">
        <LanguageDropdown languageOptions={allLanguage} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdownButton;
