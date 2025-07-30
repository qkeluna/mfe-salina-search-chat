/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable radix */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button, Input } from '@/components/ui';
import useMediaQuery from '@/hooks/useMediaQuery';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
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
  const { theme } = useTheme();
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

  const {
    handleIframeLoad,
    sendThemeToIframe,
    handleDownload,
    handleFullscreen,
  } = usePDFjsHandler();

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

  // Send theme when theme changes
  useEffect(() => {
    sendThemeToIframe(pdfRef);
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

          <div className="relative">
            <iframe
              className="scrollbar h-[calc(100vh-63px)] w-full rounded-md !border-0 !bg-background-main !outline-0"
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
          </div>
        </>
      )}
    </motion.div>
  );
};

export default PdfViewer;
