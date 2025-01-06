/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useDownloadDocsService } from '@/dataServices/bebot/downloadDocs';
import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { copyText } from '@/lib/helpers/copyText';
import { getTotalPercentage } from '@/lib/helpers/stringHelpers';
import { chatLang } from '@/lib/lang/chatLang';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  UpdatedTranslatedMarkdownText,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import LanguageDropdownButton from './LanguageDropdownButton';
import ErrorPage from '../Errors/ErrorPage';
import LanguageDropdown from './LanguageDropdown';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';
import SingleTranslateDocument from './SingleTranslateDocument';

const TranslateDocument = () => {
  const {
    translationTargetLanguage,
    hideTranslatedData,
    translatedMarkdownData,
    isTranslatingTranscript,
    setIsTranslatingTranscript,
    setTranslatedMarkdownData,
    setTranslatedProgress,
    setHideTranslatedData,
    fileTranslatedData,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'translatedMarkdownData',
    'isTranslatingTranscript',
    'setIsTranslatingTranscript',
    'setTranslatedMarkdownData',
    'setTranslatedProgress',
    'setHideTranslatedData',
    'fileTranslatedData',
  ]);
  const { uploadToApp } = useUploadStore();
  const { isUploadingFile } = useChatStore(['isUploadingFile']);
  const {
    updateTranslatedDocs,
    getPaginatedTranslateDocs,
    getTranslateProgress,
    getEditTranslateProgress,
  } = useTranslateQuery();
  const {
    downloadTranslatedAsPDF,
    downloadTranslatedAsTxt,
    downloadTranslatedAsDocx,
  } = useDownloadDocsService();

  const [searchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const fileIdFromParams = searchParams.get('fileId');

  const parentRef = useRef<HTMLDivElement>(null);
  const [markdown, setMarkdown] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasNextPage, setHasNextPage] = useState<boolean>(true);
  const paragraphs = useRef<Map<number, string[]>>(new Map());
  const currentPageIndexRef = useRef<number>(1);
  const hasSplitsRef = useRef<boolean>(true);
  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });
  const { activePdfID, setShowPdfViewer, setShowDocumentChat } = useMainStore([
    'activePdfID',
    'setShowPdfViewer',
    'setShowDocumentChat',
  ]);
  const { mutateAsync: downloadTranslatedAsPDFMutation } = useMutation(
    downloadTranslatedAsPDF,
  );
  const { mutateAsync: downloadTranslatedAsTxtMutation } = useMutation(
    downloadTranslatedAsTxt,
  );
  const { mutateAsync: downloadTranslatedAsDocxMutation } = useMutation(
    downloadTranslatedAsDocx,
  );

  const fullTranslatedMarkdownText = parentRef.current?.innerText || '';

  const handlePdfDownload = () => {
    downloadTranslatedAsPDFMutation(
      {
        document_id: translatedMarkdownData._id,
      },
      {
        onSuccess: (response: any) => {
          const blob = new Blob([response], {
            type: 'application/pdf',
          });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${activePdfID?.file?.file_name || 'Document'}_${translationTargetLanguage.label}.pdf`;
          link.click();
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  const handleTxtDownload = async () => {
    downloadTranslatedAsTxtMutation(
      {
        document_id: translatedMarkdownData._id,
      },
      {
        onSuccess: (response: any) => {
          const blob = new Blob([response], {
            type: 'text/plain',
          });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${activePdfID?.file?.file_name || 'Document'}_${translationTargetLanguage.label}.txt`;
          link.click();
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  const handleDocxDownload = async () => {
    downloadTranslatedAsDocxMutation(
      {
        document_id: translatedMarkdownData._id,
      },
      {
        onSuccess: (response: any) => {
          const blob = new Blob([response], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${activePdfID?.file?.file_name || 'Document'}_${translationTargetLanguage.label}.docx`;
          link.click();
        },
        onError: (error: any) => {
          console.error(error);
        },
      },
    );
  };

  const getNextParagraph = useCallback(async () => {
    if (
      isSaving ||
      !hasNextPage ||
      !fileIdFromParams ||
      paragraphs.current.has(currentPageIndexRef.current)
    )
      return;

    try {
      if (translationLanguage) {
        const response = await getPaginatedTranslateDocs({
          file_id: fileIdFromParams,
          target_translation_iso_code: translationLanguage,
          page: currentPageIndexRef.current,
          limit: 5,
        });

        const translationData = response.data[0];

        setIsTranslatingTranscript(false);
        setTranslatedMarkdownData({
          _id: translationData._id,
          original_document_id: translationData.document_id,
        });

        if (currentPageIndexRef.current <= response.metadata.total_pages) {
          hasSplitsRef.current = true;

          const fullMarkdown = translationData.content.map((item) =>
            item.splits
              .map((split) => {
                const { sentence } = split;

                if (/^#{1,6}\s/.test(sentence)) {
                  return `\n${sentence} \n`;
                }
                return sentence;
              })
              .join(' ')
              .replace(/\n(#{1,6}\s[^\n]+)\n/g, '\n$1 \n')
              .replace(/(?<=\S)\s(#{2,6}\s)/g, '\n$1'),
          );

          setMarkdown((prev) => [...prev, ...fullMarkdown]);
          paragraphs.current.set(currentPageIndexRef.current, fullMarkdown);
          currentPageIndexRef.current += 1;
        } else {
          setHasNextPage(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, [isSaving, hasNextPage, fileIdFromParams, translationLanguage]);

  const abortController = new AbortController();

  const handleGetTranslationProgress = async (language: SelectedLanguage) => {
    try {
      const pollTranslateProgress = async (retryInterval: number = 1000) => {
        try {
          if (abortController.signal.aborted) {
            setIsTranslatingTranscript(false);
            return;
          }

          const response = await getTranslateProgress({
            process_id: fileIdFromParams!,
            language: language.value,
          });

          setTranslatedProgress(
            getTotalPercentage([response.data.progress_percent_whole || 0]),
          );

          if (response.data.progress_percent_whole === 100) {
            setIsTranslatingTranscript(false);
            paragraphs.current.clear();
            currentPageIndexRef.current = 1;
            setMarkdown([]);
            getNextParagraph();
            return response;
          }

          setTimeout(() => {
            pollTranslateProgress(retryInterval);
          }, retryInterval);
        } catch (error) {
          if (abortController.signal.aborted) return;
          setTimeout(() => {
            pollTranslateProgress(retryInterval);
          }, retryInterval);
        }
      };

      await pollTranslateProgress();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const isTranslated = fileTranslatedData?.some(
      (file) => file.language_code === translationLanguage,
    );

    if (isTranslatingTranscript && !isTranslated && translationLanguage) {
      const language = languageOptionsDocs.find(
        (lang) => lang.value.toLocaleLowerCase() === translationLanguage,
      );

      if (language) {
        handleGetTranslationProgress(language);
      }
    }
    return () => abortController.abort();
  }, [isTranslatingTranscript, translationLanguage]);

  useEffect(() => {
    if (translationLanguage && !isTranslatingTranscript) {
      paragraphs.current.clear();
      currentPageIndexRef.current = 1;
      setMarkdown([]);
      getNextParagraph();
      setHideTranslatedData(false);
    } else if (translationLanguage && isTranslatingTranscript) {
      setIsTranslatingTranscript(true);
      setHideTranslatedData(false);
    } else {
      paragraphs.current.clear();
      setMarkdown([]);

      setIsTranslatingTranscript(false);
      setHideTranslatedData(true);
    }
  }, [translationLanguage, fileIdFromParams]);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      getNextParagraph();
    }
  }, [bottomInView]);

  const handleSave = async (
    objectId: number,
    editedParagraph: UpdatedTranslatedMarkdownText[],
  ) => {
    const payload = {
      language_translation_iso_code: translationLanguage!,
      object_id: objectId,
      edited_sentence: editedParagraph,
    };

    try {
      await updateTranslatedDocs(payload, fileIdFromParams!);

      const pollEditProgress = async (retryInterval: number = 1000) => {
        try {
          const response = await getEditTranslateProgress({
            _id: fileIdFromParams!,
            language_translation_iso_code: translationLanguage!,
          });

          if (response.data.length === 2 && response.data[0] === 100) {
            paragraphs.current.clear();
            currentPageIndexRef.current = 1;
            setMarkdown([]);
            setIsSaving(false);
            await getNextParagraph();
            return;
          }

          setTimeout(() => {
            pollEditProgress(retryInterval);
          }, retryInterval);
        } catch (error) {
          setTimeout(() => {
            pollEditProgress(retryInterval);
          }, retryInterval);
        }
      };

      await pollEditProgress();
    } catch (error) {
      console.error(error);
    }
  };

  if (isUploadingFile || uploadToApp.UploadedFiles.length !== 0) {
    setShowPdfViewer(false);
    setShowDocumentChat(false);

    return <ErrorPage />;
  }

  return (
    <div className="select-none bg-background-main px-4 w-full flex flex-col items-start justify-between border-b border-stroke-card h-full">
      <div className={cn('flex justify-between py-4 w-full')}>
        {!hideTranslatedData && <LanguageDropdownButton />}

        {!hideTranslatedData && markdown.length > 0 && (
          <div className="flex items-center">
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button
                  id="copy-button-results"
                  className="rounded-full p-0 px-2 hover:bg-hover-main"
                  variant="ghost"
                  icon={
                    <Icon.CopyWithAi className="w-5 h-5 text-text-paragraph" />
                  }
                  onClick={() => copyText(fullTranslatedMarkdownText || '')}
                />
              </HoverCardTrigger>
              <HoverCardContent className="w-fit py-1 px-2" align="center">
                <p>Copy</p>
              </HoverCardContent>
            </HoverCard>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Button
                      id="download-button-results"
                      className="rounded-full p-0 px-2 hover:bg-hover-main"
                      variant="ghost"
                      icon={
                        <Icon.Download className="w-5 h-5 text-text-paragraph" />
                      }
                    />
                  </HoverCardTrigger>
                  <HoverCardContent className="w-fit py-1 px-2" align="center">
                    <p>Download</p>
                  </HoverCardContent>
                </HoverCard>
              </DropdownMenuTrigger>
              <DropdownMenuContent className=" px-2">
                <DropdownMenuItem
                  id="translated-markdown-download-pdf"
                  key="pdf"
                  textValue="pdf"
                  className="cursor-pointer"
                  onClick={() => {
                    handlePdfDownload();
                  }}
                >
                  Download as PDF
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="translated-markdown-download-txt"
                  key="txt"
                  textValue="txt"
                  className="cursor-pointer"
                  onClick={() => {
                    handleTxtDownload();
                  }}
                >
                  Download as TXT
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="translated-markdown-download-docx"
                  key="docx"
                  textValue="docx"
                  className="cursor-pointer"
                  onClick={() => {
                    handleDocxDownload();
                  }}
                >
                  Download as DOCX
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      {/* Result */}
      <div
        className={cn(
          'h-[calc(100vh-90px)] overflow-y-auto scrollbar w-full flex flex-col text-start justify-start px-3 space-y-3 text-text-paragraph',
          !hideTranslatedData && 'px-10 my-5 h-[calc(100vh-148px)]',
        )}
        ref={parentRef}
      >
        {hideTranslatedData ? (
          <div className="flex flex-col w-full">
            <p className="font-semibold text-[32px] leading-10">
              {chatLang.translate.heading}
            </p>
            <p className="text-sm">{chatLang.translate.subheading}</p>

            <div className="flex w-full mt-5">
              <LanguageDropdown languageOptions={languageOptionsDocs} />
            </div>
          </div>
        ) : markdown.length > 0 ? (
          markdown.map((item, index) => (
            <SingleTranslateDocument
              key={`translate-md-p-${index}`}
              translatedParagraphArray={paragraphs}
              translatedParagraph={item}
              translatedParagraphId={index}
              handleSave={handleSave}
              // setCurrentPageIndex={setCurrentPageIndex}
              setMarkdown={setMarkdown}
              setIsSaving={setIsSaving}
              parentRef={parentRef}
            />
          ))
        ) : (
          <LearnComponentSkeleton
            skeletonNumber={25}
            skeletonClassName="w-full mt-5"
            parentClassName="p-0"
          />
        )}

        {markdown.length !== 0 && <div ref={bottomRef} className="h-1" />}
      </div>
    </div>
  );
};
export default TranslateDocument;
