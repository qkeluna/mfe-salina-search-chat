import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { worknoteService } from '@/dataServices/bebot/worknote';
import jsPDF from 'jspdf';
// eslint-disable-next-line import/extensions
import 'jspdf/dist/polyfills.es.js'; // ensure html function works
import { PDFDocument } from 'pdf-lib';
import { useState } from 'react';

interface WorknoteDownloadFileProps {
  content?: string;
  fileName?: string;
  onDownload?: () => void;
  disabled?: boolean;
  worknoteId?: string;
}

const WorknoteDownloadFile = ({
  content,
  fileName = 'untitled.pdf',
  onDownload,
  disabled = false,
  worknoteId,
}: WorknoteDownloadFileProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const getBaseFileName = (name: string) => {
    const idx = name.lastIndexOf('.');
    return idx > 0 ? name.substring(0, idx) : name;
  };

  // Helper function to add metadata to PDF blob
  const addMetadataToPDF = async (pdfBlob: Blob, title: string) => {
    try {
      const arrayBuffer = await pdfBlob.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      // Set PDF metadata
      pdfDoc.setTitle(title);
      pdfDoc.setSubject('Exported Worknote');
      pdfDoc.setAuthor('Salina');
      pdfDoc.setKeywords(['worknote', 'export', 'pdf']);
      pdfDoc.setProducer('Salina Worknote');
      pdfDoc.setCreator('Salina');
      pdfDoc.setCreationDate(new Date());
      pdfDoc.setModificationDate(new Date());

      const pdfBytes = await pdfDoc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    } catch (error) {
      console.error('Failed to add metadata to PDF:', error);
      return pdfBlob; // Return original if metadata addition fails
    }
  };

  const handleDownload = async (formatType: 'pdf') => {
    setIsDownloading(true);
    const baseFileName = getBaseFileName(fileName);

    try {
      // 1️⃣ Try backend API first
      if (worknoteId) {
        try {
          const blob = await worknoteService.exportWorknote(
            worknoteId,
            formatType,
          );
          if (blob && blob.type && blob.type.includes('application/json')) {
            const text = await blob.text();
            console.error('Export API error:', text);
          } else {
            // Add metadata to the PDF blob from backend
            const pdfWithMetadata = await addMetadataToPDF(blob, baseFileName);

            const url = URL.createObjectURL(pdfWithMetadata);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${baseFileName}.${formatType}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            onDownload?.();
            setIsOpen(false); // ✅ Close modal after successful download
            return;
          }
        } catch (err) {
          console.error('Export API failed:', err);
        }
      }

      // 2️⃣ Fallback: Render editor DOM as PDF
      const editorEl = document.querySelector('.bn-editor') as HTMLElement;
      if (!editorEl && !content) {
        setIsDownloading(false);
        return;
      }

      // Create a container with the editor content
      const container = document.createElement('div');
      container.innerHTML = editorEl?.innerHTML || content || '';
      container.style.width = '800px';
      container.style.padding = '20px';
      container.style.background = 'white';

      // Create jsPDF and render HTML
      // eslint-disable-next-line new-cap
      const pdf = new jsPDF('p', 'pt', 'a4');

      await pdf.html(container, {
        callback: async (doc) => {
          // Get the PDF as blob
          const pdfBlob = doc.output('blob');

          // Add metadata using pdf-lib
          const pdfWithMetadata = await addMetadataToPDF(pdfBlob, baseFileName);

          // Download the PDF with metadata
          const url = URL.createObjectURL(pdfWithMetadata);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${baseFileName}.pdf`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);

          onDownload?.();
          setIsOpen(false); // ✅ Close modal after successful download
        },
        x: 10,
        y: 10,
        html2canvas: { scale: 2 },
      });
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <TooltipWrapper content="Download PDF" side="top">
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            className="flex h-8 w-8 items-center justify-center p-0 disabled:opacity-50"
          >
            <Icon.Download className="h-4 w-4" />
          </Button>
        </DialogTrigger>
      </TooltipWrapper>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Download Worknote</DialogTitle>
          <DialogDescription>
            Choose a format to download your worknote.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
          <Button
            onClick={() => handleDownload('pdf')}
            disabled={isDownloading}
            className="flex w-full flex-col items-center justify-center gap-4 p-6"
          >
            <div className="flex flex-col items-center justify-center gap-2">
              {isDownloading ? 'Downloading...' : 'Download as PDF'}
            </div>
            <div className="flex items-center justify-center gap-2">
              <Icon.Download className="h-4 w-4" />
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WorknoteDownloadFile;
