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
import { useDownloadDocsService } from '@/dataServices/bebot/downloadDocs';
import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { copyText } from '@/lib/helpers/copyText';
import { getTotalPercentage } from '@/lib/helpers/stringHelpers';
import { chatLang } from '@/lib/lang/chatLang';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
// import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useWebSocket } from '@/providers/WebsocketProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import {
  TranslatedMarkdownText,
  UpdatedTranslatedMarkdownText,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';
import { TooltipWrapper } from '../Wrappers';
import LanguageDropdown from './LanguageDropdown';
import LanguageDropdownButton from './LanguageDropdownButton';
import SingleTranslateDocument from './SingleTranslateDocument';
import TranslateLanguageButton from './TranslateLanguageButton';

const TranslateDocument = () => {
  const { socket } = useWebSocket();

  const {
    translationTargetLanguage,
    hideTranslatedData,
    translatedMarkdownData,
    isTranslatingTranscript,
    translatedProgress,
    setIsTranslatingTranscript,
    setTranslatedMarkdownData,
    setTranslatedProgress,
    setHideTranslatedData,
    // fileTranslatedData,
    // setFileTranslatedData,
    isPolling,
    setIsPolling,
    // currentPollingController,
    // setCurrentPollingController,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'translatedMarkdownData',
    'isTranslatingTranscript',
    'translatedProgress',
    'setIsTranslatingTranscript',
    'setTranslatedMarkdownData',
    'setTranslatedProgress',
    'setHideTranslatedData',
    // 'fileTranslatedData',
    // 'setFileTranslatedData',
    'isPolling',
    'setIsPolling',
    // 'currentPollingController',
    // 'setCurrentPollingController',
  ]);

  const { activePdfID } = useMainStore(['activePdfID']);

  const {
    updateTranslatedDocs,
    getPaginatedTranslateDocs,
    // getTranslateProgress,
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
  // const abortControllerRef = useRef(new AbortController());

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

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

  const getNextParagraph = useCallback(
    async (forceRefresh: boolean = false) => {
      if (
        isSaving ||
        (!forceRefresh && !hasNextPage) ||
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

          if (currentPageIndexRef.current < response.metadata.total_pages) {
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
            setHasNextPage(true);
          } else {
            if (currentPageIndexRef.current === response.metadata.total_pages) {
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
            }
            setHasNextPage(false);
          }
        }
      } catch (error) {
        console.error(error);
      }
    },
    [isSaving, hasNextPage, fileIdFromParams, translationLanguage],
  );

  // TODO: uncomment this if polling is needed / remove completely if not needed
  // Handle polling to get the translation progress for a document
  // Ensure polling continues even when switching tabs
  // const handleGetTranslationProgress = async (language: SelectedLanguage) => {
  //   if (isPolling) return;

  //   const controller = new AbortController();
  //   setCurrentPollingController(controller);
  //   setIsPolling(true);

  //   try {
  //     const pollTranslateProgress = async (retryInterval: number = 1000) => {
  //       try {
  //         if (abortControllerRef.current.signal.aborted) {
  //           setIsTranslatingTranscript(false);
  //           return;
  //         }

  //         const response = await getTranslateProgress({
  //           process_id: fileIdFromParams!,
  //           language: language.value,
  //         });

  //         const currentProgress = translatedProgress;

  //         if (
  //           currentProgress &&
  //           currentProgress >= response.data.progress_percent_whole
  //         )
  //           return;

  //         setTranslatedProgress(
  //           getTotalPercentage([response.data.progress_percent_whole || 0]),
  //         );

  //         if (
  //           response.data.progress_percent_whole === 100 ||
  //           response.data.progress_percent_whole === 100.0
  //         ) {
  //           setIsPolling(false);
  //           setIsTranslatingTranscript(false);

  //           setFileTranslatedData([
  //             ...fileTranslatedData,
  //             {
  //               language_code: language.value.toLocaleLowerCase(),
  //               language: language.label,
  //             },
  //           ]);

  //           return response;
  //         }

  //         const timeoutId = setTimeout(() => {
  //           pollTranslateProgress(retryInterval);
  //         }, retryInterval);

  //         controller.signal.addEventListener('abort', () => {
  //           clearTimeout(timeoutId);
  //         });
  //       } catch (error) {
  //         if (abortControllerRef.current.signal.aborted) return;

  //         const timeoutId = setTimeout(() => {
  //           pollTranslateProgress(retryInterval);
  //         }, retryInterval);

  //         controller.signal.addEventListener('abort', () => {
  //           clearTimeout(timeoutId);
  //         });
  //       } finally {
  //         setTranslatedProgress(0);
  //       }
  //     };

  //     await pollTranslateProgress();
  //   } catch (error) {
  //     console.error(error);
  //     setIsPolling(false);
  //   }
  // };

  // TODO: comment / remove this if polling is needed
  // const handleGetTranslationProgress = async (language: SelectedLanguage) => {
  //   try {
  //     const response = await getTranslateProgress({
  //       process_id: fileIdFromParams!,
  //       language: language.value,
  //     });

  //     const currentProgress = translatedProgress;

  //     if (
  //       currentProgress &&
  //       currentProgress >= response.data.progress_percent_whole
  //     )
  //       return;

  //     setTranslatedProgress(
  //       getTotalPercentage([response.data.progress_percent_whole || 0]),
  //     );

  //     if (
  //       response.data.progress_percent_whole === 100 ||
  //       response.data.progress_percent_whole === 100.0
  //     ) {
  //       setIsPolling(false);
  //       setIsTranslatingTranscript(false);

  //       setFileTranslatedData([
  //         ...fileTranslatedData,
  //         {
  //           language_code: language.value.toLocaleLowerCase(),
  //           language: language.label,
  //         },
  //       ]);
  //     }

  //     return response;
  //   } catch (error) {
  //     console.error('Error getting translation progress:', error);
  //   }
  // };

  // Handle processing of websocket translate data
  const processWebSocketTranslateData = useCallback(
    (rawData: string) => {
      try {
        const translationDataArray: TranslatedMarkdownText[] =
          JSON.parse(rawData);

        translationDataArray.forEach((translationData) => {
          const formattedMarkdown = translationData.splits
            .map((split) => {
              const { sentence } = split;

              if (/^#{1,6}\s/.test(sentence)) {
                return `\n${sentence} \n`;
              }
              return sentence;
            })
            .join(' ')
            .replace(/\n(#{1,6}\s[^\n]+)\n/g, '\n$1 \n')
            .replace(/(?<=\S)\s(#{2,6}\s)/g, '\n$1');

          setMarkdown((prev) => [...prev, formattedMarkdown]);

          paragraphs.current.set(paragraphs.current.size + 1, [
            formattedMarkdown,
          ]);
        });
      } catch (error) {
        console.error('Error parsing websocket translation data:', error);
      }
    },
    [setMarkdown],
  );

  // TODO: uncomment this if polling is needed / remove completely if not needed
  // useEffect(() => {
  //   const isTranslated = fileTranslatedData?.some(
  //     (file) => file.language_code === translationLanguage,
  //   );

  //   if (isTranslatingTranscript && !isTranslated && translationLanguage) {
  //     const language = languageOptionsDocs.find(
  //       (lang) => lang.value.toLocaleLowerCase() === translationLanguage,
  //     );

  //     if (language) {
  //       handleGetTranslationProgress(language);
  //     }
  //   }

  //   return () => {
  //     if (!translationLanguage) {
  //       currentPollingController?.abort();
  //       setIsPolling(false);
  //       setCurrentPollingController(null);
  //     }
  //   };
  // }, [isTranslatingTranscript, translationLanguage]);

  useEffect(() => {
    const handleTranslateData = async (data: any) => {
      // console.log('translate data from websocket:', data);

      if (typeof data === 'string') {
        processWebSocketTranslateData(data);
      } else if (Array.isArray(data) && data.length > 0) {
        processWebSocketTranslateData(JSON.stringify(data));
      }

      // TODO: uncomment this if polling is needed / remove completely if not needed
      // if (translationLanguage) {
      //   const language = languageOptionsDocs.find(
      //     (lang) => lang.value.toLocaleLowerCase() === translationLanguage,
      //   );

      //   if (language) {
      //     await handleGetTranslationProgress(language);
      //   }
      // }
    };

    const handleFileTranslationComplete = async (data: any) => {
      const fileTranslationData = JSON.parse(data) as {
        status: string;
        file_id: string;
        language_code: string;
        total_paragraphs: number;
      };

      if (fileTranslationData.status === 'completed') {
        setTranslatedProgress(100);

        paragraphs.current.clear();
        currentPageIndexRef.current = 1;
        setMarkdown([]);
        setHasNextPage(true);
        setIsSaving(false);

        await getNextParagraph(true);

        setIsTranslatingTranscript(false);
        setHideTranslatedData(false);
      }
    };

    const handleTranslateProgress = (data: any) => {
      const translateProgressData = JSON.parse(data) as {
        status: string;
        progress: {
          total: number;
          completed: number;
          percentage: number;
          percentDone: string;
          percentDoneAsNumber: number;
        };
        file_id: string;
        language_code: string;
      };

      if (translateProgressData.progress.percentage === 100) {
        setIsPolling(false);
      } else {
        setTranslatedProgress(
          getTotalPercentage([translateProgressData.progress.percentage || 0]),
        );
      }
    };

    socket.on('translate', handleTranslateData);
    socket.on('file_translation_complete', handleFileTranslationComplete);
    socket.on('translate_progress', handleTranslateProgress);

    return () => {
      socket.off('translate', handleTranslateData);
      socket.off('file_translation_complete', handleFileTranslationComplete);
      socket.off('translate_progress', handleTranslateProgress);
    };
  }, [socket, processWebSocketTranslateData, translationLanguage]);

  useEffect(() => {
    if (translationLanguage && !isTranslatingTranscript) {
      if (isPolling) {
        return;
      }

      paragraphs.current.clear();
      currentPageIndexRef.current = 1;
      setMarkdown([]);
      getNextParagraph(true);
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

  // Handle display of markdown after polling completes
  // useEffect(() => {
  //   if (
  //     !isPolling &&
  //     translationLanguage &&
  //     !isTranslatingTranscript &&
  //     markdown.length === 0
  //   ) {
  //     // paragraphs.current.clear();
  //     // currentPageIndexRef.current = 1;
  //     // getNextParagraph();
  //     // console.log('Translation complete');
  //   }
  // }, [isPolling, translationLanguage, isTranslatingTranscript]);

  useEffect(() => {
    if (bottomInView && hasNextPage && !isTranslatingTranscript) {
      getNextParagraph(true);
    }
  }, [bottomInView, hasNextPage, isTranslatingTranscript]);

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

  // if (isUploadingFile || uploadToApp.UploadedFiles.length !== 0) {
  //   setShowPdfViewer(false);
  //   setShowDocumentChat(false);

  //   return <ErrorPage />;
  // }

  return (
    <div className="flex h-full w-full select-none flex-col items-start justify-between rounded-b-lg bg-background-main px-4">
      <div className="flex w-full justify-between py-4">
        {!hideTranslatedData && <LanguageDropdownButton />}

        {!hideTranslatedData && markdown.length > 0 && (
          <div className="flex items-center">
            <TooltipWrapper content="Copy" side="bottom">
              <Button
                id="copy-button-results"
                className="rounded-full p-0 px-2 text-text-paragraph hover:bg-stroke-main hover:text-text-paragraph"
                variant="ghost"
                disabled={isTranslatingTranscript}
                icon={<Icon.CopyWithAi className="h-5 w-5" />}
                onClick={() => copyText(fullTranslatedMarkdownText || '')}
              />
            </TooltipWrapper>
            <DropdownMenu>
              <DropdownMenuTrigger disabled={isTranslatingTranscript}>
                <TooltipWrapper content="Download" side="bottom">
                  <Button
                    id="download-button-results"
                    className="rounded-full p-0 px-2 text-text-paragraph hover:bg-stroke-main hover:text-text-paragraph"
                    variant="ghost"
                    disabled={isTranslatingTranscript}
                    icon={<Icon.Download className="h-5 w-5" />}
                  />
                </TooltipWrapper>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="px-2">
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
          'scrollbar flex h-full w-full flex-col justify-start space-y-3 overflow-y-auto px-3 text-start text-text-paragraph',
          !hideTranslatedData && 'my-5 px-10',
        )}
        ref={parentRef}
      >
        {hideTranslatedData ? (
          <div className="flex w-full flex-col">
            <div className="flex w-full items-end justify-between">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-semibold">
                  {chatLang.translate.heading}
                </h2>
                <p className="text-sm">{chatLang.translate.subheading}</p>
              </div>

              <TranslateLanguageButton />
            </div>

            <div className="mt-5 flex w-full">
              <LanguageDropdown languageOptions={languageOptionsDocs} />
            </div>
          </div>
        ) : (
          <>
            {markdown.length > 0 &&
              markdown.map((item, index) => (
                <SingleTranslateDocument
                  key={`translate-md-p-${index}`}
                  translatedParagraphArray={paragraphs}
                  translatedParagraph={item}
                  translatedParagraphId={index}
                  handleSave={handleSave}
                  setMarkdown={setMarkdown}
                  setIsSaving={setIsSaving}
                  parentRef={parentRef}
                />
              ))}

            {(markdown.length === 0 ||
              (isTranslatingTranscript && translatedProgress < 100)) && (
              <LearnComponentSkeleton
                skeletonNumber={markdown.length === 0 ? 16 : 4}
                skeletonClassName="w-full my-2"
                parentClassName="p-0"
              />
            )}
          </>
        )}

        {markdown.length !== 0 && <div ref={bottomRef} className="h-1" />}
      </div>
    </div>
  );
};
export default TranslateDocument;
