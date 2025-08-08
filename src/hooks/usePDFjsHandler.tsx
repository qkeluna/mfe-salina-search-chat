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
  const { activePdfID, setActivePdfID, setQuerySentence } = useMainStore([
    'activePdfID',
    'setActivePdfID',
    'setQuerySentence',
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
    currentTotalPages: number,
  ) => {
    if (!pdfRef?.current?.contentWindow) return;

    const pdfWindow = pdfRef.current.contentWindow as PDFWindow;

    if (pdfWindow.PDFViewerApplication?.eventBus) {
      // Listen for page changes
      const handlePageChange = () => {
        const currentPage =
          pdfWindow.PDFViewerApplication?.pdfViewer?.currentPageNumber;

        if (currentPage) {
          // clear the query sentence when page changes to prevent locking to page number when scrolling
          setQuerySentence([]);

          setActivePdfID({
            ...activePdfID,
            page: currentPage,
            totalPages: currentTotalPages,
          });
        }
      };

      // Listen for various page change events
      pdfWindow.PDFViewerApplication.eventBus.on(
        'pagechanging',
        handlePageChange,
      );
      pdfWindow.PDFViewerApplication.eventBus.on(
        'pagerendered',
        handlePageChange,
      );

      // Return cleanup function
      return () => {
        pdfWindow.PDFViewerApplication.eventBus.off(
          'pagechanging',
          handlePageChange,
        );
        pdfWindow.PDFViewerApplication.eventBus.off(
          'pagerendered',
          handlePageChange,
        );
      };
    }
  };

  // Enhanced handleIframeLoad function
  const handleIframeLoad = async (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    // Small delay to ensure iframe is fully loaded
    setTimeout(async () => {
      sendThemeToIframe(pdfRef);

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
        setupPageChangeListener(pdfRef, totalPages || 0);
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
  };
};

export default usePDFjsHandler;
