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
    const result: Block[] = [...oldBlocks]; // Start with selected version
    const diffMap = new Map<string, DiffType>();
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
      return { blocks: result, diffMap };
    }

    // Match old blocks to new blocks and mark diff types
    oldBlocks.forEach((oldBlock) => {
      if (!oldBlock.id) return;

      const oldText = extractPlainTextFromBlock(oldBlock);

      // Find matching new block by text content
      const matchingNewBlock = newBlocks.find((newBlock) => {
        if (!newBlock.id || matchedNewBlocks.has(newBlock.id)) return false;

        const newText = extractPlainTextFromBlock(newBlock);

        // Exact match
        if (oldText === newText) {
          return true;
        }

        // Similarity match (at least 30% similar)
        const oldWords = oldText.split(/\s+/).filter((w) => w.length > 0);
        const newWords = newText.split(/\s+/).filter((w) => w.length > 0);

        if (oldWords.length > 0 && newWords.length > 0) {
          const matchingWords = oldWords.filter((w) => newWords.includes(w));
          const similarity =
            (matchingWords.length * 2) / (oldWords.length + newWords.length);
          return similarity > 0.3;
        }

        return false;
      });

      if (!matchingNewBlock || !matchingNewBlock.id) {
        // No match found - exists in selected, removed in latest
        diffMap.set(oldBlock.id, 'removed');
      } else {
        // Found match - check if text differs
        const newText = extractPlainTextFromBlock(matchingNewBlock);
        if (oldText === newText) {
          // No changes
          diffMap.set(oldBlock.id, 'unchanged');
        } else {
          // Modified between versions
          diffMap.set(oldBlock.id, 'changed');
        }
        matchedNewBlocks.add(matchingNewBlock.id);
      }
    });

    // Add blocks that only exist in NEW version as "added"
    newBlocks.forEach((newBlock) => {
      if (newBlock.id && !matchedNewBlocks.has(newBlock.id)) {
        result.push(newBlock); // Add to display
        diffMap.set(newBlock.id, 'added'); // Added in latest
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
        oldBlocks.forEach((oldBlock) => {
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

          newBlocks.forEach((newBlock) => {
            if (!newBlock.id || matchedNewBlocks.has(newBlock.id)) return;

            const newText = extractPlainTextFromBlock(newBlock);

            if (oldText === newText) {
              bestMatch = newBlock;
              bestSimilarity = 1;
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

              if (similarity > bestSimilarity && similarity > 0.3) {
                bestSimilarity = similarity;
                bestMatch = newBlock;
              }
            }
          });

          if (bestMatch !== null) {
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

  // Helper function to apply text-level highlighting to a DOM element
  // BASE: oldContent (oldBlocks) - this is what's rendered and displayed
  // COMPARISON: newContent (newBlocks) - this is what we compare against
  // CLEAR and REBUILD the entire content from the diff array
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

    // CLEAR and REBUILD the entire content from the diff
    const fragment = document.createDocumentFragment();

    textDiff.forEach((change) => {
      if (change.removed) {
        // Text that exists in selected (oldText) but was removed in latest - RED strikethrough
        const span = document.createElement('span');
        span.className = 'diff-text-removed';
        span.setAttribute('data-diff', 'removed');
        span.setAttribute('data-diff-persist', 'true');
        span.textContent = change.value;
        forceSpanStyles(span, 'removed');
        fragment.appendChild(span);
      } else if (change.added) {
        // Text that was ADDED in latest (doesn't exist in selected) - GREEN highlight
        const span = document.createElement('span');
        span.className = 'diff-text-added';
        span.setAttribute('data-diff', 'added');
        span.setAttribute('data-diff-persist', 'true');
        span.textContent = change.value;
        forceSpanStyles(span, 'added');
        fragment.appendChild(span);
      } else {
        // Unchanged text - plain text node
        fragment.appendChild(document.createTextNode(change.value));
      }
    });

    // Replace the element's content
    // Clear existing content first
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
    element.appendChild(fragment);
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
