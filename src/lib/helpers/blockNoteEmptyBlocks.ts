import type { Block } from '@blocknote/core';

/**
 * Enhanced Markdown Parsing with Empty Block Restoration
 * Restores empty blocks that were preserved with <!-- empty --> markers
 */
export const markdownToBlocksWithEmptyBlocks = async (
  editor: any,
  markdown: string,
): Promise<Block[]> => {
  // Find empty block markers in the markdown
  const hasEmptyMarkers = markdown.includes('<!-- empty -->');

  if (hasEmptyMarkers) {
    // Split markdown into lines
    const lines = markdown.split('\n');
    const enhancedBlocks: Block[] = [];
    const blockMarkdowns: (string | null)[] = [];
    let currentBlockMarkdown: string[] = [];

    // Process each line to identify empty blocks and collect markdown segments
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];

      if (line.includes('<!-- empty -->')) {
        // This is an empty block marker
        // Save current block markdown if any
        if (currentBlockMarkdown.length > 0) {
          blockMarkdowns.push(currentBlockMarkdown.join('\n'));
          currentBlockMarkdown = [];
        }
        // Mark this position as empty block
        blockMarkdowns.push(null); // Placeholder for empty block
      } else {
        // Regular line - accumulate for parsing
        currentBlockMarkdown.push(line);
      }
    }

    // Add final block markdown if any
    if (currentBlockMarkdown.length > 0) {
      blockMarkdowns.push(currentBlockMarkdown.join('\n'));
    }

    // Parse all block markdowns in parallel (avoiding await in loop)
    const parsePromises = blockMarkdowns.map(async (blockMd) => {
      if (blockMd === null) {
        // Empty block - create empty paragraph
        const emptyBlocks = await editor.tryParseMarkdownToBlocks('');
        if (emptyBlocks.length > 0) {
          return emptyBlocks[0];
        }
        // Fallback: create minimal empty paragraph structure
        return {
          type: 'paragraph',
          content: [],
        } as unknown as Block;
      }
      if (blockMd.trim() !== '') {
        const parsedBlocks = await editor.tryParseMarkdownToBlocks(blockMd);
        return parsedBlocks;
      }
      return null;
    });

    const parsedResults = await Promise.all(parsePromises);

    // Flatten results into enhanced blocks
    parsedResults.forEach((result) => {
      if (result !== null) {
        if (Array.isArray(result)) {
          enhancedBlocks.push(...result);
        } else {
          enhancedBlocks.push(result);
        }
      }
    });

    // If we have enhanced blocks, use them
    if (enhancedBlocks.length > 0) {
      return enhancedBlocks;
    }
  }

  // Fallback to normal parsing
  return editor.tryParseMarkdownToBlocks(markdown);
};

/**
 * Custom Markdown Conversion with Empty Block Preservation
 * Preserves empty blocks by adding <!-- empty --> markers
 */
export const blocksToMarkdownWithEmptyBlocks = async (
  editor: any,
  blocks: Block[],
): Promise<string> => {
  // Identify empty blocks (paragraph blocks with no content or empty content array)
  const emptyBlockPositions: Set<number> = new Set();
  blocks.forEach((block, index) => {
    const isEmpty =
      block.type === 'paragraph' &&
      (!block.content ||
        (Array.isArray(block.content) && block.content.length === 0) ||
        (Array.isArray(block.content) &&
          block.content.every(
            (item: any) =>
              !item ||
              !item.text ||
              (typeof item.text === 'string' && item.text.trim() === ''),
          )));
    if (isEmpty) {
      emptyBlockPositions.add(index);
    }
  });

  // If there are empty blocks, preserve them by building markdown with markers
  if (emptyBlockPositions.size > 0) {
    // Convert all blocks to markdown in parallel
    const markdownPromises = blocks.map(async (block, index) => {
      if (emptyBlockPositions.has(index)) {
        // This is an empty block - return marker
        return '<!-- empty -->';
      }
      // Convert this block to markdown
      const blockMarkdown = await editor.blocksToMarkdownLossy([block]);
      return blockMarkdown.trim();
    });

    const markdownParts = await Promise.all(markdownPromises);

    // Join with double newlines (preserve markers and non-empty parts)
    return markdownParts.join('\n\n');
  }

  // No empty blocks, use normal conversion
  return editor.blocksToMarkdownLossy(blocks);
};
