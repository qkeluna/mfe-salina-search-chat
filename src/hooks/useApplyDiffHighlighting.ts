import { diffWords } from 'diff';
import { useEffect } from 'react';

interface UseApplyDiffHighlightingProps {
  containerRef: React.RefObject<HTMLElement>;
  isShowingDiff: boolean;
  oldContent: string;
  newContent: string;
  worknoteId: string;
  onClearDiff?: () => void;
}

/**
 * Custom hook to apply diff highlighting directly to the BlockNote editor DOM
 * Uses MutationObserver to continuously re-apply highlights when BlockNote re-renders
 */
export const useApplyDiffHighlighting = ({
  containerRef,
  isShowingDiff,
  oldContent,
  newContent,
  worknoteId,
  onClearDiff,
}: UseApplyDiffHighlightingProps) => {
  useEffect(() => {
    if (!isShowingDiff || !containerRef.current || !oldContent || !newContent) {
      return undefined;
    }

    const container = containerRef.current;
    let observer: MutationObserver | null = null;
    const processedBlocks = new WeakSet<Element>();

    // Compute diff between old and new content
    const diff = diffWords(oldContent, newContent);

    /* eslint-disable no-console */
    console.log('🎨 Diff Hook: Starting diff highlighting');
    console.log('📝 Old Content (Latest):', oldContent.substring(0, 200));
    console.log('📝 New Content (Selected):', newContent.substring(0, 200));
    console.log('📊 Diff Parts:', diff.length);
    console.log('🔍 Diff Details:', diff);

    // Create a map of text content to highlight info
    const highlightMap = new Map<string, 'added' | 'removed'>();
    diff.forEach((part) => {
      // Only highlight if the part has meaningful content (not just whitespace)
      const trimmedValue = part.value.trim();
      if (trimmedValue && trimmedValue.length > 0) {
        if (part.added) {
          highlightMap.set(part.value, 'added');
          console.log('➕ Added:', part.value.substring(0, 50));
        } else if (part.removed) {
          highlightMap.set(part.value, 'removed');
          console.log('➖ Removed:', part.value.substring(0, 50));
        }
      }
    });

    console.log('🗺️ Highlight Map Size:', highlightMap.size);

    // Function to apply block-level highlighting
    const applyBlockHighlights = () => {
      // Find BlockNote block containers
      const blocks = container.querySelectorAll('.bn-block');

      console.log('🔎 Found', blocks.length, 'BlockNote blocks');

      blocks.forEach((block, index) => {
        // ✅ Removed WeakSet check to allow re-processing on content changes
        if (!(block instanceof HTMLElement)) return;

        const textContent = block.textContent || '';
        if (!textContent.trim()) return;

        console.log(`📦 Block ${index}:`, textContent.substring(0, 60));

        // Check if this block contains added or removed text
        let hasAdded = false;
        let hasRemoved = false;

        highlightMap.forEach((type, text) => {
          if (textContent.includes(text)) {
            console.log(
              `✅ Match! Block contains ${type} text:`,
              text.substring(0, 30),
            );
            if (type === 'added') hasAdded = true;
            if (type === 'removed') hasRemoved = true;
          }
        });

        // Apply styling to the block container with !important to override BlockNote styles
        const htmlBlock = block;
        if (hasAdded) {
          console.log(`🟢 Applying GREEN highlight to block ${index}`);
          htmlBlock.style.setProperty(
            'border-left',
            '4px solid #22c55e',
            'important',
          );
          htmlBlock.style.setProperty(
            'background-color',
            'rgba(212, 255, 212, 0.15)',
            'important',
          );
          htmlBlock.style.setProperty('padding-left', '12px', 'important');
          htmlBlock.style.setProperty('margin-left', '4px', 'important');
          htmlBlock.setAttribute('data-diff-type', 'added');
          processedBlocks.add(block);
        } else if (hasRemoved) {
          console.log(`🟡 Applying YELLOW highlight to block ${index}`);
          htmlBlock.style.setProperty(
            'border-left',
            '4px solid rgba(255, 204, 0, 1)',
            'important',
          );
          htmlBlock.style.setProperty(
            'background-color',
            'rgba(255, 204, 0, 0.6)',
            'important',
          );
          htmlBlock.style.setProperty('padding-left', '12px', 'important');
          htmlBlock.style.setProperty('margin-left', '4px', 'important');
          htmlBlock.style.setProperty('opacity', '0.85', 'important');
          htmlBlock.setAttribute('data-diff-type', 'removed');
          processedBlocks.add(block);
        } else {
          console.log(`⚪ No changes in block ${index}`);
        }
      });

      console.log('✅ Finished processing all blocks');
      /* eslint-enable no-console */
    };

    // ✅ Execute immediately to ensure highlighting appears
    applyBlockHighlights();

    // Initial application with delay
    const timeoutId = setTimeout(() => {
      // eslint-disable-next-line no-console
      console.log('⏰ Timeout triggered, applying highlights...');
      applyBlockHighlights();

      // Set up MutationObserver to re-apply when BlockNote re-renders
      observer = new MutationObserver((mutations) => {
        // Check if BlockNote made changes
        let shouldReapply = false;

        mutations.forEach((mutation) => {
          // If content was modified, re-apply highlights
          if (
            mutation.type === 'childList' ||
            mutation.type === 'characterData'
          ) {
            shouldReapply = true;
          }

          // If attributes changed and it's not our own diff attribute, re-apply
          if (
            mutation.type === 'attributes' &&
            mutation.attributeName !== 'data-diff-type' &&
            mutation.attributeName !== 'style'
          ) {
            shouldReapply = true;
          }
        });

        if (shouldReapply) {
          // Small delay to let BlockNote finish its updates
          setTimeout(() => {
            applyBlockHighlights();
          }, 10);
        }
      });

      // Observe the container for changes
      observer.observe(container, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['class', 'contenteditable'],
      });
    }, 50); // ✅ Reduced from 200ms to 50ms for faster response

    // Cleanup function
    return () => {
      clearTimeout(timeoutId);

      if (observer) {
        observer.disconnect();
      }

      // Remove all diff styling
      const styledBlocks = container.querySelectorAll('[data-diff-type]');
      styledBlocks.forEach((block) => {
        if (block instanceof HTMLElement) {
          const htmlBlock = block;
          htmlBlock.style.borderLeft = '';
          htmlBlock.style.backgroundColor = '';
          htmlBlock.style.paddingLeft = '';
          htmlBlock.style.marginLeft = '';
          htmlBlock.style.opacity = '';
          htmlBlock.removeAttribute('data-diff-type');
        }
      });

      if (onClearDiff) {
        onClearDiff();
      }
    };
  }, [
    isShowingDiff,
    oldContent,
    newContent,
    worknoteId,
    containerRef,
    onClearDiff,
  ]);
};
