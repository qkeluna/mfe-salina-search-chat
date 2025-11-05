import { markdownToBlocksWithEmptyBlocks } from '@/lib/helpers/blockNoteEmptyBlocks';
import '@/styles/WorknoteSharedStyles.css';
import type { Block } from '@blocknote/core';
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import { Change, diffWords } from 'diff';
import { debounce } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';

interface WorknoteDiffViewerProps {
  oldContent: string;
  newContent: string;
}

type DiffType = 'added' | 'removed' | 'changed' | 'unchanged';

// Helper function to extract plain text from a block (ignoring markdown syntax)
const extractPlainTextFromBlock = (block: Block): string => {
  const blockAny = block as any;
  if (!blockAny.content) return '';

  if (typeof blockAny.content === 'string') {
    return blockAny.content;
  }

  if (Array.isArray(blockAny.content)) {
    return blockAny.content
      .map((c: any) => {
        if (typeof c === 'string') return c;
        if (c && typeof c === 'object') {
          // Check for text property
          if ('text' in c && typeof c.text === 'string') {
            return c.text;
          }
          // Some blocks might have inlineContent with text
          if ('inlineContent' in c && Array.isArray(c.inlineContent)) {
            return c.inlineContent
              .map((ic: any) => {
                if (typeof ic === 'string') return ic;
                if (ic && typeof ic === 'object' && 'text' in ic) {
                  return ic.text || '';
                }
                return '';
              })
              .join('');
          }
        }
        return '';
      })
      .join('');
  }

  return '';
};

