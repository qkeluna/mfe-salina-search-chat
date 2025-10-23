import Icon from '@/assets/icons/Icon';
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
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
// import useTranslate from '@/hooks/useTranslate';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import LanguageDropdown from './LanguageDropdown';

const LanguageDropdownButton = () => {
  const [searchParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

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

  useEffect(() => {
    // Add a class to the body when dropdown is open
    document.body.classList.toggle('language-dropdown-open', isOpen);

    // Create a style element if it doesn't exist
    let styleElement = document.getElementById('block-note-hover-style');
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'block-note-hover-style';
      document.head.appendChild(styleElement);
    }

    // Update the style rules
    if (isOpen) {
      styleElement.textContent = `
        .bn-side-menu,
        .bn-side-menu-trigger,
        .bn-side-menu-buttons {
          display: none !important;
        }
      `;
    } else {
      styleElement.textContent = '';
    }

    // Cleanup
    return () => {
      document.body.classList.remove('language-dropdown-open');
      if (styleElement && styleElement.parentNode) {
        styleElement.parentNode.removeChild(styleElement);
      }
    };
  }, [isOpen]);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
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
          className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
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
      <DropdownMenuContent
        className="-translate-x-[2px] bg-background-main"
        align="start"
      >
        <LanguageDropdown languageOptions={allLanguage} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdownButton;
