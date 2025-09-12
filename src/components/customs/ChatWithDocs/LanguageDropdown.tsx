/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { toast } from '@/components/ui/use-toast';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useSearchParams } from 'react-router-dom';
import RenderColumn from './RenderColumn';
import TranslateLanguageButton from './TranslateLanguageButton';

interface LanguageDropdownProps {
  languageOptions: SelectedLanguage[];
}

const LanguageDropdown = ({ languageOptions }: LanguageDropdownProps) => {
  const { supportedLanguages } = useSupportedLanguageStore();

  const [searchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');

  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

  const calculateColumns = () => {
    const totalLanguages = languageOptions.length;
    const columns = Math.ceil(totalLanguages / MAX_LANG_PER_COL);
    return columns;
  };

  const renderLanguages = (platform: string) => {
    switch (platform) {
      case 'sieve':
        if (supportedLanguages.sieve.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error seive languages',
          });
          return [];
        }

        return supportedLanguages.sieve.filter((lang) => lang.value !== '');
      case 'yandex':
        if (supportedLanguages.yandex.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error yandex languages',
          });
          return [];
        }

        return supportedLanguages.yandex;
      case 'docs':
        return languageOptionsDocs;
      default:
        return languageOptions;
    }
  };

  return (
    <div className="seletTranslationsLanguageDropdown flex w-full flex-col gap-3 bg-background-main p-0 py-2">
      <div className="flex w-full">
        <RenderColumn
          languageOptions={renderLanguages('docs')}
          columns={calculateColumns()}
        />
      </div>

      {translationLanguage && !hideTranslatedData && (
        <TranslateLanguageButton isInDropdown />
      )}
    </div>
  );
};

export default LanguageDropdown;
