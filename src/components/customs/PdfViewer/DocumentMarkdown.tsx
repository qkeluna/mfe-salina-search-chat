/* eslint-disable no-lonely-if */
/* eslint-disable no-lonely-if */
/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/use-toast';
import getUserTranslateService from '@/dataServices/salina/getTranslate';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
import { useTextSelection } from '@/hooks/useTextSelection';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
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
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useLocation } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ExplainPopover from '../TextSelection/ExplainPopover';
import CustomPDFToolbar from './CustomPDFToolbar';
import MarkdownBlock from './MarkdownBlock';

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

const DocumentMarkdown = () => {
  const { activePdfID, querySentence, isReferenceClicked } = useMainStore([
    'activePdfID',
    'querySentence',
    'isReferenceClicked',
  ]);
  const { user } = useAuthStore();
  const { isUploadingFile } = useChatStore(['isUploadingFile']);
  const { isSlowProcessDone, setQuery } = useChatroomStore();
  const { activePdfTab, setActivePdfTab, highlightedBlockId } =
    useDocumentMarkdownStore();

  const { getPDFMarkdown, updatePDFMarkdown } = getUserTranslateService();
  const { handleIframeLoad, sendThemeToIframe, highlightTextInPDF } =
    usePDFjsHandler();

  const location = useLocation();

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

  // Text selection functionality for Doc tab
  const { selection, clearSelection, isSelecting } =
    useTextSelection(blockRefs);

  // PDF text selection state
  const [pdfSelection, setPdfSelection] = useState<{
    selectedText: string;
    rect: DOMRect | null;
  } | null>(null);
  const [isPdfSelecting, setIsPdfSelecting] = useState(false);
  const pdfSelectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear PDF selection function
  const clearPdfSelection = useCallback(() => {
    setPdfSelection(null);
    setIsPdfSelecting(false);

    // Clear any pending selection timeout
    if (pdfSelectionTimeoutRef.current) {
      clearTimeout(pdfSelectionTimeoutRef.current);
      pdfSelectionTimeoutRef.current = null;
    }

    // Clear selection in PDF iframe if it exists
    if (pdfRef.current?.contentWindow) {
      try {
        const iframeSelection = pdfRef.current.contentWindow.getSelection();
        if (iframeSelection) {
          iframeSelection.removeAllRanges();
        }
      } catch (error) {
        console.warn('Could not clear PDF iframe selection:', error);
      }
    }
  }, []);

  // Handle PDF text selection
  const handlePdfSelectionChange = useCallback(() => {
    if (!pdfRef.current?.contentWindow) return;

    try {
      const iframeSelection = pdfRef.current.contentWindow.getSelection();

      // Clear any existing timeout to debounce rapid selection changes
      if (pdfSelectionTimeoutRef.current) {
        clearTimeout(pdfSelectionTimeoutRef.current);
        pdfSelectionTimeoutRef.current = null;
      }

      if (!iframeSelection || iframeSelection.rangeCount === 0) {
        // Clear selection after longer delay for PDF to allow click handlers to execute
        pdfSelectionTimeoutRef.current = setTimeout(() => {
          setPdfSelection(null);
          setIsPdfSelecting(false);
        }, 200); // Increased delay from 500ms to 800ms for PDF
        return;
      }

      const selectedText = iframeSelection.toString().trim();

      if (!selectedText) {
        setPdfSelection(null);
        setIsPdfSelecting(false);
        return;
      }

      // Set selecting state immediately
      setIsPdfSelecting(true);

      // Delay showing the popover longer for PDF to ensure selection is complete
      // PDF text selection often takes longer than regular text selection
      pdfSelectionTimeoutRef.current = setTimeout(() => {
        // Double-check that selection still exists after the delay
        const currentSelection = pdfRef.current?.contentWindow?.getSelection();
        if (currentSelection && currentSelection.rangeCount > 0) {
          const range = currentSelection.getRangeAt(0);
          const rect = range.getBoundingClientRect();

          // Convert iframe coordinates to main window coordinates
          const iframeRect = pdfRef.current!.getBoundingClientRect();
          const adjustedRect = new DOMRect(
            rect.left + iframeRect.left,
            rect.top + iframeRect.top,
            rect.width,
            rect.height,
          );

          setPdfSelection({
            selectedText,
            rect: adjustedRect,
          });
          setIsPdfSelecting(false);
        }
      }, 600); // Reduced delay to 600ms for faster PDF popover response
    } catch (error) {
      console.warn('Error handling PDF selection:', error);
    }
  }, []);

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
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });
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

  // Handle text selection explain functionality for Doc tab
  const handleExplainSelection = (selectedText: string) => {
    // Validate we have content
    if (!selectedText || selectedText.trim().length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Text Selected',
        description: 'Please select some text to explain.',
        duration: 3000,
      });
      return;
    }

    // Create explanation query
    const explainQuery = `Please explain this text:\n\n"&nbsp;${selectedText}&nbsp; "`;

    // Set the query in the chatroom store
    setQuery(explainQuery);

    // Instead of navigating, trigger auto-send by updating URL params without navigation
    const searchParams = new URLSearchParams(location.search);
    const fileId = searchParams.get('fileId');
    const rid = searchParams.get('rid');

    if (fileId && rid) {
      // Add autoSend parameter to current URL without navigation
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('autoSend', 'true');

      // Update URL without triggering navigation/reload
      window.history.replaceState({}, '', currentUrl.toString());

      // Manually trigger a custom event to notify the Chat component
      const autoSendEvent = new CustomEvent('triggerAutoSend', {
        detail: { query: explainQuery, fileId, rid, keepSidebarOpen: true },
      });
      window.dispatchEvent(autoSendEvent);
    }

    // Clear the selection after sending
    clearSelection();
  };

  // Handle text selection explain functionality for PDF tab
  const handlePdfExplainSelection = (selectedText: string) => {
    // Validate we have content
    if (!selectedText || selectedText.trim().length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Text Selected',
        description: 'Please select some text to explain.',
        duration: 3000,
      });
      return;
    }

    // Create explanation query
    const explainQuery = `Please explain this text:\n\n"&nbsp;${selectedText}&nbsp; "`;

    // Set the query in the chatroom store
    setQuery(explainQuery);

    // Instead of navigating, trigger auto-send by updating URL params without navigation
    const searchParams = new URLSearchParams(location.search);
    const fileId = searchParams.get('fileId');
    const rid = searchParams.get('rid');

    if (fileId && rid) {
      // Add autoSend parameter to current URL without navigation
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('autoSend', 'true');

      // Update URL without triggering navigation/reload
      window.history.replaceState({}, '', currentUrl.toString());

      // Manually trigger a custom event to notify the Chat component
      const autoSendEvent = new CustomEvent('triggerAutoSend', {
        detail: { query: explainQuery, fileId, rid, keepSidebarOpen: true },
      });
      window.dispatchEvent(autoSendEvent);
    }

    // Clear the PDF selection after sending
    clearPdfSelection();
  };

  // Send theme when theme changes
  useEffect(() => {
    sendThemeToIframe(pdfRef);
  }, [theme]);

  // Set up PDF text selection listeners
  useEffect(() => {
    const iframe = pdfRef.current;
    if (!iframe) return;

    const setupSelectionListeners = () => {
      try {
        const iframeDoc =
          iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          iframeDoc.addEventListener(
            'selectionchange',
            handlePdfSelectionChange,
          );

          // Also listen for mouseup to catch selection changes
          iframeDoc.addEventListener('mouseup', handlePdfSelectionChange);
        }
      } catch (error) {
        console.warn(
          'Could not access iframe document for selection listeners:',
          error,
        );
      }
    };

    const handleIframeLoadForSelection = () => {
      // Small delay to ensure PDF.js is fully loaded
      setTimeout(setupSelectionListeners, 1000);
    };

    // Set up listeners when iframe loads
    iframe.addEventListener('load', handleIframeLoadForSelection);

    // If iframe is already loaded, set up listeners immediately
    if (iframe.contentDocument) {
      setupSelectionListeners();
    }

    return () => {
      iframe.removeEventListener('load', handleIframeLoadForSelection);

      try {
        const iframeDoc =
          iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          iframeDoc.removeEventListener(
            'selectionchange',
            handlePdfSelectionChange,
          );
          iframeDoc.removeEventListener('mouseup', handlePdfSelectionChange);
        }
      } catch (error) {
        console.warn('Could not remove iframe selection listeners:', error);
      }
    };
  }, [handlePdfSelectionChange, activePdfTab]);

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
        highlightTextInPDF(iframe, querySentence);
      };

      iframe.addEventListener('load', onIframeLoad);

      if (
        iframe.contentWindow &&
        (iframe.contentWindow as PDFWindow).PDFViewerApplication
      ) {
        highlightTextInPDF(iframe, querySentence);
      }

      return () => {
        iframe.removeEventListener('load', onIframeLoad);
      };
    }
  }, [querySentence, activePdfID, isReferenceClicked, activePdfTab]);

  useEffect(() => {
    previousPdfIDRef.current = activePdfID;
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
          className={cn(
            'mt-0 bg-[#161616]',
            theme === 'light' && 'bg-note-card',
          )}
          value="document"
          ref={tabContentRef}
        >
          <div
            id="markdown-block-container"
            className={cn(
              'scrollbar h-[calc(100vh-50px)] w-full overflow-y-auto bg-[#161616] pt-2',
              theme === 'light' && 'bg-note-card',
            )}
            ref={blockRefs}
          >
            {isSaving || isLoading ? (
              <div className="flex h-full w-full items-center justify-center px-2">
                <AnimatedLoader
                  className="text-text-paragraph"
                  height={24}
                  width={24}
                />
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

          {/* Text Selection Explain Popover - Only show when selection is complete */}
          {(() => {
            const shouldShowPopover =
              activePdfTab === 'document' && selection && !isSelecting;

            return (
              shouldShowPopover && (
                <ExplainPopover
                  selectedText={selection.selectedText}
                  rect={selection.rect}
                  onExplain={handleExplainSelection}
                  onClose={clearSelection}
                />
              )
            );
          })()}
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

          <CustomPDFToolbar pdfRef={pdfRef} />

          {/* PDF Text Selection Explain Popover - Only show when selection is complete */}
          {(() => {
            const shouldShowPdfPopover =
              activePdfTab === 'pdf' && pdfSelection && !isPdfSelecting;

            return (
              shouldShowPdfPopover && (
                <ExplainPopover
                  selectedText={pdfSelection.selectedText}
                  rect={pdfSelection.rect}
                  onExplain={handlePdfExplainSelection}
                  onClose={clearPdfSelection}
                />
              )
            );
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DocumentMarkdown;
