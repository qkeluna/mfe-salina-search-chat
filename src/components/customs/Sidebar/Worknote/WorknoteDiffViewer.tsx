/* eslint-disable react/no-array-index-key */
import '@/styles/WorknoteSharedStyles.css';
import { Change, diffChars } from 'diff';
import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

interface WorknoteDiffViewerProps {
  oldContent: string;
  newContent: string;
}

const WorknoteDiffViewer = ({
  oldContent,
  newContent,
}: WorknoteDiffViewerProps) => {
  // Helper function to convert markdown to HTML before diffing
  // This removes markdown syntax but preserves formatting with HTML tags
  const convertMarkdownToHtml = (text: string): string => {
    return (
      text
        // Convert headings: ## Heading -> <h2>Heading</h2>
        .replace(/^######\s+(.+)$/gm, '<h6>$1</h6>')
        .replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>')
        .replace(/^####\s+(.+)$/gm, '<h4>$1</h4>')
        .replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
        .replace(/^##\s+(.+)$/gm, '<h2>$1</h2>')
        .replace(/^#\s+(.+)$/gm, '<h1>$1</h1>')
        // Convert bold: **text** -> <strong>text</strong>
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Convert italic: *text* -> <em>text</em>
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Convert inline code: `text` -> <code>text</code>
        .replace(/`(.+?)`/g, '<code>$1</code>')
        // Convert links: [text](url) -> <a href="url">text</a>
        .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
        // Convert lists: - item -> <li>item</li>
        .replace(/^[\s]*[-*+]\s+(.+)$/gm, '<li>$1</li>')
        // Convert numbered lists: 1. item -> <li>item</li>
        .replace(/^[\s]*\d+\.\s+(.+)$/gm, '<li>$1</li>')
    );
  };

  const diffResult = useMemo(() => {
    // Convert both contents to HTML first, then diff
    const oldHtml = convertMarkdownToHtml(oldContent);
    const newHtml = convertMarkdownToHtml(newContent);
    return diffChars(oldHtml, newHtml);
  }, [oldContent, newContent]);

  // Check if there are any meaningful changes (excluding whitespace-only changes)
  const hasChanges = diffResult.some(
    (part) => (part.added || part.removed) && part.value.trim().length > 0,
  );

  // Build diff content with inline HTML for ReactMarkdown
  const diffMarkdown = useMemo(() => {
    // If no changes, just return the converted HTML
    if (!hasChanges) {
      return convertMarkdownToHtml(newContent);
    }

    return diffResult
      .map((part: Change) => {
        if (part.added) {
          // Skip highlighting if the entire part is just whitespace or empty lines
          if (/^\s*$/.test(part.value)) {
            return part.value; // Return unchanged whitespace/empty lines
          }

          // Split by word boundaries to properly separate words from spaces
          return part.value
            .split(/(\b|\s+)/) // Split by word boundaries and whitespace
            .map((segment) => {
              // Check if this segment contains actual letters/numbers (is a word)
              if (/[a-zA-Z0-9]/.test(segment)) {
                // This is a word - highlight it
                return `<span style="padding: 1px 3px; border-radius: 3px; display: inline; font-weight: 500; text-decoration: line-through;">${segment}</span>`;
              }
              // This is whitespace or punctuation - return unchanged
              return segment;
            })
            .join('');
        }

        if (part.removed) {
          // Skip highlighting if the entire part is just whitespace or empty lines
          if (/^\s*$/.test(part.value)) {
            return part.value; // Return unchanged whitespace/empty lines
          }

          // Split by word boundaries to properly separate words from spaces
          return part.value
            .split(/(\b|\s+)/) // Split by word boundaries and whitespace
            .map((segment) => {
              // Check if this segment contains actual letters/numbers (is a word)
              if (/[a-zA-Z0-9]/.test(segment)) {
                // This is a word - highlight it
                return `<span style="background-color: rgba(255, 204, 0, 0.6); padding: 2px 4px; border-radius: 2px; display: inline; color: #292928">${segment}</span>`;
              }
              // This is whitespace or punctuation - return unchanged
              return segment;
            })
            .join('');
        }

        // Unchanged text - return as-is (already HTML)
        return part.value;
      })
      .join('');
  }, [diffResult, hasChanges, newContent]);

  // Always show content, even if there are no changes
  return (
    <div className="worknote-shared h-full w-full !bg-transparent">
      {/* Diff Content with Markdown Rendering - matching BlockNote/StreamingMarkdownViewer styling */}
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {diffMarkdown}
      </ReactMarkdown>
    </div>
  );
};

export default WorknoteDiffViewer;
