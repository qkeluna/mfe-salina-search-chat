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
        const oldParsed = await oldEditor.tryParseMarkdownToBlocks(
          oldContent || '',
        );
        const newParsed = await newEditor.tryParseMarkdownToBlocks(
          newContent || '',
        );

        if (!isMounted) return;

        setOldBlocks(oldParsed);
        setNewBlocks(newParsed);
      } catch (error) {
        console.error('Error parsing blocks:', error);
        if (isMounted) {
          setOldBlocks([]);
          setNewBlocks([]);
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

  // Compare blocks to identify changes
  // Always show SELECTED version (oldBlocks) as the base
  // Highlighting shows:
  //   - RED strikethrough: text in selected that was removed in later versions
  //   - GREEN highlight: text in latest that was added (doesn't exist in selected)
  const { blocks: compareBlocks, diffMap: compareDiffMap } = useMemo(() => {
    if (oldBlocks.length === 0 && newBlocks.length === 0) {
      return { blocks: [], diffMap: new Map<string, DiffType>() };
    }

    // Always show SELECTED version (oldBlocks) as the base
    const result: Block[] = [];
    const diffMap = new Map<string, DiffType>();

    // If no old blocks (selected version is empty), show latest blocks as "added" (green highlight)
    if (oldBlocks.length === 0) {
      newBlocks.forEach((block) => {
        result.push(block);
        if (block.id) {
          diffMap.set(block.id, 'added'); // Added in later versions
        }
      });
      return { blocks: result, diffMap };
    }

    // If no new blocks (latest is empty), show selected blocks as "removed" (strikethrough)
    if (newBlocks.length === 0) {
      oldBlocks.forEach((block) => {
        result.push(block);
        if (block.id) {
          diffMap.set(block.id, 'removed'); // Removed in later versions
        }
      });
      return { blocks: result, diffMap };
    }

    // OPTIMIZED: Simple block-by-block comparison (no diffWords on entire text)
    // This prevents crashes from comparing huge concatenated strings
    const maxBlocks = Math.max(oldBlocks.length, newBlocks.length);
    const processedOldBlocks = new Set<string>();
    const processedNewBlocks = new Set<string>();

    for (let i = 0; i < maxBlocks; i += 1) {
      const oldBlock = oldBlocks[i];
      const newBlock = newBlocks[i];

      if (!oldBlock && newBlock && newBlock.id) {
        // Block exists only in new - added
        if (!processedNewBlocks.has(newBlock.id)) {
          result.push(newBlock);
          diffMap.set(newBlock.id, 'added');
          processedNewBlocks.add(newBlock.id);
        }
      } else if (oldBlock && !newBlock && oldBlock.id) {
        // Block exists only in old - removed
        if (!processedOldBlocks.has(oldBlock.id)) {
          result.push(oldBlock);
          diffMap.set(oldBlock.id, 'removed');
          processedOldBlocks.add(oldBlock.id);
        }
      } else if (oldBlock && newBlock && oldBlock.id) {
        // Both blocks exist - compare text content directly
        const oldText = extractPlainTextFromBlock(oldBlock);
        const newText = extractPlainTextFromBlock(newBlock);

        if (oldText === newText && !processedOldBlocks.has(oldBlock.id)) {
          // Blocks are unchanged
          result.push(oldBlock);
          diffMap.set(oldBlock.id, 'unchanged');
          processedOldBlocks.add(oldBlock.id);
          if (newBlock.id) {
            processedNewBlocks.add(newBlock.id);
          }
        } else if (!processedOldBlocks.has(oldBlock.id)) {
          // Blocks have different content - mark as changed
          // Text-level diffWords (line ~406) will handle word-level highlighting
          result.push(oldBlock);
          diffMap.set(oldBlock.id, 'changed');
          processedOldBlocks.add(oldBlock.id);
          if (newBlock.id) {
            processedNewBlocks.add(newBlock.id);
          }
        }
      }
    }

    // Handle any remaining blocks that weren't processed by diff
    for (let i = 0; i < oldBlocks.length; i += 1) {
      const block = oldBlocks[i];
      if (block && block.id && !processedOldBlocks.has(block.id)) {
        result.push(block);
        diffMap.set(block.id, 'removed');
      }
    }

    for (let i = 0; i < newBlocks.length; i += 1) {
      const block = newBlocks[i];
      if (block && block.id && !processedNewBlocks.has(block.id)) {
        result.push(block);
        diffMap.set(block.id, 'added');
      }
    }

    return { blocks: result, diffMap };
  }, [oldBlocks, newBlocks]);

  // OPTIMIZED: Calculate text-level diffs for changed blocks (async with caching and debouncing)
  // Compare selected version (oldBlocks) vs latest version (newBlocks)
  // Uses diffWords for word-level granularity highlighting (per-block, not entire text)
  // Returns Change[] where:
  //   - removed: true → text in selected (oldText) that's NOT in latest (newText) → RED strikethrough (exists in rendered)
  //   - added: true → text in latest (newText) that's NOT in selected (oldText) → GREEN highlight (doesn't exist, will inject)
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
        // Find all blocks that need text diff calculation
        const maxLength = Math.max(oldBlocks.length, newBlocks.length);
        const promises: Promise<void>[] = [];

        for (let i = 0; i < maxLength; i += 1) {
          const oldBlock = oldBlocks[i]; // Selected version (BASE)
          const newBlock = newBlocks[i]; // Latest version

          // Calculate text diff for changed blocks
          if (oldBlock && newBlock && oldBlock.id && newBlock.id) {
            const oldBlockContent = JSON.stringify(oldBlock);
            const newBlockContent = JSON.stringify(newBlock);

            if (oldBlockContent !== newBlockContent) {
              // Changed block - calculate text diff per block (not entire text)
              const promise = (async () => {
                try {
                  // Extract plain text from blocks (ignoring markdown syntax)
                  const oldPlainText = extractPlainTextFromBlock(oldBlock);
                  const newPlainText = extractPlainTextFromBlock(newBlock);

                  // OPTIMIZATION: Skip diff if text is too long (prevent crashes)
                  const MAX_TEXT_LENGTH = 5000; // characters per block
                  const totalLength = Math.max(
                    oldPlainText.length,
                    newPlainText.length,
                  );

                  if (totalLength > MAX_TEXT_LENGTH) {
                    // Text too long - mark as changed but skip word-level diff
                    console.warn(
                      `Block ${oldBlock.id} text too long (${totalLength} chars), skipping word-level diff`,
                    );
                    return;
                  }

                  // OPTIMIZATION: Check cache first
                  const cacheKey = `${oldPlainText}:::${newPlainText}`;
                  let diffs: Change[];

                  if (diffCacheRef.current.has(cacheKey)) {
                    diffs = diffCacheRef.current.get(cacheKey)!;
                  } else {
                    // Use diffWords for word-level granularity (per-block only)
                    diffs = diffWords(oldPlainText, newPlainText);
                    // Cache the result
                    diffCacheRef.current.set(cacheKey, diffs);
                    // Limit cache size to prevent memory leaks
                    if (diffCacheRef.current.size > 100) {
                      const firstKey = diffCacheRef.current.keys().next().value;
                      if (firstKey) {
                        diffCacheRef.current.delete(firstKey);
                      }
                    }
                  }

                  if (oldBlock.id && diffs.length > 0) {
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
          } else if (!oldBlock && newBlock && newBlock.id) {
            // Block exists only in latest (not in selected) → all text is "added"
            const promise = (async () => {
              try {
                const newPlainText = extractPlainTextFromBlock(newBlock);

                if (newBlock.id && newPlainText.trim().length > 0) {
                  textDiffMap.set(newBlock.id, [
                    { value: newPlainText, added: true },
                  ]);
                }
              } catch (error) {
                console.error(
                  'Error calculating text diff for new block:',
                  error,
                );
              }
            })();
            promises.push(promise);
          } else if (oldBlock && !newBlock && oldBlock.id) {
            // Block exists only in selected (not in latest) → all text is "removed"
            const promise = (async () => {
              try {
                const oldPlainText = extractPlainTextFromBlock(oldBlock);

                if (oldBlock.id && oldPlainText.trim().length > 0) {
                  textDiffMap.set(oldBlock.id, [
                    { value: oldPlainText, removed: true },
                  ]);
                }
              } catch (error) {
                console.error(
                  'Error calculating text diff for old block:',
                  error,
                );
              }
            })();
            promises.push(promise);
          }
        }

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

  // Helper function to apply text-level highlighting to a DOM element
  // Shows SELECTED version content with highlighting:
  //   - RED strikethrough: text in selected that was removed in later versions (exists in rendered)
  //   - GREEN highlight: text in latest that was added (doesn't exist in selected, will inject)
  // Uses diffWords results (Change[]) where:
  //   - removed: true → text in selected not in latest → RED strikethrough (exists in rendered)
  //   - added: true → text in latest not in selected → GREEN highlight (doesn't exist, will inject)
  //   - neither → text in both → unchanged
  // OPTIMIZATION: Prevents re-applying highlights multiple times
  const applyTextDiffHighlighting = (element: Element, textDiff: Change[]) => {
    // OPTIMIZATION: Skip if already highlighted to prevent duplicate DOM mutations
    if (element.hasAttribute('data-diff-applied')) {
      return;
    }

    // Get block ID to find the original old text for validation
    const blockId = element.getAttribute('data-id');
    if (!blockId) return;

    // Get all text nodes within this element (excluding already highlighted nodes)
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (
          parent?.tagName === 'SCRIPT' ||
          parent?.tagName === 'STYLE' ||
          parent?.classList.contains('diff-text-added') ||
          parent?.classList.contains('diff-text-removed') ||
          parent?.hasAttribute('data-diff-persist')
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    // Collect all text nodes
    const textNodes: { node: Text; text: string }[] = [];
    let currentNode: Node | null = null;

    // eslint-disable-next-line no-cond-assign
    while ((currentNode = walker.nextNode())) {
      const textNode = currentNode as Text;
      const text = textNode.textContent || '';
      if (text.length > 0) {
        textNodes.push({
          node: textNode,
          text,
        });
      }
    }

    if (textNodes.length === 0) return;

    // Get rendered text (from DOM - this is the old/selected version)
    const renderedText = textNodes.map(({ text }) => text).join('');

    // VALIDATION: Reconstruct the old text from textDiff to verify it matches
    // This ensures we're applying the correct diff
    const oldTextFromDiff = textDiff
      .filter((change) => !change.added)
      .map((change) => change.value)
      .join('');

    // Normalize whitespace for comparison (collapse multiple spaces/newlines)
    const normalizeText = (text: string) => text.replace(/\s+/g, ' ').trim();
    const normalizedRendered = normalizeText(renderedText);
    const normalizedOldDiff = normalizeText(oldTextFromDiff);

    // Skip highlighting for empty or very short text blocks to avoid false positives
    if (normalizedRendered.length === 0 || normalizedOldDiff.length === 0) {
      // Empty text blocks - skip highlighting to prevent misalignment
      return;
    }

    // If the rendered text doesn't roughly match what we expect, skip highlighting
    // This prevents highlighting wrong text on first render when DOM isn't ready
    if (
      Math.abs(normalizedRendered.length - normalizedOldDiff.length) >
      Math.max(normalizedOldDiff.length * 0.2, 10) // Allow 20% difference or at least 10 chars
    ) {
      // Text length differs significantly - likely DOM not ready yet or mismatch
      console.warn(
        `Text length mismatch for block ${blockId}. Rendered: ${normalizedRendered.length}, Expected: ${normalizedOldDiff.length}. Skipping highlight.`,
      );
      return;
    }

    // Process the first text node (we'll replace it with a complete fragment)
    const firstTextNode = textNodes[0];
    if (
      !firstTextNode ||
      !firstTextNode.node.parentNode ||
      firstTextNode.node.parentElement?.classList.contains(
        'diff-text-removed',
      ) ||
      firstTextNode.node.parentElement?.classList.contains('diff-text-added') ||
      firstTextNode.node.parentElement?.hasAttribute('data-diff-persist')
    ) {
      return;
    }

    // Build a complete fragment directly from the diff
    // We rebuild the old text (removed + unchanged) and inject added text inline
    // Use sequential matching to handle added text correctly and prevent misalignment
    const fragment = document.createDocumentFragment();

    // Track position in rendered text to match removed/unchanged portions
    // Only advance when we match text that exists in rendered (removed/unchanged)
    let renderedPos = 0;
    let shouldAbort = false; // Flag to abort if misalignment detected

    // Process diff changes sequentially
    // CRITICAL: Process removed and unchanged together first to maintain alignment,
    // then inject added text at the correct positions
    for (let i = 0; i < textDiff.length; i += 1) {
      if (shouldAbort) break;
      const change = textDiff[i];
      if (change.removed) {
        // Text was removed - it exists in rendered (oldText) but not in newText
        const removedText = change.value;

        // Find the removed text in rendered text starting from current position
        // Use trimmed/normalized comparison for better matching
        const normalizedRemoved = removedText.trim();
        let foundIndex = -1;

        if (normalizedRemoved.length > 0) {
          // For non-empty removed text, find it in rendered text
          // Start searching from renderedPos to maintain sequential order
          const searchIn = renderedText.substring(renderedPos);
          foundIndex = searchIn.indexOf(removedText);

          if (foundIndex !== -1) {
            foundIndex += renderedPos; // Adjust to absolute position
          }
        } else {
          // Empty removed text - skip
          // eslint-disable-next-line no-continue
          continue;
        }

        if (foundIndex !== -1 && foundIndex >= renderedPos) {
          // Found the removed text - add any text before it
          if (foundIndex > renderedPos) {
            const beforeText = renderedText.substring(renderedPos, foundIndex);
            fragment.appendChild(document.createTextNode(beforeText));
          }

          // Add the removed text with strikethrough
          const span = document.createElement('span');
          span.className = 'diff-text-removed';
          span.setAttribute('data-diff', 'removed');
          span.setAttribute('data-diff-persist', 'true');
          span.textContent = removedText;
          forceSpanStyles(span, 'removed');
          fragment.appendChild(span);

          renderedPos = foundIndex + removedText.length;
        } else if (removedText.trim().length > 0) {
          // Not found but has meaningful text - might be whitespace or formatting difference
          // Add it anyway to prevent missing highlights
          const span = document.createElement('span');
          span.className = 'diff-text-removed';
          span.setAttribute('data-diff', 'removed');
          span.setAttribute('data-diff-persist', 'true');
          span.textContent = removedText;
          forceSpanStyles(span, 'removed');
          fragment.appendChild(span);
          // Don't advance renderedPos since we couldn't find it - this prevents misalignment
        }
        // If removedText is empty/whitespace only, skip it entirely
      } else if (change.added) {
        // Text was added - insert it inline right here in the diff sequence
        const addedText = change.value;

        // Skip empty added text to prevent unnecessary spans
        // This prevents highlighting issues with empty slash menu headers
        if (addedText.length === 0 || addedText.trim().length === 0) {
          // eslint-disable-next-line no-continue
          continue;
        }

        const span = document.createElement('span');
        span.className = 'diff-text-added';
        span.setAttribute('data-diff', 'added');
        span.setAttribute('data-diff-persist', 'true');
        span.textContent = addedText;
        forceSpanStyles(span, 'added');
        fragment.appendChild(span);

        // Added text doesn't exist in rendered, so we don't advance renderedPos
        // This is critical: added text is "injected" and doesn't correspond to rendered position
        // CRITICAL FIX: Don't advance renderedPos for added text to prevent misalignment
      } else {
        // Equal text - unchanged - take it from rendered text
        const equalText = change.value;

        // Skip empty equal text
        if (equalText.length === 0) {
          // eslint-disable-next-line no-continue
          continue;
        }

        // Try to find equal text in rendered text starting from current position
        // This ensures we match sequentially and don't jump ahead
        // CRITICAL: Must match sequentially to prevent highlighting everything after added text
        const searchIn = renderedText.substring(renderedPos);
        let foundIndex = searchIn.indexOf(equalText);

        if (foundIndex !== -1) {
          foundIndex += renderedPos; // Adjust to absolute position

          // Only process if found at or after current position (sequential match)
          if (foundIndex >= renderedPos) {
            // Found - add any text before it (this shouldn't happen if sequential, but handle it)
            if (foundIndex > renderedPos) {
              const beforeText = renderedText.substring(
                renderedPos,
                foundIndex,
              );
              fragment.appendChild(document.createTextNode(beforeText));
            }

            // Add the equal text
            fragment.appendChild(document.createTextNode(equalText));
            renderedPos = foundIndex + equalText.length;
          } else {
            // Found before current position - misalignment, skip to prevent cascading errors
            console.warn(
              `Sequential match failed for equal text at position ${renderedPos}. Skipping block highlight to prevent misalignment.`,
            );
            // Abort highlighting for this block entirely to prevent cascading errors
            shouldAbort = true;
            element.removeAttribute('data-diff-applied');
          }
        } else {
          // Not found - this indicates serious misalignment (e.g., after added text/newline)
          // CRITICAL: Skip highlighting entirely to prevent highlighting all text below
          console.warn(
            `Could not match equal text "${equalText.substring(0, 20)}..." at position ${renderedPos}. This may indicate text was added (newline) causing misalignment. Skipping highlight.`,
          );
          // Abort highlighting for this block entirely to prevent cascading errors
          shouldAbort = true;
          element.removeAttribute('data-diff-applied');
        }
      }
    }

    // If misalignment was detected, abort highlighting for this block
    if (shouldAbort) {
      return;
    }

    // Add any remaining rendered text that wasn't processed
    if (renderedPos < renderedText.length) {
      const afterText = renderedText.substring(renderedPos);
      if (afterText.trim().length > 0) {
        // Only add remaining text if it's meaningful (not just whitespace)
        fragment.appendChild(document.createTextNode(afterText));
      }
    }

    // Replace the first text node with our highlighted fragment
    if (fragment.hasChildNodes() && firstTextNode.node.parentNode) {
      firstTextNode.node.parentNode.replaceChild(fragment, firstTextNode.node);
      // OPTIMIZATION: Mark as applied to prevent re-applying
      element.setAttribute('data-diff-applied', 'true');
    }
  };

  // Function to apply highlighting - reusable for both timeout and MutationObserver
  const applyHighlighting = () => {
    if (!containerRef.current || isLoading) return;

    // Find all block elements and apply diff classes
    const blockElements =
      containerRef.current.querySelectorAll('[data-node-type]');

    for (let i = 0; i < blockElements.length; i += 1) {
      const element = blockElements[i];
      // Get block ID from data attribute
      const blockId = element.getAttribute('data-id');
      if (!blockId) {
        // eslint-disable-next-line no-continue
        continue;
      }

      // Get diff type from map
      const diffType = blockDiffTypes.get(blockId);
      const textDiff = textDiffs.get(blockId);

      // Remove existing diff classes
      element.classList.remove('diff-added', 'diff-removed', 'diff-changed');

      // Apply appropriate diff class
      if (diffType === 'added') {
        element.classList.add('diff-added');
      } else if (diffType === 'removed') {
        element.classList.add('diff-removed');
      } else if (diffType === 'changed') {
        element.classList.add('diff-changed');

        // Apply text-level highlighting for changed blocks
        // OPTIMIZATION: Multiple guards to prevent duplicate application
        const hasExistingDiff = element.querySelector(
          '[data-diff-persist="true"]',
        );
        const isAlreadyApplied = element.hasAttribute('data-diff-applied');

        if (
          !hasExistingDiff &&
          !isAlreadyApplied &&
          textDiff &&
          textDiff.length > 0
        ) {
          applyTextDiffHighlighting(element, textDiff);
        }
      }
    }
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
      mutationObserverRef.current = new MutationObserver((mutations) => {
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
        });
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
    }, 500); // Increased delay to 500ms to ensure BlockNote has fully rendered all text nodes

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
