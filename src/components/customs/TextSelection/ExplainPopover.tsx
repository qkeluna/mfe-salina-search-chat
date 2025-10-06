import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BsChatDots } from 'react-icons/bs';
import { TiLightbulb } from 'react-icons/ti';

interface ExplainPopoverProps {
  selectedText: string;
  rect: DOMRect | null;
  onExplain: (text: string) => void;
  onAskSalina: (text: string) => void;
  isVisible?: boolean;
  isDisabled?: boolean;
}

const ExplainPopover = ({
  selectedText,
  rect,
  onExplain,
  onAskSalina,
  isVisible = true,
  isDisabled = false,
}: ExplainPopoverProps) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [storedText, setStoredText] = useState<string>('');

  const handleExplain = () => {
    if (isDisabled) return;
    // Use stored text in case the original selection was cleared
    const textToExplain = storedText || selectedText;
    onExplain(textToExplain);
  };

  const handleAskSalina = () => {
    if (isDisabled) return;
    // Use stored text in case the original selection was cleared
    const textToAskSalina = storedText || selectedText;
    onAskSalina(textToAskSalina);
  };

  useEffect(() => {
    if (selectedText && rect) {
      // Store the text immediately when we receive it
      setStoredText(selectedText);

      // Position the popover at the bottom-left of the selection
      // Use the rect directly since it's already relative to the viewport
      const { top: rectTop, left: rectLeft, bottom } = rect;
      let top = bottom + 8; // Position below selection with some margin
      let left = rectLeft; // Align with left edge of selection

      // Boundary checking to ensure popover stays within viewport
      const popoverWidth = 220; // Approximate width for two buttons
      const popoverHeight = 32; // Approximate height of the buttons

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
    }
  }, [selectedText, rect]);

  // Allow rendering if we have stored text, even if original selection is cleared
  if ((!selectedText && !storedText) || !rect || !isVisible) {
    return null;
  }

  const popoverContent = (
    <div
      className="pointer-events-auto fixed z-[60]"
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      <div className="inline-flex overflow-hidden rounded-lg border border-stroke-card bg-background-main shadow-lg">
        {/* Ask Salina Button - positioned on the left */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleAskSalina();
          }}
          onMouseDown={(e) => {
            // Prevent the mouse down from clearing the selection
            e.preventDefault();
            e.stopPropagation();
          }}
          disabled={isDisabled}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-text-paragraph transition-colors duration-200',
            'whitespace-nowrap border-stroke-card text-sm font-medium',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#71717A]',
            isDisabled
              ? 'cursor-not-allowed opacity-50'
              : 'cursor-pointer hover:bg-hover-main',
          )}
        >
          <TiLightbulb className="h-4 w-4" />
          <span className="text-sm font-medium">Ask Salina</span>
        </button>

        {/* Explain Button - positioned on the right */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleExplain();
          }}
          onMouseDown={(e) => {
            // Prevent the mouse down from clearing the selection
            e.preventDefault();
            e.stopPropagation();
          }}
          disabled={isDisabled}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-text-paragraph transition-colors duration-200',
            'whitespace-nowrap text-sm font-medium',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#71717A]',
            isDisabled
              ? 'cursor-not-allowed opacity-50'
              : 'cursor-pointer hover:bg-hover-main',
          )}
        >
          <BsChatDots className="h-4 w-4" />
          <span className="text-sm font-medium">Explain</span>
        </button>
      </div>
    </div>
  );

  // Use portal to render directly to document body to bypass any container restrictions
  return createPortal(popoverContent, document.body);
};

export default ExplainPopover;
