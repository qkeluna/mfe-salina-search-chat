/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable consistent-return */
/* eslint-disable no-lonely-if */
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useState } from 'react';

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

const usePDFjsHandler = () => {
  const { theme } = useTheme();
  const { activePdfID, setActivePdfID, setCurrentPage } = useMainStore([
    'activePdfID',
    'setActivePdfID',
    'setCurrentPage',
  ]);

  const [zoomLevel, setZoomLevel] = useState<number>(75);

  const getActualTheme = () => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    return theme;
  };

  // Send theme to iframe when it loads or theme changes
  const sendThemeToIframe = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    if (!pdfRef) return;

    if (pdfRef.current?.contentWindow) {
      pdfRef.current.contentWindow.postMessage(
        { type: 'THEME_CHANGE', theme: getActualTheme() },
        '*',
      );
    }
  };

  // Gets the total number of pages in the document
  const getTotalPages = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ): Promise<number | null> => {
    if (!pdfRef) return Promise.resolve(null);

    return new Promise((resolve) => {
      if (pdfRef.current?.contentWindow) {
        const pdfWindow = pdfRef.current.contentWindow as PDFWindow;

        // Check if PDFViewerApplication exists and pagesCount is already available
        if (pdfWindow.PDFViewerApplication?.pagesCount) {
          resolve(pdfWindow.PDFViewerApplication.pagesCount);
          return;
        }

        // Listen for the documentloaded event when PDF is fully loaded
        const handleDocumentLoaded = () => {
          if (pdfWindow.PDFViewerApplication?.pagesCount) {
            resolve(pdfWindow.PDFViewerApplication.pagesCount);
          } else {
            if (pdfWindow.PDFViewerApplication?.pdfDocument?.numPages) {
              resolve(pdfWindow.PDFViewerApplication.pdfDocument.numPages);
            } else {
              resolve(null);
            }
          }
          // Clean up the event listener after handling
          pdfWindow.PDFViewerApplication.eventBus.off(
            'documentloaded',
            handleDocumentLoaded,
          );
        };

        // Listen for the documentloaded event
        if (pdfWindow.PDFViewerApplication?.eventBus) {
          pdfWindow.PDFViewerApplication.eventBus.on(
            'documentloaded',
            handleDocumentLoaded,
          );
        } else {
          // Fallback: poll for the pagesCount to be available
          let retryCount = 0;
          const maxRetries = 50; // 5 seconds total
          const pollForPagesCount = () => {
            if (retryCount >= maxRetries) {
              console.warn('Timeout waiting for PDF to load');
              resolve(null);
              return;
            }
            if (pdfWindow.PDFViewerApplication?.pagesCount) {
              resolve(pdfWindow.PDFViewerApplication.pagesCount);
            } else if (pdfWindow.PDFViewerApplication?.pdfDocument?.numPages) {
              resolve(pdfWindow.PDFViewerApplication.pdfDocument.numPages);
            } else {
              retryCount += 1;
              setTimeout(pollForPagesCount, 100);
            }
          };
          pollForPagesCount();
        }
      } else {
        resolve(null);
      }
    });
  };

  // Set specific zoom level and update zoom level state
  const setZoom = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
    zoomPercentage: number,
  ) => {
    if (!pdfRef?.current?.contentWindow) return;

    const pdfWindow = pdfRef.current.contentWindow as PDFWindow;
    if (pdfWindow.PDFViewerApplication?.pdfViewer) {
      const scaleValue = zoomPercentage / 100;
      pdfWindow.PDFViewerApplication.pdfViewer.currentScaleValue = scaleValue;

      setZoomLevel(zoomPercentage);
    }
  };

  // Setup page change listener to update the page number in the pdf viewer
  const setupPageChangeListener = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    if (!pdfRef?.current?.contentWindow) return;

    const pdfWindow = pdfRef.current.contentWindow as PDFWindow;
    const eventBus = pdfWindow.PDFViewerApplication?.eventBus;
    if (!eventBus) return;

    const handlePageChange = (evt: any) => {
      const newPage =
        evt?.pageNumber ??
        pdfWindow.PDFViewerApplication?.pdfViewer?.currentPageNumber;

      if (!newPage || newPage === activePdfID?.currentPage) return;

      setCurrentPage(newPage);
    };

    eventBus.on('pagechanging', handlePageChange);

    return () => {
      eventBus.off('pagechanging', handlePageChange);
    };
  };

  // Enhanced handleIframeLoad function
  const handleIframeLoad = async (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    // Small delay to ensure iframe is fully loaded
    setTimeout(async () => {
      sendThemeToIframe(pdfRef);
      setCurrentPage(1);

      try {
        const totalPages = await getTotalPages(pdfRef);
        if (totalPages) {
          setActivePdfID({
            ...activePdfID,
            totalPages,
          });
        }

        setZoom(pdfRef, zoomLevel);

        // Setup page change listener after PDF is loaded
        setupPageChangeListener(pdfRef);
      } catch (error) {
        console.error('Error getting total pages:', error);
      }
    }, 100);
  };

  // Downloads the document using PDF.js built-in download functionality or fallback to browser's native download API
  const handleDownload = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    if (!pdfRef) return;

    if (pdfRef.current?.contentWindow) {
      const pdfWindow = pdfRef.current.contentWindow as PDFWindow;

      if (pdfWindow.PDFViewerApplication) {
        pdfWindow.PDFViewerApplication.downloadOrSave();
      } else {
        // Fallback: create a simple download link using the PDF URL
        if (activePdfID?.file?.url) {
          const link = document.createElement('a');
          link.href = activePdfID.file.url;
          link.download = activePdfID.file.file_name || 'document.pdf';
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }
    }
  };

  // Views the document in fullscreen using PDF.js built-in presentation mode or fallback to browser's native fullscreen API
  const handleFullscreen = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    if (!pdfRef) return;

    if (pdfRef.current?.contentWindow) {
      const pdfWindow = pdfRef.current.contentWindow as PDFWindow;

      // Use PDF.js built-in presentation mode (fullscreen)
      if (pdfWindow.PDFViewerApplication) {
        pdfWindow.PDFViewerApplication.requestPresentationMode();
      } else {
        // Fallback: use browser's native fullscreen API on the iframe
        if (pdfRef.current.requestFullscreen) {
          pdfRef.current.requestFullscreen();
        }
      }
    }
  };

  // Zoom in by 25% and max 400%
  const handleZoomIn = (pdfRef: React.RefObject<HTMLIFrameElement> | null) => {
    const currentZoom = zoomLevel;
    const newZoom = Math.min(currentZoom + 25, 400);
    setZoom(pdfRef, newZoom);
  };

  // Zoom out by 25% and min 50%
  const handleZoomOut = (pdfRef: React.RefObject<HTMLIFrameElement> | null) => {
    const currentZoom = zoomLevel;
    const newZoom = Math.max(currentZoom - 25, 50);
    setZoom(pdfRef, newZoom);
  };

  // highlight an array of strings in the pdf viewer
  const highlightTextInPDF = (
    iframe: HTMLIFrameElement,
    querySentence: string[],
  ): void => {
    const iframeWindow = iframe.contentWindow as PDFWindow;
    if (!iframeWindow || !iframeWindow.PDFViewerApplication) return;

    const { PDFViewerApplication } = iframeWindow;
    if (!PDFViewerApplication.initialized || !PDFViewerApplication.eventBus) {
      setTimeout(() => highlightTextInPDF(iframe, querySentence), 100);
      return;
    }

    // Helper: attempt highlighting with event-driven result detection
    const attemptHighlight = (query: string | string[]): Promise<boolean> => {
      return new Promise((resolve) => {
        const q = Array.isArray(query) ? query.join(' ') : query;
        let done = false;
        let totalMatches = 0;

        const cleanup = (found: boolean) => {
          if (done) return;
          done = true;
          PDFViewerApplication.eventBus.off(
            'updatefindcontrolstate',
            onControl,
          );
          PDFViewerApplication.eventBus.off('updatefindmatchescount', onCount);
          resolve(found);
        };

        const onControl = (event: any) => {
          const state = event?.state; // 0 FOUND, 1 NOT_FOUND, 2 WRAPPED, 3 PENDING
          if (state === 0 || state === 2) {
            cleanup(true);
          } else if (state === 1) {
            cleanup(false);
          }
        };

        const onCount = (event: any) => {
          totalMatches = event?.matchesCount?.total || 0;
        };

        PDFViewerApplication.eventBus.on('updatefindcontrolstate', onControl);
        PDFViewerApplication.eventBus.on('updatefindmatchescount', onCount);

        PDFViewerApplication.eventBus.dispatch('find', {
          type: 'find',
          query: q,
          caseSensitive: false,
          findPrevious: false,
          highlightAll: true,
          phraseSearch: true,
        });

        // Fallback timeout if control-state doesn’t resolve decisively
        setTimeout(() => cleanup(totalMatches > 0), 1000);
      });
    };

    // Helper: split text into sentences and take first 5 candidates
    const splitTextIntoSentences = (text: string): string[] => {
      const normalized = text.replace(/\s+/g, ' ').trim();
      if (!normalized) return [];

      const sentences = normalized
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 5);

      const candidates: string[] = [];
      candidates.push(...sentences.slice(0, 5));

      // Add pairs of sentences for longer context
      for (let i = 0; i < Math.min(sentences.length - 1, 3); i += 1) {
        candidates.push(`${sentences[i]} ${sentences[i + 1]}`);
      }

      return candidates;
    };

    // Main highlighting logic with fallback
    const performHighlighting = async () => {
      if (!querySentence || querySentence.length === 0) return;

      // Check first if there is an exact match using the whole text
      try {
        const exactMatchFound = await attemptHighlight(querySentence);
        if (exactMatchFound) return;
      } catch (error) {
        console.warn('Error in exact match attempt:', error);
      }

      // If no exact match, try the first 5 sentences of the combined text
      const combined = querySentence.join(' ');
      const candidates = splitTextIntoSentences(combined);

      // Test all candidates and find the longest successful match
      let longestMatch = '';
      for (const candidate of candidates) {
        try {
          const found = await attemptHighlight(candidate);
          if (found && candidate.length > longestMatch.length) {
            longestMatch = candidate;
          }
        } catch (error) {
          console.warn('Error with candidate:', error);
        }
      }

      // If found matches, highlight the longest one
      if (longestMatch) {
        await attemptHighlight(longestMatch);
      }
    };

    // Execute
    performHighlighting().catch((error) => {
      console.error('Error during PDF highlighting:', error);
    });
  };

  return {
    sendThemeToIframe,
    handleIframeLoad,
    handleDownload,
    handleFullscreen,
    getTotalPages,
    handleZoomIn,
    handleZoomOut,
    setZoom,
    zoomLevel,
    setupPageChangeListener,
    highlightTextInPDF,
  };
};

export default usePDFjsHandler;
