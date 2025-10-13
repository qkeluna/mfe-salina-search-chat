import Icon from '@/assets/icons/Icon';
import { Button, Input } from '@/components/ui';
import usePDFjsHandler from '@/hooks/usePDFjsHandler';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useState } from 'react';
import { FaMinus, FaPlus } from 'react-icons/fa6';

interface Props {
  pdfRef: React.RefObject<HTMLIFrameElement>;
  className?: string;
  isInModal?: boolean;
}

const CustomPDFToolbar = ({ pdfRef, className, isInModal }: Props) => {
  const { activePdfID, setActivePdfID, currentPage } = useMainStore([
    'activePdfID',
    'setActivePdfID',
    'currentPage',
  ]);
  const {
    handleDownload,
    handleFullscreen,
    handleZoomIn,
    handleZoomOut,
    zoomLevel,
  } = usePDFjsHandler();

  const { theme } = useTheme();

  const [inputValue, setInputValue] = useState(
    String(currentPage || activePdfID?.page || 1),
  );

  // Function to navigate to specific page in PDF.js
  const navigateToPage = (pageNumber: number) => {
    if (!pdfRef?.current?.contentWindow) return;

    const pdfWindow = pdfRef.current.contentWindow as any;
    if (pdfWindow.PDFViewerApplication?.pdfViewer) {
      pdfWindow.PDFViewerApplication.pdfViewer.currentPageNumber = pageNumber;
    }
  };

  // Handle page input change
  const handlePageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    if (value === '') {
      setInputValue('');
      return;
    }

    // Only allow numeric characters
    if (!/^\d+$/.test(value)) {
      setInputValue('');
      return;
    }

    // Valid numeric input
    setInputValue(value);

    const newPage = parseInt(value, 10);
    if (Number.isNaN(newPage)) return;

    const clampedPage = Math.max(
      1,
      Math.min(newPage, activePdfID?.totalPages || 1),
    );

    setActivePdfID({
      ...activePdfID,
      page: clampedPage,
    });

    navigateToPage(clampedPage);
  };

  // Handle focus to select all text for easy replacement
  const handlePageInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  // Handle blur to ensure the input is a valid number
  const handlePageInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { value } = e.target;

    if (value === '' || Number.isNaN(parseInt(value, 10))) {
      const fallbackPage = currentPage || activePdfID?.page || 1;
      setInputValue(String(fallbackPage));
    } else {
      const newPage = parseInt(value, 10);
      const clampedPage = Math.max(
        1,
        Math.min(newPage, activePdfID?.totalPages || 1),
      );

      setInputValue(String(clampedPage));

      if (clampedPage !== (currentPage || activePdfID?.page)) {
        setActivePdfID({
          ...activePdfID,
          page: clampedPage,
        });
        navigateToPage(clampedPage);
      }
    }
  };

  const handlePageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // If input is empty or invalid when Enter is pressed, use fallback
      const currentInputValue = (e.target as HTMLInputElement).value;
      if (currentInputValue === '' || !/^\d+$/.test(currentInputValue)) {
        const fallbackPage = currentPage || activePdfID?.page || 1;
        setInputValue(String(fallbackPage));
        setActivePdfID({
          ...activePdfID,
          page: fallbackPage,
        });
        navigateToPage(fallbackPage);
      }
      e.currentTarget.blur();
    }
  };

  // Update input value when currentPage changes externally
  useEffect(() => {
    setInputValue(String(currentPage || activePdfID?.page || 1));
  }, [currentPage, activePdfID?.page]);

  return (
    <div
      className={cn(
        'absolute left-0 top-0 grid h-[37px] w-full grid-cols-3 items-center gap-2 bg-hover-source-option px-4',
        theme !== 'light' && !isInModal && 'bg-background-main', // default PDFViewer, DocumentMarkdownViewer
        theme !== 'light' && isInModal && 'bg-hover-collection-card', // project's SelectedFileModal
        className,
      )}
    >
      {/* Left Side Buttons */}
      <div className="col-span-1 flex items-center gap-2 justify-self-start">
        <Input
          id="page-input-pdfviewer"
          type="text"
          min={1}
          max={activePdfID?.totalPages || 1}
          className="h-6 w-8 bg-input-and-foreground-main p-0 text-center text-sm text-text-paragraph [&::-webkit-inner-spin-button]:appearance-none"
          value={inputValue}
          onChange={handlePageChange}
          onFocus={handlePageInputFocus}
          onBlur={handlePageInputBlur}
          onKeyDown={handlePageInputKeyDown}
          autoComplete="off"
        />
        <p className="text-sm text-text-paragraph">
          <span className="font-semibold">/</span>{' '}
          {activePdfID?.totalPages || 1}
        </p>
      </div>

      {/* Center Buttons */}
      <div className="col-span-1 flex items-center justify-center gap-4">
        <Button
          id="zoom-out-button-pdfviewer"
          className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          icon={<FaMinus className="size-4 text-text-paragraph" />}
          onClick={() => handleZoomOut(pdfRef)}
          disabled={zoomLevel <= 50}
        />

        <p
          id="zoom-input-pdfviewer"
          className="pointer-events-none flex h-6 w-[45px] select-none items-center justify-center rounded-md border border-stroke-main bg-input-and-foreground-main p-0 text-center text-sm text-text-paragraph shadow-sm"
        >
          {zoomLevel}%
        </p>

        <Button
          id="zoom-in-button-pdfviewer"
          className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          icon={<FaPlus className="size-4 text-text-paragraph" />}
          onClick={() => handleZoomIn(pdfRef)}
          disabled={zoomLevel >= 400}
        />
      </div>

      {/* Right Side Buttons */}
      <div className="col-span-1 flex items-center justify-center gap-1 justify-self-end">
        <Button
          id="download-button-pdfviewer"
          className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          icon={<Icon.Download className="size-5 text-text-paragraph" />}
          onClick={() => {
            handleDownload(pdfRef);
          }}
        />
        <Button
          id="fullscreen-button-pdfviewer"
          className="flex h-8 items-center justify-center rounded-md p-0 px-2 hover:bg-hover-main"
          variant="ghost"
          icon={<Icon.FullscreenIcon className="size-5 text-text-paragraph" />}
          onClick={() => {
            handleFullscreen(pdfRef);
          }}
        />
      </div>
    </div>
  );
};

export default CustomPDFToolbar;
