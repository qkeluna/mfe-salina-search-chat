/* eslint-disable consistent-return */
/* eslint-disable no-lonely-if */
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

const usePDFjsHandler = () => {
  const { theme } = useTheme();
  const { activePdfID, setActivePdfID } = useMainStore([
    'activePdfID',
    'setActivePdfID',
  ]);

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
  ): number | null => {
    if (!pdfRef) return null;

    if (pdfRef.current?.contentWindow) {
      const pdfWindow = pdfRef.current.contentWindow as PDFWindow;

      // Use PDF.js built-in pagesCount property
      if (pdfWindow.PDFViewerApplication) {
        return pdfWindow.PDFViewerApplication.pagesCount || 0;
      }
    }

    return null;
  };

  // Send theme when iframe loads
  const handleIframeLoad = (
    pdfRef: React.RefObject<HTMLIFrameElement> | null,
  ) => {
    // Small delay to ensure iframe is fully loaded
    setTimeout(() => sendThemeToIframe(pdfRef), 100);

    setTimeout(() => {
      const totalPages = getTotalPages(pdfRef);
      if (totalPages) {
        setActivePdfID({
          ...activePdfID,
          totalPages,
        });
      }
    }, 500);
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

  return {
    sendThemeToIframe,
    handleIframeLoad,
    handleDownload,
    handleFullscreen,
    getTotalPages,
  };
};

export default usePDFjsHandler;
