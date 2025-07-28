/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable radix */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useDocumentMarkdownStore } from '@/zustand/stores/documentMarkdownStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';
import DocumentMarkdown from './DocumentMarkdown';

interface PdfViewerProps {
  width?: string;
}

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

const PdfViewer = ({ width }: PdfViewerProps) => {
  const pdfRef = useRef<HTMLIFrameElement>(null);
  const ViewerRef = useRef(null);
  const { theme } = useTheme(); // Add theme hook
  const {
    showPdfViewer,
    setShowPdfViewer,
    activePdfID,
    setActivePdfID,
    showAgentSidebar,
    setShowActivitySidebar,
    showFilesSidebar,
    setShowMakeWithAiContent,
    querySentence,
    setQuerySentence,
    isReferenceClicked,
    showMakeWithAiContent,
    activeIcon,
  } = useMainStore([
    'showPdfViewer',
    'setShowPdfViewer',
    'activePdfID',
    'setActivePdfID',
    'showAgentSidebar',
    'setShowActivitySidebar',
    'showFilesSidebar',
    'setShowMakeWithAiContent',
    'querySentence',
    'setQuerySentence',
    'isReferenceClicked',
    'showMakeWithAiContent',
    'activeIcon',
  ]);
  const { activePdfTab } = useDocumentMarkdownStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('/document');

  const isPortrait = useMediaQuery('(orientation: portrait');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    if (ViewerRef && ViewerRef.current) {
      if (showPdfViewer) {
        gsap.to(ViewerRef.current, {
          duration: 0.2,
          x: 0,
          opacity: 1,
          ease: 'power2.inOut',
        });
      } else {
        gsap.to(ViewerRef.current, {
          duration: 0.2,
          x: window.innerWidth,
          opacity: 0,
          ease: 'power2.inOut',
        });
      }
    }
  }, [showPdfViewer]);

  // highlight an array of strings in the pdf viewer
  const highlightTextInPDF = (iframe: HTMLIFrameElement): void => {
    const iframeWindow = iframe.contentWindow as PDFWindow;
    if (!iframeWindow || !iframeWindow.PDFViewerApplication) return;

    const { PDFViewerApplication } = iframeWindow;
    if (PDFViewerApplication.initialized && PDFViewerApplication.eventBus) {
      PDFViewerApplication.eventBus.dispatch('find', {
        type: 'find',
        query: querySentence,
        caseSensitive: false,
        findPrevious: false,
        highlightAll: true,
        phraseSearch: true,
      });
    } else {
      setTimeout(() => highlightTextInPDF(iframe), 100);
    }
  };

  // highlight text in the pdf viewer on reference click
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
  }, [querySentence, activePdfID, isReferenceClicked]);

  let result: string = '';

  if (activeIcon.includes('pdf') && isInDocument && showAgentSidebar) {
    result = width ?? 'hidden';
  } else if (activeIcon.includes('pdf') && !showAgentSidebar) {
    result = width ?? 'hidden';
  } else {
    result = 'hidden';
  }

  // Get the actual theme (resolve 'system' to 'light' or 'dark')
  const getActualTheme = () => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    return theme;
  };

  // Send theme to iframe when it loads or theme changes
  const sendThemeToIframe = () => {
    if (pdfRef.current?.contentWindow) {
      pdfRef.current.contentWindow.postMessage(
        { type: 'THEME_CHANGE', theme: getActualTheme() },
        '*',
      );
    }
  };

  // Send theme when iframe loads
  const handleIframeLoad = () => {
    // Small delay to ensure iframe is fully loaded
    setTimeout(sendThemeToIframe, 100);
  };

  // Send theme when theme changes
  useEffect(() => {
    sendThemeToIframe();
  }, [theme]);

  return (
    <motion.div
      ref={ViewerRef}
      className={cn(
        'relative right-auto h-full rounded-lg bg-background-main text-text-paragraph',
        result,
        (isPortrait || !isDesktopView) && 'absolute right-0 z-10 h-full',
        isInDocument && 'right-0 rounded-lg',
        activePdfTab === 'document' && 'bg-note-card',
        !isDesktopView && isInDocument && 'w-[85%]',
        !showMakeWithAiContent && showPdfViewer && 'w-[98%]',
      )}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, type: 'spring', ease: 'easeOut', delay: 0 }}
    >
      {isInDocument ? (
        <DocumentMarkdown highlightTextInPDF={highlightTextInPDF} />
      ) : (
        <>
          <div className="flex items-center justify-between px-2 py-2">
            <div className="w-[90%] truncate text-lg font-[600]">
              {activePdfID?.file?.file_name || ''}
            </div>

            <FiX
              className="cursor-pointer"
              size={isInDocument ? 30 : 24}
              onClick={() => {
                setActivePdfID(undefined);
                setShowPdfViewer(false);
                setQuerySentence([]);

                if (!showFilesSidebar) {
                  setShowActivitySidebar(true);
                }

                if (pathname.includes('makewithai')) {
                  setShowMakeWithAiContent(true);
                }
              }}
            />
          </div>

          <iframe
            className="scrollbar h-[calc(100vh-63px)] w-full rounded-md !border-0 !bg-background-main !outline-0"
            title="PDF Viewer"
            ref={pdfRef}
            src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
              activePdfID?.file?.url,
            )}#page=${activePdfID?.page}&pagemode=none`}
            onLoad={handleIframeLoad}
          />
        </>
      )}
    </motion.div>
  );
};

export default PdfViewer;
