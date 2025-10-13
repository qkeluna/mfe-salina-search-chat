import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { worknoteService } from '@/dataServices/bebot/worknote';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import jsPDF from 'jspdf';
// eslint-disable-next-line import/extensions
import 'jspdf/dist/polyfills.es.js'; // ensure html function works
import { FileDown, FileText } from 'lucide-react';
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

  // Helper function to parse inline markdown formatting
  const parseInlineFormatting = (text: string): TextRun[] => {
    const textRuns: TextRun[] = [];

    // Split by bold, italic, and code patterns
    const parts = text.split(/(\*\*.*?\*\*|\*(?!\*).*?\*(?!\*)|`.*?`)/g);

    parts.forEach((part) => {
      if (!part) return;

      // Bold text **text**
      if (part.startsWith('**') && part.endsWith('**')) {
        textRuns.push(new TextRun({ text: part.slice(2, -2), bold: true }));
      }
      // Italic text *text* (but not part of **)
      else if (
        part.startsWith('*') &&
        part.endsWith('*') &&
        !part.startsWith('**')
      ) {
        textRuns.push(new TextRun({ text: part.slice(1, -1), italics: true }));
      }
      // Code text `text`
      else if (part.startsWith('`') && part.endsWith('`')) {
        textRuns.push(
          new TextRun({
            text: part.slice(1, -1),
            font: 'Courier New',
          }),
        );
      }
      // Regular text
      else {
        textRuns.push(new TextRun({ text: part }));
      }
    });

    return textRuns;
  };

  // Helper function to convert markdown content to DOCX paragraphs
  const markdownToDocx = (markdownContent: string): Paragraph[] => {
    const lines = markdownContent.split('\n');
    const paragraphs: Paragraph[] = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];

      // Skip empty lines but add spacing
      if (line.trim() === '') {
        paragraphs.push(new Paragraph({ spacing: { after: 100 } }));
        // eslint-disable-next-line no-continue
        continue;
      }

      // Handle headers (H1-H4) with inline formatting
      if (line.startsWith('#### ')) {
        const headingText = line.substring(5);
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(headingText),
            heading: HeadingLevel.HEADING_4,
            spacing: { before: 120, after: 60 },
          }),
        );
      } else if (line.startsWith('### ')) {
        const headingText = line.substring(4);
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(headingText),
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 160, after: 80 },
          }),
        );
      } else if (line.startsWith('## ')) {
        const headingText = line.substring(3);
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(headingText),
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
          }),
        );
      } else if (line.startsWith('# ')) {
        const headingText = line.substring(2);
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(headingText),
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 },
          }),
        );
      }
      // Handle bullet points with inline formatting
      else if (line.startsWith('- ') || line.startsWith('* ')) {
        const bulletText = line.substring(2);
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(bulletText),
            bullet: { level: 0 },
            spacing: { after: 60 },
          }),
        );
      }
      // Handle numbered lists with inline formatting
      else if (/^\d+\.\s/.test(line)) {
        const listText = line.replace(/^\d+\.\s/, '');
        paragraphs.push(
          new Paragraph({
            children: parseInlineFormatting(listText),
            numbering: { reference: 'default-numbering', level: 0 },
            spacing: { after: 60 },
          }),
        );
      }
      // Handle regular paragraphs with inline formatting
      else {
        const textRuns = parseInlineFormatting(line);

        if (textRuns.length > 0) {
          paragraphs.push(
            new Paragraph({
              children: textRuns,
              spacing: { after: 100 },
            }),
          );
        }
      }
    }

    return paragraphs;
  };

  const handleDownload = async (formatType: 'pdf' | 'txt' | 'docx') => {
    setIsDownloading(true);
    const baseFileName = getBaseFileName(fileName);

    try {
      // 1️⃣ Try backend API first (only for PDF and TXT, DOCX is client-side only)
      if (worknoteId && formatType !== 'docx') {
        try {
          const blob = await worknoteService.exportWorknote(
            worknoteId,
            formatType,
          );
          if (blob && blob.type && blob.type.includes('application/json')) {
            const text = await blob.text();
            console.error('Export API error:', text);
          } else {
            // Add metadata to PDF if it's a PDF format
            const finalBlob =
              formatType === 'pdf'
                ? await addMetadataToPDF(blob, baseFileName)
                : blob;

            const url = URL.createObjectURL(finalBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${baseFileName}.${formatType}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            onDownload?.();
            return;
          }
        } catch (err) {
          console.error('Export API failed:', err);
        }
      }

      // 2️⃣ Fallback for PDF: Render editor DOM as PDF
      if (formatType === 'pdf') {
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
            const pdfWithMetadata = await addMetadataToPDF(
              pdfBlob,
              baseFileName,
            );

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
          },
          x: 10,
          y: 10,
          html2canvas: { scale: 2 },
        });
      }

      // 3️⃣ Fallback for DOCX: Generate Word document from content
      if (formatType === 'docx') {
        // Get markdown content from editor or props
        const editorEl = document.querySelector('.bn-editor') as HTMLElement;
        let markdownContent = content || '';

        // If we have editor element, try to extract text content
        if (editorEl && !markdownContent) {
          markdownContent = editorEl.innerText || '';
        }

        if (!markdownContent) {
          setIsDownloading(false);
          return;
        }

        // Convert markdown to DOCX paragraphs
        const paragraphs = markdownToDocx(markdownContent);

        // Create Word document
        const doc = new Document({
          creator: 'Salina',
          title: baseFileName,
          description: 'Exported Worknote',
          sections: [
            {
              properties: {},
              children: paragraphs,
            },
          ],
        });

        // Generate and download DOCX file
        const blob = await Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseFileName}.docx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        onDownload?.();
      }

      // 4️⃣ Fallback for TXT: Simple text extraction
      if (formatType === 'txt') {
        // Get text content from editor or props
        const editorEl = document.querySelector('.bn-editor') as HTMLElement;
        let textContent = content || '';

        // If we have editor element, try to extract text content
        if (editorEl && !textContent) {
          textContent = editorEl.innerText || '';
        }

        if (!textContent) {
          setIsDownloading(false);
          return;
        }

        // Create and download TXT file
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseFileName}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        onDownload?.();
      }
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <DropdownMenu>
      <TooltipWrapper content="Download" side="top">
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled || isDownloading}
            className="flex h-8 w-8 items-center justify-center p-0 disabled:opacity-50"
          >
            <Icon.Download className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
      </TooltipWrapper>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => handleDownload('pdf')}
          disabled={isDownloading}
          className="flex cursor-pointer items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          <span>Download PDF</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleDownload('txt')}
          disabled={isDownloading}
          className="flex cursor-pointer items-center gap-2"
        >
          <FileDown className="h-4 w-4" />
          <span>Download Text File</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleDownload('docx')}
          disabled={isDownloading}
          className="flex cursor-pointer items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          <span>Download Word File</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default WorknoteDownloadFile;
