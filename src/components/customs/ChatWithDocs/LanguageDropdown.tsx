/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { toast } from '@/components/ui/use-toast';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import React from 'react';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import { useSearchParams } from 'react-router-dom';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { useAuthStore } from '@/zustand/stores/authStore';
import RenderColumn from './RenderColumn';

interface LanguageDropdownProps {
  languageOptions: SelectedLanguage[];
}

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  languageOptions,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { supportedLanguages } = useSupportedLanguageStore();

  const fileIdFromParams = searchParams.get('fileId');
  const hasTranslationLanguage = searchParams.get('translationLanguage');

  const { docsQueueTranslate } = userTranslateRequestService();
  const { user } = useAuthStore();

  const {
    setSelectedLanguageValue,
    setSelectedLanguageLabel,
    setIsTranslatingTranscript,
    setTranslatedMarkdownData,
    setTranslationTargetLanguage,
    setTranslatedProgress,
    setHideTranslatedData,
    fileTranslatedData,
  } = useTranslatedStore([
    'setSelectedLanguageValue',
    'setSelectedLanguageLabel',
    'setIsTranslatingTranscript',
    'setTranslatedMarkdownData',
    'setTranslationTargetLanguage',
    'setTranslatedProgress',
    'setHideTranslatedData',
    'fileTranslatedData',
  ]);

  const handleLanguageSelect = async (language: SelectedLanguage) => {
    try {
      const isTranslated = fileTranslatedData?.some(
        (file) => file.language_code === language.value.toLocaleLowerCase(),
      );

      if (hasTranslationLanguage) {
        setSearchParams(
          (prevParams) => {
            prevParams.delete('translationLanguage');
            return prevParams;
          },
          { replace: true },
        );
      }

      if (!isTranslated) {
        await docsQueueTranslate({
          _id: fileIdFromParams!,
          language_translation_iso_code: language.value,
          created_by: user?._id,
        });
      }

      setSearchParams(
        (prevParams) => {
          prevParams.set(
            'translationLanguage',
            language.value.toLocaleLowerCase(),
          );
          return prevParams;
        },
        { replace: true },
      );

      setIsTranslatingTranscript(true);
      setTranslatedProgress(0);
      setHideTranslatedData(false);
      setTranslatedMarkdownData({
        splits: [],
        _id: '',
        original_document_id: '',
      });
      setSelectedLanguageValue(language.value);
      setSelectedLanguageLabel(language.label);
      setTranslationTargetLanguage(language);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: 'Something went wrong!',
        description:
          message || 'Please wait for the other translation to finish.',
      });
    }
  };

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

        return supportedLanguages.sieve;
        break;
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
        break;
      case 'docs':
        return languageOptionsDocs;
      default:
        return languageOptions;
        break;
    }
  };

  return (
    <div className="seletTranslationsLanguageDropdown flex flex-col p-0 gap-3 bg-background-main w-full py-2">
      <div className="flex w-full">
        <RenderColumn
          languageOptions={renderLanguages('docs')}
          handleLanguageSelect={handleLanguageSelect}
          columns={calculateColumns()}
        />
      </div>
    </div>
  );
};

export default LanguageDropdown;
