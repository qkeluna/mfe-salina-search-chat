/* eslint-disable react/no-array-index-key */
/* eslint-disable react/no-danger */
import '@/styles/WorknoteSharedStyles.css';
import { Change, diffLines, diffWords } from 'diff';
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
        // code blocks
        .replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, _, code) => {
          const trimmedCode = code.trim();
          return `<div class="blocknote-styled-markdown" data-content-type="codeBlock"><pre><code>${trimmedCode}</code></pre></div>`;
        })
        // headings
        .replace(
          /^######\s+(.+?)$/gm,
          (_match, content) => `<h6>${content.replace(/\n/g, ' ')}</h6>`,
        )
        .replace(
          /^#####\s+(.+?)$/gm,
          (_match, content) => `<h5>${content.replace(/\n/g, ' ')}</h5>`,
        )
        .replace(
          /^####\s+(.+?)$/gm,
          (_match, content) => `<h4>${content.replace(/\n/g, ' ')}</h4>`,
        )
        .replace(
          /^###\s+(.+?)$/gm,
          (_match, content) => `<h3>${content.replace(/\n/g, ' ')}</h3>`,
        )
        .replace(
          /^##\s+(.+?)$/gm,
          (_match, content) => `<h2>${content.replace(/\n/g, ' ')}</h2>`,
        )
        .replace(
          /^#\s+(.+?)$/gm,
          (_match, content) => `<h1>${content.replace(/\n/g, ' ')}</h1>`,
        )
        // bullet points
        .replace(/^\*\s+(.+)$/gm, ' •  $1')
        // numbered lists
        .replace(/^(\d+)\.\s+(.+)$/gm, '$1. $2')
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
        // paragraphs and line breaks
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
        // for unchanged content, just convert to HTML
        if (!part.added && !part.removed) {
          return convertMarkdownToHtml(part.value);
        }

        const partIndex = diffResult.indexOf(part);

        // Check if this is a modification (has both removed and added for same line)
        if (
          part.removed &&
          partIndex + 1 < diffResult.length &&
          diffResult[partIndex + 1].added
        ) {
          const removedPart = part;
          const addedPart = diffResult[partIndex + 1];

          (addedPart as any).processed = true;

          // Check if this is a heading modification
          const isHeading = /^#{1,6}\s+/.test(removedPart.value);

          if (isHeading) {
            const headingMatch = removedPart.value.match(/^(#{1,6})\s+(.*)$/);
            const headingLevel = headingMatch ? headingMatch[1].length : 1;
            const headingTag = `h${headingLevel}`;

            const oldText = removedPart.value.replace(/^#{1,6}\s+/, '').trim();
            const newText = addedPart.value.replace(/^#{1,6}\s+/, '').trim();

            // Do word-level diff on the content only
            const wordDiff = diffWords(oldText, newText);

            const diffSpans = wordDiff
              .map((wordPart) => {
                const text = wordPart.value;

                if (wordPart.added) {
                  return `<span style="background-color: rgba(212, 255, 212, 0.6); padding: 1px 2px; border-radius: 2px;">${text}</span>`;
                }

                if (wordPart.removed) {
                  return `<span style="background-color: rgba(255, 212, 212, 0.6); padding: 1px 2px; border-radius: 2px; text-decoration: line-through; opacity: 0.8;">${text}</span>`;
                }

                return text;
              })
              .join('');
            return `<${headingTag}>${diffSpans}</${headingTag}>`;
          }

          // Do word-level diff between removed and added
          const wordDiff = diffWords(removedPart.value, addedPart.value);

          return wordDiff
            .map((wordPart) => {
              const htmlContent = convertMarkdownToHtml(wordPart.value);

              if (wordPart.added) {
                return htmlContent.replace(
                  /(<div class="blocknote-styled-markdown" data-content-type="codeBlock"><pre><code>)([\s\S]*?)(<\/code><\/pre><\/div>)|(<[^>]*>)|([^<]+)/g,
                  (
                    _match,
                    codeBlockStart,
                    codeText,
                    codeBlockEnd,
                    tag,
                    text,
                  ) => {
                    if (codeBlockStart && codeText && codeBlockEnd) {
                      const lines = codeText.split('\n');
                      const highlightedLines = lines
                        .map(
                          (line: string) =>
                            `<span class="code-diff-added" style="background-color: rgba(212, 255, 212, 0.5) !important; display: inline-block; width: 100%;">${line}</span>`,
                        )
                        .join('\n');
                      return `${codeBlockStart}${highlightedLines}${codeBlockEnd}`;
                    }
                    if (tag) return tag;
                    if (text && text.trim()) {
                      return `<span style="background-color: rgba(212, 255, 212, 0.6); padding: 1px 2px; border-radius: 2px;">${text}</span>`;
                    }
                    return text || '';
                  },
                );
              }

              if (wordPart.removed) {
                return htmlContent.replace(
                  /(<div class="blocknote-styled-markdown" data-content-type="codeBlock"><pre><code>)([\s\S]*?)(<\/code><\/pre><\/div>)|(<[^>]*>)|([^<]+)/g,
                  (
                    _match,
                    codeBlockStart,
                    codeText,
                    codeBlockEnd,
                    tag,
                    text,
                  ) => {
                    if (codeBlockStart && codeText && codeBlockEnd) {
                      const lines = codeText.split('\n');
                      const highlightedLines = lines
                        .map(
                          (line: string) =>
                            `<span class="code-diff-removed" style="background-color: rgba(255, 212, 212, 0.5) !important; text-decoration: line-through !important; display: inline-block; width: 100%;">${line}</span>`,
                        )
                        .join('\n');
                      return `${codeBlockStart}${highlightedLines}${codeBlockEnd}`;
                    }
                    if (tag) return tag;
                    if (text && text.trim()) {
                      return `<span style="background-color: rgba(255, 212, 212, 0.6); padding: 1px 2px; border-radius: 2px; text-decoration: line-through; opacity: 0.8;">${text}</span>`;
                    }
                    return text || '';
                  },
                );
              }

              return htmlContent;
            })
            .join('');
        }

        if ((part as any).processed) return '';

        // Handle pure additions or removals
        const htmlContent = convertMarkdownToHtml(part.value);

        if (part.added) {
          return htmlContent.replace(
            /(<div class="blocknote-styled-markdown" data-content-type="codeBlock"><pre><code>)([\s\S]*?)(<\/code><\/pre><\/div>)|(<[^>]*>)|([^<]+)/g,
            (_match, codeBlockStart, codeText, codeBlockEnd, tag, text) => {
              if (codeBlockStart && codeText && codeBlockEnd) {
                const lines = codeText.split('\n');
                const highlightedLines = lines
                  .map(
                    (line: string) =>
                      `<span class="code-diff-added" style="background-color: rgba(212, 255, 212, 0.5) !important; display: inline-block; width: 100%;">${line}</span>`,
                  )
                  .join('\n');
                return `${codeBlockStart}${highlightedLines}${codeBlockEnd}`;
              }
              if (tag) return tag;
              if (text && text.trim()) {
                return `<span style="background-color: rgba(212, 255, 212, 0.6); padding: 1px 2px; border-radius: 2px;">${text}</span>`;
              }
              return text || '';
            },
          );
        }

        if (part.removed) {
          return htmlContent.replace(
            /(<div class="blocknote-styled-markdown" data-content-type="codeBlock"><pre><code>)([\s\S]*?)(<\/code><\/pre><\/div>)|(<[^>]*>)|([^<]+)/g,
            (_match, codeBlockStart, codeText, codeBlockEnd, tag, text) => {
              if (codeBlockStart && codeText && codeBlockEnd) {
                const lines = codeText.split('\n');
                const highlightedLines = lines
                  .map(
                    (line: string) =>
                      `<span class="code-diff-removed" style="background-color: rgba(255, 212, 212, 0.5) !important; text-decoration: line-through !important; display: inline-block; width: 100%;">${line}</span>`,
                  )
                  .join('\n');
                return `${codeBlockStart}${highlightedLines}${codeBlockEnd}`;
              }
              if (tag) return tag;
              if (text && text.trim()) {
                return `<span style="background-color: rgba(255, 212, 212, 0.6); padding: 1px 2px; border-radius: 2px; text-decoration: line-through; opacity: 0.8;">${text}</span>`;
              }
              return text || '';
            },
          );
        }

        return htmlContent;
      })
      .join('');
  }, [diffResult, hasChanges, newContent]);

  return (
    <div className="worknote-shared h-full w-full !bg-transparent">
      <div dangerouslySetInnerHTML={{ __html: diffMarkdown }} />
    </div>
  );
};

export default WorknoteDiffViewer;
