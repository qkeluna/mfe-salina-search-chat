/* eslint-disable no-lonely-if */
/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { Button, Input } from '@/components/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import getUserTranslateService from '@/dataServices/salina/getTranslate';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import {
  MarkdownText,
  useDocumentMarkdownStore,
} from '@/zustand/stores/documentMarkdownStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import MarkdownBlock from './MarkdownBlock';

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

interface Props {
  highlightTextInPDF: (iframe: HTMLIFrameElement) => void;
}

const DocumentMarkdown = ({ highlightTextInPDF }: Props) => {
  const { activePdfID, querySentence, isReferenceClicked, setActivePdfID } =
    useMainStore([
      'activePdfID',
      'querySentence',
      'isReferenceClicked',
      'setActivePdfID',
    ]);
  const { user } = useAuthStore();
  const { isUploadingFile } = useChatStore(['isUploadingFile']);
  const { isSlowProcessDone } = useChatroomStore();
  const { activePdfTab, setActivePdfTab, highlightedBlockId } =
    useDocumentMarkdownStore();

  const { getPDFMarkdown, updatePDFMarkdown } = getUserTranslateService();
  const {
    handleIframeLoad,
    handleDownload,
    handleFullscreen,
    sendThemeToIframe,
  } = usePDFjsHandler();

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState<boolean>(false);
  const [markdown, setMarkdown] = useState<string[]>([]);

  const [hasNextPage, setHasNextPage] = useState<boolean>(true);
  const [newFileId, setNewFileId] = useState<string>('');

  const paragraphs = useRef<Map<number, string[]>>(new Map());
  const previousPdfIDRef = useRef(null);
  const currentPageIndexRef = useRef<number>(1);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<HTMLIFrameElement>(null);
  const blockRefs = useRef<HTMLDivElement | null>(null);

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });
  const { theme } = useTheme();

  const fetchNextParagraph = async () => {
    if (isSaving || paragraphs.current.has(currentPageIndexRef.current)) return;

    if (markdown.length === 0) {
      setIsLoading(true);
    } else {
      setIsLoadingNextPage(true);
    }

    try {
      const response = await getPDFMarkdown({
        file_id: activePdfID.file._id,
        page: currentPageIndexRef.current,
        limit: 10,
      });

      const fullMarkdown = response.data[0].content.map((item) =>
        item.splits
          .map((split) => {
            const sentence = split.sentences;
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

      setHasNextPage(
        currentPageIndexRef.current <= response.metadata.total_pages,
      );
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setIsLoadingNextPage(false);
    }
  };

  const handleSave = async (
    objectId: number,
    editedParagraph: MarkdownText,
  ) => {
    const payload = {
      _id: newFileId || '',
      object_id: objectId,
      edited_sentences: editedParagraph,
      uploaded_by: user._id,
    };

    await updatePDFMarkdown(payload);
    currentPageIndexRef.current = 1;
    fetchNextParagraph();

    setIsSaving(false);
  };

  // Send theme when theme changes
  useEffect(() => {
    sendThemeToIframe(pdfRef);
  }, [theme]);

  // highlight text in the pdf viewer and retain highlights based on markdown input
  useEffect(() => {
    if (
      !pdfRef.current ||
      !activePdfID ||
      querySentence.length === 0 ||
      !isReferenceClicked
    )
      return;

    if (isReferenceClicked) {
      const iframe = pdfRef.current;

      const onIframeLoad = (): void => {
        highlightTextInPDF(iframe);
      };

      iframe.addEventListener('load', onIframeLoad);

      if (
        iframe.contentWindow &&
        (iframe.contentWindow as PDFWindow).PDFViewerApplication
      ) {
        highlightTextInPDF(iframe);
      }

      return () => {
        iframe.removeEventListener('load', onIframeLoad);
      };
    }
  }, [querySentence, activePdfID, isReferenceClicked, activePdfTab]);

  useEffect(() => {
    previousPdfIDRef.current = activePdfID;
    // setIsReferenceClicked(false);
  }, [activePdfID]);

  // scroll to highlighted markdown block
  useEffect(() => {
    if (activePdfTab !== 'document' || !isReferenceClicked || isLoading) return;

    const timeoutId = setTimeout(() => {
      const element = document.getElementById(`block-${highlightedBlockId}`);

      if (element && blockRefs.current !== null) {
        const overflowElement = blockRefs.current;
        const half = (overflowElement?.clientHeight || 0) / 2;
        overflowElement?.scrollTo({
          top: element.offsetTop - half + 180,
          behavior: 'smooth',
        });
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [
    highlightedBlockId,
    blockRefs.current,
    isLoading,
    activePdfTab,
    isReferenceClicked,
  ]);

  // handle multiple attachments in a single chat
  useEffect(() => {
    if (activePdfTab === 'document' && activePdfID) {
      setNewFileId(activePdfID.file._id);

      if (newFileId !== previousPdfIDRef.current) {
        setMarkdown([]);
        paragraphs.current.clear();
        currentPageIndexRef.current = 1;

        setHasNextPage(true);
        setIsLoading(true);
        fetchNextParagraph();

        previousPdfIDRef.current = activePdfID.file._id;
      }
    }
  }, [activePdfTab, activePdfID]);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextParagraph();
    }
  }, [bottomInView, hasNextPage]);

  return (
    <div className="rounded-lg bg-background-main">
      <Tabs
        defaultValue={activePdfTab}
        onValueChange={(value) => setActivePdfTab(value as 'pdf' | 'document')}
      >
        <div className="flex items-center justify-between border-b border-stroke-card bg-background-main px-4">
          <div className="w-[90%] truncate text-sm font-medium">
            {activePdfID?.file?.file_name || ''}
          </div>

          <TabsList className="m-0 h-fit bg-transparent px-0">
            <TabsTrigger
              id="document-tab-pdfviewer"
              value="document"
              disabled={isUploadingFile || !isSlowProcessDone}
              className={cn(
                'relative bg-transparent text-sm font-normal focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:bg-transparent data-[state=inactive]:text-text-paragraph data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=inactive]:hover:text-accent-main',
                activePdfTab === 'document' &&
                  'data-[state=active]:text-accent-main',
              )}
            >
              Doc
              <span
                className={cn(
                  'hidden',
                  activePdfTab === 'document' &&
                    'absolute bottom-[-5px] left-0 block h-[.1rem] w-full bg-accent-main',
                )}
              />
            </TabsTrigger>
            <TabsTrigger
              id="pdf-tab-pdfviewer"
              value="pdf"
              className={cn(
                'relative bg-transparent text-sm font-normal focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:bg-transparent data-[state=inactive]:text-text-paragraph data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=inactive]:hover:text-accent-main',
                activePdfTab === 'pdf' &&
                  'data-[state=active]:text-accent-main',
              )}
            >
              PDF
              <span
                className={cn(
                  'hidden',
                  activePdfTab === 'pdf' &&
                    'absolute bottom-[-5px] left-0 block h-[.1rem] w-full bg-accent-main',
                )}
              />
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent
          className="mt-0 bg-note-card"
          value="document"
          ref={tabContentRef}
        >
          <div
            id="markdown-block-container"
            className="scrollbar h-[calc(100vh-58px)] w-full overflow-y-auto bg-note-card pt-2"
            ref={blockRefs}
          >
            {isSaving || isLoading ? (
              <div className="flex w-full items-center justify-start px-2">
                <LazyLoader />
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="flex w-full items-center justify-start px-2">
                    <LazyLoader />
                  </div>
                }
              >
                {markdown.map((item, index) => (
                  <div key={index} id={`block-${index}`}>
                    <MarkdownBlock
                      paragraphArray={paragraphs}
                      paragraph={item}
                      paragraphID={index}
                      handleSave={handleSave}
                      setMarkdown={setMarkdown}
                      setIsSaving={setIsSaving}
                      tabContentRef={tabContentRef}
                      isLoading={isLoading}
                      activePdfTab={activePdfTab}
                    />
                  </div>
                ))}
              </Suspense>
            )}

            {markdown.length !== 0 && <div ref={bottomRef} className="h-1" />}

            {isLoadingNextPage && (
              <div className="flex w-full items-center justify-center px-2 pb-2">
                <LazyLoader />
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="pdf" className="relative mt-0">
          <iframe
            className="scrollbar h-[calc(100vh-53px)] w-full rounded-b-lg !border-0 !bg-background-main !outline-0"
            title="PDF Viewer"
            ref={pdfRef}
            src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
              activePdfID?.file?.url,
            )}#page=${activePdfID?.page}&pagemode=none`}
            onLoad={() => handleIframeLoad(pdfRef)}
          />

          {/* Left Side Buttons */}
          <div className="absolute left-3 top-[6px] flex items-center justify-center gap-2">
            <Input
              id="page-input-pdfviewer"
              min={1}
              max={activePdfID?.totalPages || 1}
              className="h-6 w-8 bg-input-and-foreground-main p-0 text-center text-sm text-text-paragraph"
              value={activePdfID?.page || 1}
              onChange={(e) => {
                setActivePdfID({
                  ...activePdfID,
                  page: parseInt(e.target.value, 10),
                });
              }}
            />
            <p className="text-sm text-text-paragraph">
              <span className="font-semibold">/</span>{' '}
              {activePdfID?.totalPages || 1}
            </p>
          </div>

          {/* Right Side Buttons */}
          <div className="absolute right-3 top-[2px] flex items-center justify-center gap-1">
            <Button
              id="download-button-pdfviewer"
              className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
              variant="ghost"
              icon={<Icon.Download className="h-5 w-5 text-text-paragraph" />}
              onClick={() => {
                handleDownload(pdfRef);
              }}
            />
            <Button
              id="fullscreen-button-pdfviewer"
              className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
              variant="ghost"
              icon={
                <Icon.FullscreenIcon className="h-5 w-5 text-text-paragraph" />
              }
              onClick={() => {
                handleFullscreen(pdfRef);
              }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DocumentMarkdown;
