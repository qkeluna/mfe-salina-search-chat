import '@/styles/WorknoteSharedStyles.css';
import type { Block } from '@blocknote/core';
import '@blocknote/core/style.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import { Change, diffLines, diffWords } from 'diff';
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

    // Use diff library to compare blocks instead of index-based matching
    // Each block becomes one line in the text comparison for proper mapping
    const oldTextLines: string[] = [];

    oldBlocks.forEach((block) => {
      const plainText = extractPlainTextFromBlock(block);
      // Use a unique separator per block - one block per line
      // Replace newlines in block text with a special marker to preserve structure
      const textLine = plainText.replace(/\n/g, '⏎');
      oldTextLines.push(textLine);
    });

    const newTextLines: string[] = [];

    newBlocks.forEach((block) => {
      const plainText = extractPlainTextFromBlock(block);
      const textLine = plainText.replace(/\n/g, '⏎');
      newTextLines.push(textLine);
    });

    // Use diffLines to compare - each line corresponds to one block
    const oldFullText = oldTextLines.join('\n');
    const newFullText = newTextLines.join('\n');
    const diffs = diffLines(oldFullText, newFullText);

    // Process diff results - each line in the diff corresponds to one block
    let oldBlockIndex = 0;
    let newBlockIndex = 0;
    const processedOldBlocks = new Set<string>();
    const processedNewBlocks = new Set<string>();

    diffs.forEach((change) => {
      // Count actual lines (each line = one block)
      const lines = change.value.split('\n');
      // Filter out empty trailing line from split
      const actualLines = lines.filter(
        (line, idx) => idx < lines.length - 1 || line !== '',
      );

      if (change.removed) {
        // Blocks removed from old (not in new)
        actualLines.forEach(() => {
          if (oldBlockIndex < oldBlocks.length) {
            const block = oldBlocks[oldBlockIndex];
            if (block && block.id && !processedOldBlocks.has(block.id)) {
              result.push(block);
              diffMap.set(block.id, 'removed');
              processedOldBlocks.add(block.id);
            }
            oldBlockIndex += 1;
          }
        });
      } else if (change.added) {
        // Blocks added in new (not in old)
        actualLines.forEach(() => {
          if (newBlockIndex < newBlocks.length) {
            const block = newBlocks[newBlockIndex];
            if (block && block.id && !processedNewBlocks.has(block.id)) {
              result.push(block);
              diffMap.set(block.id, 'added');
              processedNewBlocks.add(block.id);
            }
            newBlockIndex += 1;
          }
        });
      } else {
        // Lines unchanged - blocks should match
        actualLines.forEach(() => {
          if (
            oldBlockIndex < oldBlocks.length &&
            newBlockIndex < newBlocks.length
          ) {
            const oldBlock = oldBlocks[oldBlockIndex];
            const newBlock = newBlocks[newBlockIndex];

            // Compare block content to verify they're actually the same
            const oldText = extractPlainTextFromBlock(oldBlock);
            const newText = extractPlainTextFromBlock(newBlock);

            if (
              oldText === newText &&
              oldBlock &&
              oldBlock.id &&
              !processedOldBlocks.has(oldBlock.id)
            ) {
              // Blocks are unchanged
              result.push(oldBlock);
              diffMap.set(oldBlock.id, 'unchanged');
              processedOldBlocks.add(oldBlock.id);
              if (newBlock && newBlock.id) {
                processedNewBlocks.add(newBlock.id);
              }
            } else if (
              oldBlock &&
              oldBlock.id &&
              !processedOldBlocks.has(oldBlock.id)
            ) {
              // Blocks have different content - mark as changed
              result.push(oldBlock);
              diffMap.set(oldBlock.id, 'changed');
              processedOldBlocks.add(oldBlock.id);
              if (newBlock && newBlock.id) {
                processedNewBlocks.add(newBlock.id);
              }
            }
            oldBlockIndex += 1;
            newBlockIndex += 1;
          }
        });
      }
    });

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

  // Calculate text-level diffs for changed blocks (async)
  // Compare selected version (oldBlocks) vs latest version (newBlocks)
  // diffLines returns Change[] where:
  //   - removed: true → text in selected (oldText) that's NOT in latest (newText) → RED strikethrough (exists in rendered)
  //   - added: true → text in latest (newText) that's NOT in selected (oldText) → GREEN highlight (doesn't exist, will inject)
  //   - neither → text in both → unchanged
  useEffect(() => {
    const calculateTextDiffs = async () => {
      const textDiffMap = new Map<string, Change[]>();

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
            // Changed block - calculate text diff
            const promise = (async () => {
              try {
                // Extract plain text from blocks (ignoring markdown syntax)
                const oldPlainText = extractPlainTextFromBlock(oldBlock);
                const newPlainText = extractPlainTextFromBlock(newBlock);

                // Use diffLines to compare plain text (without markdown syntax)
                const diffs = diffLines(oldPlainText, newPlainText);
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
          // Block exists only in latest (not in selected) → all text is "added" (GREEN highlight)
          const promise = (async () => {
            try {
              // Extract plain text from block (ignoring markdown syntax)
              const newPlainText = extractPlainTextFromBlock(newBlock);

              if (newBlock.id && newPlainText.trim().length > 0) {
                // All text is "added" (in latest, not in selected) → GREEN highlight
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
          // Block exists only in selected (not in latest) → all text is "removed" (RED strikethrough)
          const promise = (async () => {
            try {
              // Extract plain text from block (ignoring markdown syntax)
              const oldPlainText = extractPlainTextFromBlock(oldBlock);

              if (oldBlock.id && oldPlainText.trim().length > 0) {
                // All text is "removed" (in selected, not in latest) → RED strikethrough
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
    };

    if (oldBlocks.length > 0 || newBlocks.length > 0) {
      calculateTextDiffs();
    }
  }, [oldBlocks, newBlocks]);

  // Update diff blocks when comparison changes
  useEffect(() => {
    setBlockDiffTypes(compareDiffMap);
    if (compareBlocks.length > 0) {
      diffEditor.replaceBlocks(diffEditor.document, compareBlocks);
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
      span.style.setProperty(
        'background-color',
        'rgba(255, 212, 212, 0.6)',
        'important',
      );
      span.style.setProperty('text-decoration', 'line-through', 'important');
      span.style.setProperty('padding', '2px 0', 'important');
      span.style.setProperty('opacity', '0.8', 'important');
      span.style.setProperty('display', 'inline', 'important');
      span.style.setProperty('border-radius', '2px', 'important');
    } else {
      span.style.setProperty(
        'background-color',
        'rgba(212, 255, 212, 0.6)',
        'important',
      );
      span.style.setProperty('padding', '2px 0', 'important');
      span.style.setProperty('display', 'inline', 'important');
      span.style.setProperty('border-radius', '2px', 'important');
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
  // Uses diffLines results (Change[]) where:
  //   - removed: true → text in selected not in latest → RED strikethrough (exists in rendered)
  //   - added: true → text in latest not in selected → GREEN highlight (doesn't exist, will inject)
  //   - neither → text in both → unchanged
  const applyTextDiffHighlighting = (element: Element, textDiff: Change[]) => {
    // Get all text nodes within this element (excluding already highlighted nodes)
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (
          parent?.tagName === 'SCRIPT' ||
          parent?.tagName === 'STYLE' ||
          parent?.classList.contains('diff-text-added') ||
          parent?.classList.contains('diff-text-removed')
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

    // Process diff parts to find what to highlight
    // diffLines returns Change[] where:
    // - removed: true → text in selected (oldText) that's NOT in latest (newText) → RED strikethrough (exists in rendered)
    // - added: true → text in latest (newText) that's NOT in selected (oldText) → GREEN highlight (doesn't exist, will inject)
    // - neither → text in both → unchanged

    // Separate added and removed parts
    const removedParts: Change[] = []; // Text in selected not in latest → RED strikethrough (exists in rendered)
    const addedParts: Change[] = []; // Text in latest not in selected → GREEN highlight (will inject)

    textDiff.forEach((change) => {
      if (change.removed) {
        // Text in selected not in latest → RED strikethrough (exists in rendered)
        removedParts.push(change);
      } else if (change.added) {
        // Text in latest not in selected → GREEN highlight (doesn't exist, will inject)
        addedParts.push(change);
      }
      // Parts with neither removed nor added are ignored - they don't need highlighting
    });

    // Apply highlighting using both diffLines (line-level) and diffWords (word-level)
    // Process removed parts first (they exist in rendered content) → RED strikethrough
    // Use replaceChild() to modify existing BlockNote text nodes
    const processedTextNodes = new Set<Text>();

    removedParts.forEach((change) => {
      const diffText = change.value;
      if (!diffText || diffText.trim().length === 0) {
        return;
      }

      const removedText = diffText.trim();

      // Find text nodes that contain this removed text
      textNodes.forEach(({ node: textNode, text }) => {
        // Skip if already processed
        if (
          processedTextNodes.has(textNode) ||
          textNode.parentElement?.classList.contains('diff-text-removed') ||
          textNode.parentElement?.classList.contains('diff-text-added')
        ) {
          return;
        }

        // Use diffWords to compare removed text with rendered text
        // This gives us precise word-level differences
        const wordDiffs = diffWords(removedText, text);

        // Check if we have matching removed words
        const hasRemovedWords = wordDiffs.some(
          (wordChange) =>
            wordChange.removed && wordChange.value.trim().length > 0,
        );

        if (!hasRemovedWords) {
          return;
        }

        // Build highlighted fragment using word-level diffs
        const fragment = document.createDocumentFragment();
        let textIndex = 0;

        wordDiffs.forEach((wordChange) => {
          if (wordChange.removed) {
            // This word was removed - find it in the rendered text and highlight it
            const removedWord = wordChange.value.trim();
            if (removedWord.length === 0) return;

            // Find the word in the rendered text starting from current index
            const searchStart = Math.max(0, textIndex);
            const wordIndex = text.indexOf(removedWord, searchStart);

            if (wordIndex !== -1 && wordIndex >= textIndex) {
              // Add text before the removed word
              if (wordIndex > textIndex) {
                const beforeText = text.substring(textIndex, wordIndex);
                if (beforeText) {
                  fragment.appendChild(document.createTextNode(beforeText));
                }
              }

              // Find exact word boundaries in rendered text
              const wordEnd = wordIndex + removedWord.length;
              const matchText = text.substring(wordIndex, wordEnd);

              // RED strikethrough for removed word (in selected but not in latest)
              const span = document.createElement('span');
              span.className = 'diff-text-removed';
              span.setAttribute('data-diff', 'removed');
              span.setAttribute('data-diff-persist', 'true');
              span.textContent = matchText;
              forceSpanStyles(span, 'removed');
              fragment.appendChild(span);

              textIndex = wordEnd;
            }
          } else if (!wordChange.added) {
            // Equal text - advance our position in the rendered text
            const equalText = wordChange.value;
            if (equalText) {
              const nextIndex = text.indexOf(equalText, textIndex);
              if (nextIndex !== -1) {
                textIndex = nextIndex + equalText.length;
              }
            }
          }
        });

        // Add remaining text after last match
        if (textIndex < text.length) {
          const afterText = text.substring(textIndex);
          if (afterText) {
            fragment.appendChild(document.createTextNode(afterText));
          }
        }

        // Only replace if we found matches to highlight
        if (fragment.hasChildNodes() && textNode.parentNode) {
          // Replace the original text node with highlighted fragment using replaceChild()
          textNode.parentNode.replaceChild(fragment, textNode);
          processedTextNodes.add(textNode);
        }
      });
    });

    // Process added parts (text in latest but not in selected) → GREEN highlight
    // Use Range.insertNode() or replaceChild() to work within BlockNote's DOM structure
    addedParts.forEach((change) => {
      const diffText = change.value;
      if (!diffText || diffText.trim().length === 0) {
        return;
      }

      const partText = diffText.trim();

      // Create span with GREEN highlight for added text (in latest, not in selected)
      const span = document.createElement('span');
      span.className = 'diff-text-added';
      span.setAttribute('data-diff', 'added');
      span.setAttribute('data-diff-persist', 'true');
      span.textContent = partText;
      forceSpanStyles(span, 'added');

      // Use Range.insertNode() to insert within BlockNote's existing DOM structure
      if (textNodes.length > 0) {
        const firstTextNode = textNodes[0].node;

        if (firstTextNode && firstTextNode.parentNode) {
          // Create a Range starting at the beginning of the first text node
          const range = document.createRange();
          range.setStartBefore(firstTextNode);
          range.setEndBefore(firstTextNode);

          // Insert the span using Range.insertNode() within BlockNote's structure
          range.insertNode(span);
        }
      } else if (element.firstChild) {
        // If no text nodes, create a Range at the beginning of the element
        const range = document.createRange();
        range.setStartBefore(element.firstChild);
        range.setEndBefore(element.firstChild);

        // Insert the span using Range.insertNode() within BlockNote's structure
        range.insertNode(span);
      } else {
        // Fallback: if element is empty, directly append the span
        // This handles the case where BlockNote hasn't populated text nodes yet
        element.appendChild(span);
      }
    });

    // Additional fallback: if no text nodes existed and no firstChild, check again
    // This handles edge cases where the element was completely empty
    if (textNodes.length === 0 && !element.firstChild) {
      addedParts.forEach((change) => {
        const diffText = change.value;
        if (!diffText || diffText.trim().length === 0) {
          return;
        }

        const partText = diffText.trim();
        const span = document.createElement('span');
        span.className = 'diff-text-added';
        span.setAttribute('data-diff', 'added');
        span.setAttribute('data-diff-persist', 'true');
        span.textContent = partText;
        forceSpanStyles(span, 'added');
        element.appendChild(span);
      });
    }
  };

  // Function to re-apply forced styles to all existing diff spans
  const reapplyAllSpanStyles = () => {
    if (!containerRef.current) return;

    // Find all diff spans and re-apply their styles
    const removedSpans = containerRef.current.querySelectorAll(
      '[data-diff-persist="true"][data-diff="removed"]',
    );
    const addedSpans = containerRef.current.querySelectorAll(
      '[data-diff-persist="true"][data-diff="added"]',
    );

    removedSpans.forEach((span) => {
      if (span instanceof HTMLSpanElement) {
        forceSpanStyles(span, 'removed');
      }
    });

    addedSpans.forEach((span) => {
      if (span instanceof HTMLSpanElement) {
        forceSpanStyles(span, 'added');
      }
    });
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
        // Only apply if no diff spans already exist (to avoid duplicates)
        const hasExistingDiff = element.querySelector(
          '[data-diff-persist="true"]',
        );
        if (!hasExistingDiff && textDiff && textDiff.length > 0) {
          applyTextDiffHighlighting(element, textDiff);
        }
      }
    }

    // Re-apply styles to all existing spans after a short delay
    setTimeout(() => {
      reapplyAllSpanStyles();
    }, 10);
  };

  // Apply diff highlighting via CSS after render with MutationObserver to preserve spans
  useEffect(() => {
    if (!containerRef.current || isLoading) return;

    // Clear previous timeout
    if (highlightingTimeoutRef.current) {
      clearTimeout(highlightingTimeoutRef.current);
    }

    // Initial delay to ensure BlockNote has finished rendering
    // Increased to 500ms to give BlockNote more time to populate DOM elements and text nodes
    highlightingTimeoutRef.current = setTimeout(() => {
      if (!containerRef.current) return;
      applyHighlighting();

      // Set up MutationObserver to watch for removed diff spans and style changes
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

          // Check if any removed nodes are our diff spans
          mutation.removedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (
                element.hasAttribute('data-diff-persist') ||
                element.querySelector('[data-diff-persist="true"]')
              ) {
                shouldReapply = true;
              }
            }
          });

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
              } else {
                shouldReapply = true;
              }
            }
          }
        });

        // Re-apply highlighting if our spans were removed
        if (shouldReapply) {
          // Use a small delay to let BlockNote finish its cleanup
          setTimeout(() => {
            applyHighlighting();
            // Also re-apply all span styles
            reapplyAllSpanStyles();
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
      if (styleIntervalRef.current) {
        clearInterval(styleIntervalRef.current);
      }
      styleIntervalRef.current = setInterval(() => {
        if (!containerRef.current || isLoading) {
          return;
        }
        reapplyAllSpanStyles();
      }, 500);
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
