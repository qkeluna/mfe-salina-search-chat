/* eslint-disable no-plusplus */
/* eslint-disable no-cond-assign */
/* eslint-disable prefer-destructuring */
/**
 * Parser for document content that contains pre-text, file blocks, and post-text
 *
 * Expected format:
 * ```
 * Sure! I'll create a planning strategy document...
 *
 * ```document{filename="file.md"; title="Document Title"; type="document"}
 * # Markdown Content
 * ## Section 1
 * - List item
 * ```
 *
 * Some additional text after the file...
 * ```
 */

export interface DocumentBlock {
  filename: string;
  title: string;
  type: string;
  content: string;
  raw: string; // The raw block including metadata
}

export interface ParsedDocumentContent {
  preText: string;
  documentBlocks: DocumentBlock[];
  postText: string;
  hasDocumentBlocks: boolean;
  cleanMarkdown: string; // Combined markdown from all document blocks
}

/**
 * Parse document metadata from the block header
 * Example: document{filename="file.md"; title="Document Title"; type="document"}
 */
function parseDocumentMetadata(
  header: string,
): Pick<DocumentBlock, 'filename' | 'title' | 'type'> {
  const defaults = {
    filename: 'document.md',
    title: 'Generated Document',
    type: 'document',
  };

  try {
    // Extract the content inside the curly braces
    const match = header.match(/document\{([^}]+)\}/);
    if (!match) return defaults;

    const content = match[1];

    // Parse key-value pairs
    const metadata = { ...defaults };

    // Match filename="..." or filename='...'
    const filenameMatch = content.match(/filename=["']([^"']+)["']/);
    if (filenameMatch) {
      metadata.filename = filenameMatch[1];
    }

    // Match title="..." or title='...'
    const titleMatch = content.match(/title=["']([^"']+)["']/);
    if (titleMatch) {
      metadata.title = titleMatch[1];
    }

    // Match type="..." or type='...'
    const typeMatch = content.match(/type=["']([^"']+)["']/);
    if (typeMatch) {
      metadata.type = typeMatch[1];
    }

    return metadata;
  } catch (error) {
    console.warn('Failed to parse document metadata:', error);
    return defaults;
  }
}

/**
 * Main parser function to extract document blocks from content
 */
export function parseDocumentContent(content: string): ParsedDocumentContent {
  // Pattern to match document blocks with metadata
  const documentBlockPattern = /```document\{([^}]+)\}\s*\n([\s\S]*?)```/g;

  const documentBlocks: DocumentBlock[] = [];
  let cleanMarkdown = '';
  let lastIndex = 0;
  let preText = '';
  let postText = '';

  // Find all document blocks
  let match;
  let matchCount = 0;

  while ((match = documentBlockPattern.exec(content)) !== null) {
    matchCount++;

    // Extract pre-text from the first match
    if (matchCount === 1) {
      preText = content.substring(0, match.index).trim();
    }

    const [fullMatch, metadataString, markdownContent] = match;
    const metadata = parseDocumentMetadata(`document{${metadataString}}`);

    const documentBlock: DocumentBlock = {
      ...metadata,
      content: markdownContent.trim(),
      raw: fullMatch,
    };

    documentBlocks.push(documentBlock);

    // Accumulate clean markdown
    if (cleanMarkdown) {
      cleanMarkdown += `\n\n${documentBlock.content}`;
    } else {
      cleanMarkdown = documentBlock.content;
    }

    lastIndex = match.index + fullMatch.length;
  }

  // Extract post-text after the last document block
  if (matchCount > 0 && lastIndex < content.length) {
    postText = content.substring(lastIndex).trim();
  }

  // If no document blocks found, treat entire content as pre-text
  if (matchCount === 0) {
    preText = content.trim();
    cleanMarkdown = content.trim(); // Fallback to original content
  }

  return {
    preText,
    documentBlocks,
    postText,
    hasDocumentBlocks: documentBlocks.length > 0,
    cleanMarkdown,
  };
}

/**
 * Helper to determine if content contains document blocks
 */
export function hasDocumentBlocks(content: string): boolean {
  return /```document\{[^}]+\}/.test(content);
}

/**
 * Helper to extract just the clean markdown content
 */
export function extractCleanMarkdown(content: string): string {
  const parsed = parseDocumentContent(content);
  return parsed.cleanMarkdown;
}

/**
 * Helper to get the primary document title from the content
 */
export function extractDocumentTitle(content: string): string {
  const parsed = parseDocumentContent(content);

  if (parsed.documentBlocks.length > 0) {
    return parsed.documentBlocks[0].title;
  }

  // Fallback: try to extract title from markdown headers
  const headerMatch = parsed.cleanMarkdown.match(/^#\s+(.+?)(?:\n|$)/m);
  if (headerMatch) {
    return headerMatch[1].trim();
  }

  return 'Generated Document';
}

/**
 * Helper to get the primary document filename from the content
 */
export function extractDocumentFilename(content: string): string {
  const parsed = parseDocumentContent(content);

  if (parsed.documentBlocks.length > 0) {
    return parsed.documentBlocks[0].filename;
  }

  return 'document.md';
}
