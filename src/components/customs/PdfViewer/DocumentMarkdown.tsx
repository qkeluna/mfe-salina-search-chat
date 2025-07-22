/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import getUserTranslateService from '@/dataServices/salina/getTranslate';
import { cn } from '@/lib/utils';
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
  const { activePdfID, querySentence, isReferenceClicked } = useMainStore([
    'activePdfID',
    'querySentence',
    'isReferenceClicked',
  ]);
  const { user } = useAuthStore();
  const { isUploadingFile } = useChatStore(['isUploadingFile']);
  const { isSlowProcessDone } = useChatroomStore();
  const { activePdfTab, setActivePdfTab, highlightedBlockId } =
    useDocumentMarkdownStore();

  const { getPDFMarkdown, updatePDFMarkdown } = getUserTranslateService();

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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

  const fetchNextParagraph = async () => {
    if (isSaving || paragraphs.current.has(currentPageIndexRef.current)) return;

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
    <div className="bg-background-main rounded-lg">
      <Tabs
        defaultValue={activePdfTab}
        onValueChange={(value) => setActivePdfTab(value as 'pdf' | 'document')}
      >
        <div className="flex items-center justify-between px-4 border-b border-stroke-card">
          <div className="font-medium text-sm truncate w-[90%]">
            {activePdfID?.file?.file_name || ''}
          </div>

          <TabsList className="bg-transparent h-fit px-0 m-0">
            <TabsTrigger
              id="document-tab-pdfviewer"
              value="document"
              disabled={isUploadingFile || !isSlowProcessDone}
              className={cn(
                'relative text-sm font-normal bg-transparent focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=active]:bg-transparent data-[state=inactive]:hover:text-accent-main data-[state=inactive]:text-text-paragraph',
                activePdfTab === 'document' &&
                  'data-[state=active]:text-accent-main',
              )}
            >
              Doc
              <span
                className={cn(
                  'hidden',
                  activePdfTab === 'document' &&
                    'block absolute bottom-[-5px] left-0 w-full h-[.1rem] bg-accent-main',
                )}
              />
            </TabsTrigger>
            <TabsTrigger
              id="pdf-tab-pdfviewer"
              value="pdf"
              className={cn(
                'relative text-sm font-normal bg-transparent focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=active]:bg-transparent data-[state=inactive]:hover:text-accent-main data-[state=inactive]:text-text-paragraph',
                activePdfTab === 'pdf' &&
                  'data-[state=active]:text-accent-main',
              )}
            >
              PDF
              <span
                className={cn(
                  'hidden',
                  activePdfTab === 'pdf' &&
                    'block absolute bottom-[-5px] left-0 w-full h-[.1rem] bg-accent-main',
                )}
              />
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent className="mt-0" value="document" ref={tabContentRef}>
          <div
            className="h-[calc(100vh-97px)] w-full overflow-y-auto scrollbar rounded-lg pt-2"
            ref={blockRefs}
          >
            {isSaving || isLoading ? (
              <div className="bg-red-500/0 w-full flex justify-start items-center">
                <LazyLoader />
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="bg-red-500/0 w-full flex justify-start items-center">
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
          </div>
        </TabsContent>
        <TabsContent value="pdf" className="mt-1">
          <iframe
            className="w-full h-[calc(100vh-102px)] !border-0 !outline-0 !bg-background-main scrollbar rounded-b-lg"
            title="PDF Viewer"
            ref={pdfRef}
            src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
              activePdfID?.file?.url,
            )}#page=${activePdfID?.page}&pagemode=none`}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DocumentMarkdown;
