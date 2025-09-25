import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { TiLightbulb } from 'react-icons/ti';

interface ExplainPopoverProps {
  selectedText: string;
  rect: DOMRect | null;
  onExplain: (text: string) => void;
  onClose: () => void;
}

const ExplainPopover = ({
  selectedText,
  rect,
  onExplain,
  onClose,
}: ExplainPopoverProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [storedText, setStoredText] = useState<string>('');

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  const handleExplain = () => {
    // Use stored text in case the original selection was cleared
    const textToExplain = storedText || selectedText;

    onExplain(textToExplain);
    handleClose();
  };

  useEffect(() => {
    if (selectedText && rect) {
      // Store the text immediately when we receive it
      setStoredText(selectedText);
      setIsVisible(true);

      // Position the popover at the bottom-left of the selection
      // Use the rect directly since it's already relative to the viewport
      const { top: rectTop, left: rectLeft, bottom } = rect;
      let top = bottom + 8; // Position below selection with some margin
      let left = rectLeft; // Align with left edge of selection

      // Boundary checking to ensure popover stays within viewport
      const popoverWidth = 100; // Approximate width of the button
      const popoverHeight = 32; // Approximate height of the button

      // Prevent going off the left edge
      if (left < 8) {
        left = 8;
      }

      // Prevent going off the right edge
      if (left + popoverWidth > window.innerWidth - 8) {
        left = window.innerWidth - popoverWidth - 8;
      }

      // If there's not enough space below, position above the selection
      if (top + popoverHeight > window.innerHeight - 8) {
        top = rectTop - 40;
      }

      const newPosition = { top, left };

      setPosition(newPosition);
    } else if (!selectedText && !rect && isVisible) {
      // Keep visible even if selection is cleared, but only if we have stored text
      if (!storedText) {
        setIsVisible(false);
      }
    }
  }, [selectedText, rect, isVisible, storedText]);

  // Allow rendering if we have stored text, even if original selection is cleared
  if ((!selectedText && !storedText) || !rect || !isVisible) {
    return null;
  }

  return (
    <div
      className="pointer-events-auto fixed z-[60]"
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      <Button
        variant="default"
        size="sm"
        className={cn(
          'h-8 px-3 text-sm font-medium',
          'duration-200 animate-in',
          'bg-background-main text-text-paragraph hover:bg-hover-main',
          'border border-stroke-card shadow-lg',
          'flex items-center justify-center gap-1 leading-4',
        )}
        onMouseDown={(e) => {
          // Prevent the mouse down from clearing the selection
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleExplain();
        }}
      >
        <TiLightbulb
          className="h-4 w-4"
          style={{ display: 'inline-block', verticalAlign: 'middle' }}
        />
        <span style={{ verticalAlign: 'middle' }} className="mx-2">
          Explain
        </span>
      </Button>
    </div>
  );
};

export default ExplainPopover;
