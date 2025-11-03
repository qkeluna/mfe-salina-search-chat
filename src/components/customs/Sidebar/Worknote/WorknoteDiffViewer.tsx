/* eslint-disable react/no-array-index-key */
/* eslint-disable react/no-danger */
import '@/styles/WorknoteSharedStyles.css';
import { Change, diffLines } from 'diff';
import { useMemo } from 'react';

interface WorknoteDiffViewerProps {
  oldContent: string;
  newContent: string;
}

const WorknoteDiffViewer = ({
  oldContent,
  newContent,
}: WorknoteDiffViewerProps) => {
  // Helper function to convert markdown to HTML
  // This converts markdown syntax to HTML tags for proper rendering
  const convertMarkdownToHtml = (text: string): string => {
    return (
      text
        // Convert headings: ## Heading -> <h2 class="bn-heading">Heading</h2>
        .replace(/^######\s+(.+)$/gm, '<h6>$1</h6>')
        .replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>')
        .replace(/^####\s+(.+)$/gm, '<h4>$1</h4>')
        .replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
        .replace(/^##\s+(.+)$/gm, '<h2>$1</h2>')
        .replace(/^#\s+(.+)$/gm, '<h1>$1</h1>')
        // Convert bold: **text** -> <strong class="bn-bold">text</strong>
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Convert italic: *text* -> <em class="bn-italic">text</em>
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Convert inline code: `text` -> <code class="bn-inline-content">text</code>
        // Fixed regex to properly capture content between backticks
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Convert links: [text](url) -> <a href="url" class="bn-link">text</a>
        .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
        // Convert blockquotes: > text -> <blockquote class="bn-blockquote">text</blockquote>
        .replace(/^>\s*(.+)$/gm, '<blockquote">$1</blockquote>')
        // Convert code blocks: ```code``` -> <pre class="bn-code-block"><code class="bn-inline-content">code</code></pre>
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')

        .replace(/\n\n/g, '</p><p>') // Double newlines = paragraph breaks
        .replace(/\n/g, '<br>') // Single newlines = line breaks
    );
  };

  const diffResult = useMemo(() => {
    // use diffLines instead of diffWords to better handle line breaks
    return diffLines(oldContent, newContent);
  }, [oldContent, newContent]);

  // Check if there are any changes
  const hasChanges = diffResult.some((part) => part.added || part.removed);

  // Build diff content with proper HTML conversion
  const diffMarkdown = useMemo(() => {
    // If no changes, just return the converted HTML
    if (!hasChanges) {
      return convertMarkdownToHtml(newContent);
    }

    return diffResult
      .map((part: Change) => {
        const cleanValue = part.value.replace(/\n$/, '');

        if (part.added) {
          const htmlContent = convertMarkdownToHtml(cleanValue);

          return htmlContent.replace(
            /(<[^>]*>)|([^<]+)/g,
            (_match, tag, text) => {
              if (tag) return tag;

              if (text && text.trim()) {
                return `<span style="background-color: rgba(212, 255, 212, 0.6); padding: 1px 2px; border-radius: 2px;">${text}</span>`;
              }
              return text || '';
            },
          );
        }

        if (part.removed) {
          const htmlContent = convertMarkdownToHtml(cleanValue);

          return htmlContent.replace(
            /(<[^>]*>)|([^<]+)/g,
            (_match, tag, text) => {
              if (tag) return tag;

              if (text && text.trim()) {
                return `<span style="background-color: rgba(255, 212, 212, 0.6); padding: 1px 2px; border-radius: 2px; text-decoration: line-through; opacity: 0.8;">${text}</span>`;
              }
              return text || '';
            },
          );
        }

        // Convert unchanged markdown to HTML
        return convertMarkdownToHtml(part.value);
      })
      .join('');
  }, [diffResult, hasChanges, newContent]);

  // Always show content, even if there are no changes
  return (
    <div className="worknote-shared h-full w-full !bg-transparent">
      {/* Diff Content with Markdown Rendering - matching BlockNote/StreamingMarkdownViewer styling */}
      <div dangerouslySetInnerHTML={{ __html: diffMarkdown }} />
    </div>
  );
};

export default WorknoteDiffViewer;