const WorknoteDiffViewer = ({
  oldContent,
  newContent,
}: WorknoteDiffViewerProps) => {
  const oldEditor = useCreateBlockNote();
  const newEditor = useCreateBlockNote();
  const diffEditor = useCreateBlockNote();
  const containerRef = useRef<HTMLDivElement>(null);

  const [oldBlocks, setOldBlocks] = useState<Block[]>([]);
  const [newBlocks, setNewBlocks] = useState<Block[]>([]);
  const [blockDiffTypes, setBlockDiffTypes] = useState<Map<string, DiffType>>(
    new Map(),
  );
  const [textDiffs, setTextDiffs] = useState<Map<string, Change[]>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const highlightingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mutationObserverRef = useRef<MutationObserver | null>(null);
  const styleIntervalRef = useRef<NodeJS.Timeout | null>(null);
  // Cache for computed diffs to avoid re-computation
  const diffCacheRef = useRef<Map<string, Change[]>>(new Map());
  // Track if diff calculation is in progress to prevent multiple runs
  const isCalculatingRef = useRef(false);

  // Detect theme changes
  useEffect(() => {
    const root = document.documentElement;
    const updateTheme = () => {
      setTheme(root.classList.contains('dark') ? 'dark' : 'light');
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Parse markdown to blocks
  useEffect(() => {
    let isMounted = true;

    async function parseBlocks() {
      setIsLoading(true);
      try {
        // Use custom parser that preserves empty blocks
        const oldParsed = await markdownToBlocksWithEmptyBlocks(
          oldEditor,
          oldContent || '',
        );
        const newParsed = await markdownToBlocksWithEmptyBlocks(
          newEditor,
          newContent || '',
        );

        if (!isMounted) return;

        setOldBlocks(oldParsed);
        setNewBlocks(newParsed);
      } catch (error) {
        console.error('Error parsing blocks:', error);
        // Fallback to regular parsing
        try {
          const oldParsed = await oldEditor.tryParseMarkdownToBlocks(
            oldContent || '',
          );
          const newParsed = await newEditor.tryParseMarkdownToBlocks(
            newContent || '',
          );
          if (isMounted) {
            setOldBlocks(oldParsed);
            setNewBlocks(newParsed);
          }
        } catch (fallbackError) {
          console.error('Error in fallback parsing:', fallbackError);
          if (isMounted) {
            setOldBlocks([]);
            setNewBlocks([]);
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    parseBlocks();

    return () => {
      isMounted = false;
    };
  }, [oldContent, newContent, oldEditor, newEditor]);

  // Compare blocks to identify changes using simple text-based matching
  // Always show OLD blocks (selected version) as the base
  // Highlighting shows:
  //   - RED strikethrough: text in selected that was removed in later versions
  //   - GREEN highlight: text in latest that was added (doesn't exist in selected)
  const { blocks: compareBlocks, diffMap: compareDiffMap } = useMemo(() => {
    if (oldBlocks.length === 0 && newBlocks.length === 0) {
      return { blocks: [], diffMap: new Map<string, DiffType>() };
    }

    // Always show OLD blocks (selected version) as base
    const result: Block[] = [];
    const diffMap = new Map<string, DiffType>();
    const matchedOldBlocks = new Set<string>();
    const matchedNewBlocks = new Set<string>();

    // If no old blocks (selected version is empty), all new blocks are "added"
    if (oldBlocks.length === 0) {
      newBlocks.forEach((block) => {
        if (block.id) {
          diffMap.set(block.id, 'added'); // All content is added (nothing in old)
        }
      });
      return { blocks: newBlocks, diffMap };
    }

    // If no new blocks (latest is empty), show selected blocks as "removed"
    if (newBlocks.length === 0) {
      oldBlocks.forEach((block) => {
        if (block.id) {
          diffMap.set(block.id, 'removed'); // Removed in later versions
        }
      });
      return { blocks: oldBlocks, diffMap };
    }

    // Process blocks in order to preserve positional information
    // This ensures blocks appear at their correct positions, not at the end
    // Hybrid approach: combines text similarity (70%) with positional proximity (30%)
    // We need to interleave old and new blocks based on their positions

    // First, match newBlocks to oldBlocks
    newBlocks.forEach((newBlock, newIndex) => {
      if (!newBlock.id) return;

      const newText = extractPlainTextFromBlock(newBlock);

      // Find matching old block using hybrid approach: text similarity + positional proximity
      // This prevents blocks from being incorrectly matched when they're far apart
      let matchingOldBlock: Block | null = null;
      let matchingOldBlockId: string | undefined;
      let bestSimilarity = 0;
      let bestScore = -1; // Combined score: similarity + positional proximity

      oldBlocks.forEach((oldBlock, oldIndex) => {
        if (!oldBlock.id || matchedOldBlocks.has(oldBlock.id)) return;

        const oldText = extractPlainTextFromBlock(oldBlock);

        // Calculate positional distance (closer blocks get higher score)
        const positionDistance = Math.abs(newIndex - oldIndex);
        const maxDistance = Math.max(newBlocks.length, oldBlocks.length);
        const positionScore =
          maxDistance > 0 ? 1 - positionDistance / maxDistance : 1; // Closer = higher score (0 to 1)

        // Exact match gets highest priority
        if (oldText === newText) {
          // Prefer exact matches that are close in position
          // Exact match base score: 1.0, with small positional bias: +0.1 max
          const exactMatchScore = 1 + positionScore * 0.1; // 1.0 to 1.1
          if (exactMatchScore > bestScore) {
            matchingOldBlock = oldBlock;
            matchingOldBlockId = oldBlock.id;
            bestSimilarity = 1;
            bestScore = exactMatchScore;
          }
          return;
        }

        // Similarity match (at least 30% similar)
        const oldWords = oldText.split(/\s+/).filter((w) => w.length > 0);
        const newWords = newText.split(/\s+/).filter((w) => w.length > 0);

        if (oldWords.length > 0 && newWords.length > 0) {
          const matchingWords = oldWords.filter((w) => newWords.includes(w));
          const similarity =
            (matchingWords.length * 2) / (oldWords.length + newWords.length);

          // Increased threshold to 0.7 for stricter matching (consistent with text-level diff)
          // Combined with positional bias for better accuracy
          if (similarity > 0.7) {
            // Combined score: 70% similarity, 30% positional proximity
            // This ensures blocks that are both similar AND close in position are preferred
            const combinedScore = similarity * 0.7 + positionScore * 0.3;

            if (combinedScore > bestScore) {
              bestSimilarity = similarity;
              bestScore = combinedScore;
              matchingOldBlock = oldBlock;
              matchingOldBlockId = oldBlock.id;
            }
          }
        }
      });

      // Only accept match if similarity is high enough (0.7 threshold) or exact match
      if (matchingOldBlock && matchingOldBlockId && bestSimilarity >= 0.7) {
        // Found match - use old block (selected version) but check if changed
        const oldText = extractPlainTextFromBlock(matchingOldBlock);
        if (oldText === newText) {
          // No changes
          diffMap.set(matchingOldBlockId, 'unchanged');
        } else {
          // Modified between versions
          diffMap.set(matchingOldBlockId, 'changed');
        }
        // Store the position where this block should be inserted
        // We'll insert it at newIndex position
        result.push(matchingOldBlock); // Use old block to preserve selected version
        matchedOldBlocks.add(matchingOldBlockId);
        matchedNewBlocks.add(newBlock.id);
      } else {
        // No match found - this block is new (added in latest)
        result.push(newBlock); // Add new block at its correct position
        diffMap.set(newBlock.id, 'added'); // Added in latest
        matchedNewBlocks.add(newBlock.id);
      }
    });

    // Insert unmatched old blocks (removed blocks) at their original positions
    // Instead of appending at the end, we insert them based on their original index
    // Process removed blocks in reverse order to maintain correct insertion positions
    const removedBlocks: Array<{ block: Block; index: number }> = [];
    oldBlocks.forEach((oldBlock, oldIndex) => {
      if (oldBlock.id && !matchedOldBlocks.has(oldBlock.id)) {
        removedBlocks.push({ block: oldBlock, index: oldIndex });
      }
    });

    // Sort removed blocks by their original index (ascending)
    removedBlocks.sort((a, b) => a.index - b.index);

    // Insert removed blocks at their original positions
    // We need to consider both matched blocks and new blocks when finding insertion position
    removedBlocks.forEach(({ block, index: oldIndex }) => {
      // Find the appropriate position to insert this removed block
      // It should be inserted at a position that maintains relative order
      // Calculate where to insert based on original position
      let insertIndex = result.length;

      // Find blocks that were matched from oldBlocks at positions after oldIndex
      // We want to insert this removed block before blocks that came after it originally
      for (let i = 0; i < result.length; i += 1) {
        const resultBlock = result[i];
        if (resultBlock.id) {
          // Check if this is a matched old block
          const matchedOldIndex = oldBlocks.findIndex(
            (b) => b.id === resultBlock.id,
          );

          // If this matched block was originally after our removed block, insert before it
          if (matchedOldIndex > oldIndex) {
            insertIndex = i;
            break;
          }

          // Check if this is a new block (added) and if it was inserted at a position
          // that corresponds to where blocks after oldIndex would be
          // We can't know the exact position of new blocks relative to old blocks,
          // but we can insert removed blocks before matched blocks that came after them
          // For new blocks, we'll insert removed blocks at the end if no matched block found
        }
      }

      // Insert the removed block at the calculated position
      result.splice(insertIndex, 0, block);
      if (block.id) {
        diffMap.set(block.id, 'removed');
      }
    });

    return { blocks: result, diffMap };
  }, [oldBlocks, newBlocks]);

  // Calculate text-level diffs for changed blocks (async with caching and debouncing)
  // BASE: oldContent (oldBlocks) - this is what we display
  // COMPARISON: newContent (newBlocks) - this is what we compare against
  // Uses diffWords(oldText, newText) where:
  //   - removed: true → text in oldText (base) that's NOT in newText → RED strikethrough (exists in rendered)
  //   - added: true → text in newText (comparison) that's NOT in oldText (base) → GREEN highlight (doesn't exist in base, will inject)
  //   - neither → text in both → unchanged
  useEffect(() => {
    // Prevent multiple simultaneous calculations
    if (isCalculatingRef.current) {
      return undefined;
    }

    const calculateTextDiffs = async () => {
      isCalculatingRef.current = true;
      const textDiffMap = new Map<string, Change[]>();

      try {
        // BASE: oldContent (oldBlocks) - what we display
        // COMPARISON: newContent (newBlocks) - what we compare against
        // Match blocks by text, then run diffWords(oldText, newText) on matched pairs
        const matchedNewBlocks = new Set<string>();
        const oldToNewMap = new Map<string, Block>();

        // Match old blocks (base) to new blocks (comparison) by text content
        // Using hybrid approach: text similarity + positional proximity for consistency
        oldBlocks.forEach((oldBlock, oldIndex) => {
          if (!oldBlock.id) return;

          const oldText = extractPlainTextFromBlock(oldBlock);
          if (oldText.trim().length === 0) {
            const emptyNewBlock = newBlocks.find(
              (nb) =>
                nb.id &&
                !matchedNewBlocks.has(nb.id) &&
                extractPlainTextFromBlock(nb).trim().length === 0,
            );
            if (emptyNewBlock?.id) {
              oldToNewMap.set(oldBlock.id, emptyNewBlock);
              matchedNewBlocks.add(emptyNewBlock.id);
            }
            return;
          }

          let bestMatch: Block | null = null;
          let bestSimilarity = 0;
          let bestScore = -1; // Combined score: similarity + positional proximity

          newBlocks.forEach((newBlock, newIndex) => {
            if (!newBlock.id || matchedNewBlocks.has(newBlock.id)) return;

            const newText = extractPlainTextFromBlock(newBlock);

            // Calculate positional distance (closer blocks get higher score)
            const positionDistance = Math.abs(oldIndex - newIndex);
            const maxDistance = Math.max(newBlocks.length, oldBlocks.length);
            const positionScore =
              maxDistance > 0 ? 1 - positionDistance / maxDistance : 1; // Closer = higher score (0 to 1)

            // Exact match gets highest priority
            if (oldText === newText) {
              // Prefer exact matches that are close in position
              const exactMatchScore = 1 + positionScore * 0.1; // 1.0 to 1.1
              if (exactMatchScore > bestScore) {
                bestMatch = newBlock;
                bestSimilarity = 1;
                bestScore = exactMatchScore;
              }
              return;
            }

            const oldWords = oldText.split(/\s+/).filter((w) => w.length > 0);
            const newWords = newText.split(/\s+/).filter((w) => w.length > 0);

            if (oldWords.length > 0 && newWords.length > 0) {
              const matchingWords = oldWords.filter((w) =>
                newWords.includes(w),
              );
              const similarity =
                (matchingWords.length * 2) /
                (oldWords.length + newWords.length);

              // Increased threshold to 0.7 for stricter matching
              // Combined with positional bias for better accuracy
              if (similarity > 0.7) {
                // Combined score: 70% similarity, 30% positional proximity
                const combinedScore = similarity * 0.7 + positionScore * 0.3;

                if (combinedScore > bestScore) {
                  bestSimilarity = similarity;
                  bestScore = combinedScore;
                  bestMatch = newBlock;
                }
              }
            }
          });

          // Only accept match if similarity is high enough (0.7 threshold)
          if (bestMatch !== null && bestSimilarity >= 0.7) {
            const matchedBlock = bestMatch as Block & { id: string };
            if (matchedBlock.id) {
              oldToNewMap.set(oldBlock.id, bestMatch);
              matchedNewBlocks.add(matchedBlock.id);
            }
          }
        });

        const promises: Promise<void>[] = [];

        // Process matched blocks - run diffWords for changed blocks
        oldBlocks.forEach((oldBlock) => {
          if (!oldBlock.id) return;

          const matchedNewBlock = oldToNewMap.get(oldBlock.id);
          const oldText = extractPlainTextFromBlock(oldBlock);
          const newText = matchedNewBlock
            ? extractPlainTextFromBlock(matchedNewBlock)
            : '';

          if (!matchedNewBlock) {
            // No match - entire block is removed
            const promise = (async () => {
              try {
                if (oldText.trim().length > 0) {
                  textDiffMap.set(oldBlock.id, [
                    { value: oldText, removed: true },
                  ]);
                }
              } catch (error) {
                console.error(
                  'Error calculating text diff for removed block:',
                  error,
                );
              }
            })();
            promises.push(promise);
          } else if (oldText !== newText) {
            // Matched but different - run diffWords(oldText, newText) to highlight changes
            // oldText is from oldBlocks (base), newText is from newBlocks (comparison)
            const promise = (async () => {
              try {
                // OPTIMIZATION: Skip diff if text is too long (prevent crashes)
                const MAX_TEXT_LENGTH = 5000;
                const totalLength = Math.max(oldText.length, newText.length);

                if (totalLength > MAX_TEXT_LENGTH) {
                  console.warn(
                    `Block ${oldBlock.id} text too long (${totalLength} chars), skipping word-level diff`,
                  );
                  return;
                }

                // OPTIMIZATION: Check cache first
                const cacheKey = `${oldText}:::${newText}`;
                let diffs: Change[];

                if (diffCacheRef.current.has(cacheKey)) {
                  diffs = diffCacheRef.current.get(cacheKey)!;
                } else {
                  // Run diffWords(oldText, newText) - base is oldText (from oldBlocks)
                  diffs = diffWords(oldText, newText);

                  // Cache the result
                  diffCacheRef.current.set(cacheKey, diffs);
                  if (diffCacheRef.current.size > 100) {
                    const firstKey = diffCacheRef.current.keys().next().value;
                    if (firstKey) {
                      diffCacheRef.current.delete(firstKey);
                    }
                  }
                }

                if (diffs.length > 0) {
                  // Check if there are actual changes (not just whitespace)
                  const hasRealChanges = diffs.some(
                    (change) =>
                      (change.removed || change.added) &&
                      change.value.trim().length > 0,
                  );
                  if (hasRealChanges) {
                    textDiffMap.set(oldBlock.id, diffs);
                  }
                }
              } catch (error) {
                console.error('Error calculating text diff:', error);
              }
            })();
            promises.push(promise);
          }
          // If oldText === newText, no diff needed (unchanged)
        });

        // Process unmatched new blocks - entire block is added
        newBlocks.forEach((newBlock) => {
          if (newBlock.id && !matchedNewBlocks.has(newBlock.id)) {
            const promise = (async () => {
              try {
                const newPlainText = extractPlainTextFromBlock(newBlock);

                if (newPlainText.trim().length > 0) {
                  textDiffMap.set(newBlock.id, [
                    { value: newPlainText, added: true },
                  ]);
                }
              } catch (error) {
                console.error(
                  'Error calculating text diff for added block:',
                  error,
                );
              }
            })();
            promises.push(promise);
          }
        });

        await Promise.all(promises);
        setTextDiffs(textDiffMap);
      } finally {
        isCalculatingRef.current = false;
      }
    };

    // Debounce the calculation to prevent multiple runs
    const debouncedCalculate = debounce(calculateTextDiffs, 300);

    if (oldBlocks.length > 0 || newBlocks.length > 0) {
      debouncedCalculate();
    }

    // Cleanup: cancel debounce on unmount or dependency change
    return () => {
      debouncedCalculate.cancel();
      isCalculatingRef.current = false;
    };
  }, [oldBlocks, newBlocks]);

  // Update diff blocks when comparison changes
  useEffect(() => {
    setBlockDiffTypes(compareDiffMap);
    if (compareBlocks.length > 0) {
      diffEditor.replaceBlocks(diffEditor.document, compareBlocks);
      // Clear diff-applied flags when blocks change to allow re-highlighting
      if (containerRef.current) {
        containerRef.current
          .querySelectorAll('[data-diff-applied]')
          .forEach((el) => el.removeAttribute('data-diff-applied'));
      }
    }
  }, [compareBlocks, compareDiffMap, diffEditor]);

  // Helper function to force styles on a span element to override BlockNote
  const forceSpanStyles = (
    span: HTMLSpanElement,
    type: 'removed' | 'added',
  ) => {
    // Use setProperty with important flag for maximum override
    // Don't remove style attribute - just set properties directly
    if (type === 'removed') {
      span.style.setProperty('text-decoration', 'line-through', 'important');
      span.style.setProperty('padding', '2px 0', 'important');
      span.style.setProperty('opacity', '0.8', 'important');
      span.style.setProperty('display', 'inline', 'important');
      span.style.setProperty('border-radius', '2px', 'important');
    } else {
      span.style.setProperty(
        'background-color',
        'rgba(255, 204, 0, 0.6)',
        'important',
      );
      span.style.setProperty('padding', '2px 4px', 'important');
      span.style.setProperty('display', 'inline', 'important');
      span.style.setProperty('border-radius', '4px', 'important');
      span.style.setProperty('color', '#292928', 'important');
    }

    // Ensure className is set using setAttribute
    if (type === 'removed') {
      span.setAttribute('class', 'diff-text-removed');
    } else {
      span.setAttribute('class', 'diff-text-added');
    }
  };

  // Helper function to process diff and build HTML with spans
  // Preserves HTML structure by only wrapping text content
  const processDiffWithSelectiveWrapping = (textDiff: Change[]): string => {
    let result = '';

    textDiff.forEach((change) => {
      if (change.removed) {
        // Text removed - wrap with strikethrough span
        // Escape HTML in text content to prevent XSS
        const escapedText = change.value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        result += `<span class="diff-text-removed" data-diff="removed" data-diff-persist="true">${escapedText}</span>`;
      } else if (change.added) {
        // Text added - wrap with highlight span
        // Escape HTML in text content to prevent XSS
        const escapedText = change.value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        result += `<span class="diff-text-added" data-diff="added" data-diff-persist="true">${escapedText}</span>`;
      } else {
        // Unchanged text - preserve as-is (escape HTML)
        const escapedText = change.value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        result += escapedText;
      }
    });

    return result;
  };

  // Helper function to apply text-level highlighting to a DOM element
  // Uses selective wrapping to preserve HTML structure while only wrapping text content
  // This approach finds the content element (h1, p, etc.) and applies diff to its content
  // preserving all HTML tags while only wrapping text nodes with styling spans
  // BASE: oldContent (oldBlocks) - this is what's rendered and displayed
  // COMPARISON: newContent (newBlocks) - this is what we compare against
  // Highlights show:
  //   - RED strikethrough: text in oldContent (base) that was removed in newContent
  //   - GREEN highlight: text in newContent (comparison) that was added (doesn't exist in base)
  // Uses diffWords(oldText, newText) results (Change[]) where:
  //   - removed: true → text in oldText (base) not in newText → RED strikethrough
  //   - added: true → text in newText (comparison) not in oldText (base) → GREEN highlight
  //   - neither → text in both → unchanged
  const applyTextDiffHighlighting = (element: Element, textDiff: Change[]) => {
    // OPTIMIZATION: Skip if already highlighted to prevent duplicate DOM mutations
    if (element.hasAttribute('data-diff-applied')) {
      return;
    }

    const blockId = element.getAttribute('data-id');
    if (!blockId) return;

    // Find the actual content element (h1, h2, p, li, blockquote, td, th, etc.)
    // This preserves the HTML structure instead of clearing everything
    // BlockNote renders content inside these elements, so we target them specifically
    const contentElement =
      element.querySelector(
        'h1, h2, h3, h4, h5, h6, p, li, blockquote, td, th, code, pre',
      ) ||
      element.querySelector('[data-node-type]') ||
      element;

    // If we found a specific content element (not the block container itself)
    if (contentElement && contentElement !== element) {
      // Process diff with selective wrapping - builds HTML with spans wrapping text
      // The textDiff contains plain text changes, we wrap them in spans
      const processedHtml = processDiffWithSelectiveWrapping(textDiff);

      // Replace the content element's innerHTML with processed version
      // This preserves the wrapper element (h1, p, etc.) while updating its content
      // Example:
      //   Before: <h1>Key Projects</h1>
      //   After:  <h1><span class="diff-added">Key Projects</span></h1>
      // The <h1> wrapper is preserved, only the content inside is updated
      contentElement.innerHTML = processedHtml;

      // Apply styles to all newly created spans
      const spans = contentElement.querySelectorAll(
        'span[data-diff-persist="true"]',
      );
      spans.forEach((span) => {
        if (span instanceof HTMLSpanElement) {
          const type = span.getAttribute('data-diff') as 'removed' | 'added';
          if (type) {
            forceSpanStyles(span, type);
          }
        }
      });
    } else {
      // Fallback: Apply to element itself (for blocks without specific content elements)
      const processedHtml = processDiffWithSelectiveWrapping(textDiff);
      const targetElement = element as HTMLElement;
      targetElement.innerHTML = processedHtml;

      // Apply styles to all newly created spans
      const spans = element.querySelectorAll('span[data-diff-persist="true"]');
      spans.forEach((span) => {
        if (span instanceof HTMLSpanElement) {
          const type = span.getAttribute('data-diff') as 'removed' | 'added';
          if (type) {
            forceSpanStyles(span, type);
          }
        }
      });
    }

    element.setAttribute('data-diff-applied', 'true');
  };

  // Function to apply highlighting - reusable for both timeout and MutationObserver
  const applyHighlighting = () => {
    if (!containerRef.current || isLoading) return;

    // Find all block elements and apply diff classes
    const blockElements =
      containerRef.current.querySelectorAll('[data-node-type]');

    blockElements.forEach((element) => {
      // Get block ID from data attribute
      const blockId = element.getAttribute('data-id');
      if (!blockId) return;

      // Get diff type from map
      const diffType = blockDiffTypes.get(blockId);
      const textDiff = textDiffs.get(blockId);

      // Check if this is an empty block
      const blockText = extractPlainTextFromBlock(
        compareBlocks.find((b) => b.id === blockId) || ({} as Block),
      );
      const isEmpty = blockText.trim().length === 0;

      // Remove existing diff classes
      element.classList.remove('diff-added', 'diff-removed', 'diff-changed');

      // Apply block-level class
      if (diffType === 'added') {
        element.classList.add('diff-added');
      } else if (diffType === 'removed') {
        element.classList.add('diff-removed');
      } else if (diffType === 'changed') {
        element.classList.add('diff-changed');
      }

      // Highlight empty blocks with yellow background (only the empty space)
      // Only highlight if the empty block was actually added, removed, or changed in this comparison
      // Don't highlight empty blocks that are unchanged (exist in both versions)
      if (isEmpty && diffType && diffType !== 'unchanged') {
        element.classList.add('diff-empty-block');
        // CSS will handle the height based on element type (h1-h6, p)
        // and the 4px-wide background color
      } else {
        // Remove empty block class if it was previously applied but block is now unchanged
        element.classList.remove('diff-empty-block');
      }

      // Apply text-level highlighting for changed AND added blocks
      // Added blocks need their entire content highlighted in green
      if (
        (diffType === 'changed' || diffType === 'added') &&
        textDiff &&
        textDiff.length > 0 &&
        !element.hasAttribute('data-diff-applied')
      ) {
        applyTextDiffHighlighting(element, textDiff);
      }
    });
  };

  // Apply diff highlighting via CSS after render with MutationObserver to preserve spans
  useEffect(() => {
    if (!containerRef.current || isLoading) return;

    // Clear previous timeout
    if (highlightingTimeoutRef.current) {
      clearTimeout(highlightingTimeoutRef.current);
    }

    // Initial delay to ensure BlockNote has finished rendering
    // Increased delay to ensure DOM is fully ready and text nodes are populated
    highlightingTimeoutRef.current = setTimeout(() => {
      if (!containerRef.current || isLoading) return;

      // Wait for text nodes to be available - check if any block has text content
      const hasTextNodes =
        containerRef.current.querySelector('[data-node-type]');
      if (!hasTextNodes) {
        // DOM not ready yet - try again after a delay
        highlightingTimeoutRef.current = setTimeout(() => {
          if (!containerRef.current || isLoading) return;
          applyHighlighting();
        }, 300);
        return;
      }

      applyHighlighting();

      // Set up MutationObserver to watch for removed diff spans and style changes
      // Enhanced to handle BlockNote's DOM cleanup and re-highlight when spans are removed
      mutationObserverRef.current = new MutationObserver((mutations) => {
        let shouldReapply = false;

        mutations.forEach((mutation) => {
          // Protect diff spans from BlockNote cleanup - skip mutations on protected elements
          if (mutation.target instanceof HTMLElement) {
            if (mutation.target.hasAttribute('data-diff-persist')) {
              // This is our protected span - handle it specially
              if (mutation.type === 'attributes') {
                const target = mutation.target as Element;
                // Re-apply styles immediately when style or class attributes change
                if (
                  mutation.attributeName === 'style' ||
                  mutation.attributeName === 'class'
                ) {
                  const type =
                    target.getAttribute('data-diff') === 'removed'
                      ? 'removed'
                      : 'added';
                  if (target instanceof HTMLSpanElement) {
                    forceSpanStyles(target, type);
                  }
                }
              }
              // Don't trigger reapply for protected spans
              return;
            }
          }

          // Check if attributes were changed on diff spans (BlockNote might be cleaning them)
          if (mutation.type === 'attributes') {
            const target = mutation.target as Element;
            if (target.hasAttribute('data-diff-persist')) {
              // Re-apply styles immediately when style or class attributes change
              if (
                mutation.attributeName === 'style' ||
                mutation.attributeName === 'class'
              ) {
                const type =
                  target.getAttribute('data-diff') === 'removed'
                    ? 'removed'
                    : 'added';
                if (target instanceof HTMLSpanElement) {
                  forceSpanStyles(target, type);
                }
              }
            }
          }

          // Check if BlockNote removed our diff spans (childList mutations)
          if (mutation.type === 'childList') {
            // Check if any removed nodes were our diff spans
            const removedDiffSpans = Array.from(mutation.removedNodes).filter(
              (node) =>
                node instanceof Element &&
                node.hasAttribute('data-diff-persist'),
            );

            if (removedDiffSpans.length > 0) {
              // BlockNote removed our spans - re-highlight
              shouldReapply = true;
            }
          }
        });

        // Re-apply highlighting if spans were removed
        if (shouldReapply) {
          // Clear the diff-applied flag to allow re-highlighting
          if (containerRef.current) {
            containerRef.current
              .querySelectorAll('[data-diff-applied]')
              .forEach((el) => el.removeAttribute('data-diff-applied'));
          }
          // Re-apply highlighting after a short delay
          setTimeout(() => {
            if (containerRef.current && !isLoading) {
              applyHighlighting();
            }
          }, 50);
        }
      });

      // Observe the container for changes
      if (containerRef.current) {
        mutationObserverRef.current.observe(containerRef.current, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-diff-persist', 'class', 'style'],
        });
      }

      // Set up periodic re-application of styles to combat BlockNote cleanup
      // Re-apply styles every 500ms to ensure they persist
    }); // Increased delay to 500ms to ensure BlockNote has fully rendered all text nodes

    // Cleanup function
    // eslint-disable-next-line consistent-return
    return () => {
      if (highlightingTimeoutRef.current) {
        clearTimeout(highlightingTimeoutRef.current);
        highlightingTimeoutRef.current = null;
      }
      if (mutationObserverRef.current) {
        mutationObserverRef.current.disconnect();
        mutationObserverRef.current = null;
      }
      if (styleIntervalRef.current) {
        clearInterval(styleIntervalRef.current);
        styleIntervalRef.current = null;
      }
    };
  }, [blockDiffTypes, textDiffs, isLoading]);

  if (isLoading) {
    return (
      <div className="worknote-shared h-full w-full !bg-transparent">
        <div className="animate-pulse space-y-2">
          <div className="h-4 w-3/4 rounded bg-gray-300" />
          <div className="h-4 w-1/2 rounded bg-gray-300" />
          <div className="h-4 w-5/6 rounded bg-gray-300" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="worknote-shared h-full w-full !bg-transparent"
    >
      <BlockNoteView
        editor={diffEditor}
        editable={false}
        theme={theme}
        className="h-full w-full !bg-transparent"
      />
    </div>
  );
};

export default WorknoteDiffViewer;
