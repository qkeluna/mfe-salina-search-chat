/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable radix */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { bebotUploadService } from '@/dataServices/bebot/upload';
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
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
    isReferenceClicked,
    showMakeWithAiContent,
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
    'isReferenceClicked',
    'showMakeWithAiContent',
  ]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isInDocument = pathname.includes('/document');
  // const isInDocument =
  //   pathname.includes('/document') && !pathname.includes('makewithai');

  const [searchParams] = useSearchParams();
  const fileIdFromParams = searchParams.get('fileId');
  const roomId = searchParams.get('rid');

  const isPortrait = useMediaQuery('(orientation: portrait');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const { getURL } = bebotUploadService();

  const handleGetDocumentUrl = async () => {
    try {
      const response = await getURL({ file_id: fileIdFromParams! });

      if (response.data.length === 0) {
        setShowPdfViewer(false);
        setShowActivitySidebar(true);
        navigate(`${MAIN_ROUTES.CHAT}?rid=${roomId}`, {
          replace: true,
        });

        return;
      }

      setActivePdfID({ file: response.data[0], page: 1 });
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (isInDocument) {
      handleGetDocumentUrl();
    }
  }, [fileIdFromParams]);

  // useEffect(() => {
  //   const handlePdfLoading = () => {
  //     if (pdfRef.current) {
  //       const { contentWindow } = pdfRef.current;
  //       if (contentWindow && 'PDFViewerApplication' in contentWindow) {
  //         const parsedPage = parseInt(activePdfID?.page) || 1;
  //         try {
  //           // @ts-ignore
  //           contentWindow.PDFViewerApplication.page = parsedPage;
  //           // @ts-ignore
  //         } catch (error) {
  //           // const { message } = extractServerErrorMessage(error);
  //         }
  //       }
  //     }
  //   };

  //   if (pdfRef.current) {
  //     pdfRef.current.onload = handlePdfLoading;
  //   }
  //   return () => {
  //     if (pdfRef.current) {
  //       pdfRef.current.onload = null;
  //     }
  //   };
  // }, [activePdfID, pdfRef, activePdfID?.page]);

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

  if (showPdfViewer && isInDocument && showAgentSidebar) {
    result = width ?? 'hidden';
  } else if (showPdfViewer && !showAgentSidebar) {
    result = width ?? 'hidden';
  } else {
    result = 'hidden';
  }

  return (
    <motion.div
      ref={ViewerRef}
      className={cn(
        'relative right-auto h-auto bg-transparent text-text-paragraph',
        result,
        (isPortrait || !isDesktopView) &&
          'z-10 absolute right-0 h-full bg-background-main',
        isInDocument && 'h-full right-0 bg-background-main rounded-lg',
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
          <div className="flex items-center justify-between py-2 px-2">
            <div className="font-[600] text-lg truncate w-[90%]">
              {activePdfID?.file?.file_name || ''}
            </div>

            <FiX
              className="cursor-pointer"
              size={isInDocument ? 30 : 24}
              onClick={() => {
                setActivePdfID(undefined);
                setShowPdfViewer(false);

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
            className="w-full h-[calc(100vh-100px)] px-2 !border-0 
          !outline-0 
          !bg-background-main scrollbar rounded-md"
            title="PDF Viewer"
            ref={pdfRef}
            src={`/chats/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
              activePdfID?.file?.url,
            )}#page=${activePdfID?.page}&pagemode=none`}
          />
        </>
      )}
    </motion.div>
  );
};

export default PdfViewer;
