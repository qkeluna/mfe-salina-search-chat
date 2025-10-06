import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { worknoteService } from '@/dataServices/bebot/worknote';
import jsPDF from 'jspdf';
// eslint-disable-next-line import/extensions
import 'jspdf/dist/polyfills.es.js'; // ensure html function works

interface WorknoteDownloadFileProps {
  content?: string;
  fileName?: string;
  onDownload?: () => void;
  disabled?: boolean;
  worknoteId?: string;
  format?: 'pdf';
}

const WorknoteDownloadFile = ({
  content,
  fileName = 'untitled.pdf',
  onDownload,
  disabled = false,
  worknoteId,
  format = 'pdf',
}: WorknoteDownloadFileProps) => {
  const getBaseFileName = (name: string) => {
    const idx = name.lastIndexOf('.');
    return idx > 0 ? name.substring(0, idx) : name;
  };

  const handleDownload = async () => {
    // 1️⃣ Try backend API first
    if (worknoteId) {
      try {
        const blob = await worknoteService.exportWorknote(worknoteId, format);
        if (blob && blob.type && blob.type.includes('application/json')) {
          const text = await blob.text();
          console.error('Export API error:', text);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${getBaseFileName(fileName)}.${format}`;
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

    // 2️⃣ Fallback: Render editor DOM as PDF
    try {
      const editorEl = document.querySelector('.bn-editor') as HTMLElement;
      if (!editorEl && !content) return;

      // Create a container with the editor content
      const container = document.createElement('div');
      container.innerHTML = editorEl?.innerHTML || content || '';
      container.style.width = '800px';
      container.style.padding = '20px';
      container.style.background = 'white';

      // Create jsPDF and render HTML
      // eslint-disable-next-line new-cap
      const pdf = new jsPDF('p', 'pt', 'a4');

      // set metadata (important for web viewers)
      pdf.setProperties({
        title: getBaseFileName(fileName),
        subject: 'Exported Worknote',
        author: 'Your App Name',
        keywords: 'worknote, export, pdf',
        creator: 'Your App Name',
      });

      await pdf.html(container, {
        callback: () => {
          pdf.save(`${getBaseFileName(fileName)}.pdf`);
          onDownload?.();
        },
        x: 10,
        y: 10,
        html2canvas: { scale: 2 },
      });
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  return (
    <TooltipWrapper content="Download PDF" side="top">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDownload}
        disabled={disabled}
        className="flex h-8 w-8 items-center justify-center p-0 hover:bg-hover-main disabled:opacity-50"
      >
        <Icon.Download className="h-4 w-4" />
      </Button>
    </TooltipWrapper>
  );
};

export default WorknoteDownloadFile;
