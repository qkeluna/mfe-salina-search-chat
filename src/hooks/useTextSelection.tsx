import { useCallback, useEffect, useRef, useState } from 'react';

interface TextSelectionData {
  selectedText: string;
  range: Range | null;
  rect: DOMRect | null;
  containerElement: Element | null;
}

interface UseTextSelectionReturn {
  selection: TextSelectionData | null;
  clearSelection: () => void;
  isSelecting: boolean;
}

export const useTextSelection = (
  containerRef?: React.RefObject<HTMLElement>,
): UseTextSelectionReturn => {
  const [selection, setSelection] = useState<TextSelectionData | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearSelection = useCallback(() => {
    setSelection(null);
    setIsSelecting(false);
    window.getSelection()?.removeAllRanges();
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }
  }, []);

  const handleSelectionChange = useCallback(() => {
    const windowSelection = window.getSelection();
    if (!windowSelection || windowSelection.rangeCount === 0) {
      // Clear selection after a longer delay to allow click handlers to execute
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
      selectionTimeoutRef.current = setTimeout(() => {
        setSelection(null);
        setIsSelecting(false);
      }, 500); // Increased delay to 500ms to allow button clicks
      return;
    }

    const selectedText = windowSelection.toString().trim();

    if (!selectedText) {
      setSelection(null);
      setIsSelecting(false);
      return;
    }

    const range = windowSelection.getRangeAt(0);
    // Check if selection is within the container (if provided)
    if (containerRef?.current) {
      const container = containerRef.current;

      if (!container.contains(range.commonAncestorContainer)) {
        setSelection(null);
        setIsSelecting(false);
        return;
      }
    }

    // Set selecting state immediately
    setIsSelecting(true);

    // Clear any existing timeout
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
    }

    // Delay showing the popover to ensure selection is complete
    selectionTimeoutRef.current = setTimeout(() => {
      const rect = range.getBoundingClientRect();

      // Find the container element that supports text selection
      const container = range.commonAncestorContainer;
      const targetContainer =
        (container.nodeType === Node.TEXT_NODE
          ? container.parentElement
          : (container as Element)
        )?.closest('[data-selection-container]') ||
        containerRef?.current ||
        null;

      setSelection({
        selectedText,
        range,
        rect,
        containerElement: targetContainer,
      });
      setIsSelecting(false);
    }, 300); // Wait 300ms after selection change to show popover
  }, [containerRef]);

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [handleSelectionChange]);

  // Clear selection when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (selection && containerRef?.current) {
        if (!containerRef.current.contains(target)) {
          clearSelection();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [selection, containerRef, clearSelection]);

  return {
    selection,
    clearSelection,
    isSelecting,
  };
};
