import Button from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

interface TranslateLanguageButtonProps {
  isInDropdown?: boolean;
}

const TranslateLanguageButton = ({
  isInDropdown = false,
}: TranslateLanguageButtonProps) => {
  const { socket } = useWebSocket();

  const [searchParams, setSearchParams] = useSearchParams();

  const fileIdFromParams = searchParams.get('fileId');
  const hasTranslationLanguage = searchParams.get('translationLanguage');

  const { docsQueueTranslate } = userTranslateRequestService();

  const [isTranslateButtonClicked, setIsTranslateButtonClicked] =
    useState(false);

  const {
    setIsTranslatingTranscript,
    setTranslatedMarkdownData,
    setTranslationTargetLanguage,
    setTranslatedProgress,
    setHideTranslatedData,
    fileTranslatedData,
    selectedLanguage,
  } = useTranslatedStore([
    'setIsTranslatingTranscript',
    'setTranslatedMarkdownData',
    'setTranslationTargetLanguage',
    'setTranslatedProgress',
    'setHideTranslatedData',
    'setFileTranslatedData',
    'fileTranslatedData',
    'selectedLanguage',
  ]);

  const handleLanguageSelect = async (language: SelectedLanguage) => {
    try {
      setIsTranslateButtonClicked(true);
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
        socket.emit('join_room', fileIdFromParams!);

        await docsQueueTranslate({
          _id: fileIdFromParams!,
          language_translation_iso_code: language.value,
        });

        setIsTranslatingTranscript(true);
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

      setTranslatedProgress(0);
      setHideTranslatedData(true);
      setTranslatedMarkdownData({
        splits: [],
        _id: '',
        original_document_id: '',
      });
      setTranslationTargetLanguage(language);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      setIsTranslateButtonClicked(false);

      toast({
        variant: 'destructive',
        title: 'Something went wrong!',
        description:
          message || 'Please wait for the other translation to finish.',
      });
    } finally {
      setIsTranslateButtonClicked(false);
    }
  };

  return (
    <div className={cn('', isInDropdown && 'flex justify-end pr-2')}>
      <Button
        variant="default"
        className="rounded-[.3rem] cursor-pointer focus:bg-primary-500/90 focus:text-white focus-visible:ring-0"
        disabled={
          !selectedLanguage.value ||
          !selectedLanguage.label ||
          isTranslateButtonClicked ||
          selectedLanguage.value === hasTranslationLanguage
        }
        loading={isTranslateButtonClicked}
        onClick={() => handleLanguageSelect(selectedLanguage)}
      >
        Translate
      </Button>
    </div>
  );
};

export default TranslateLanguageButton;
