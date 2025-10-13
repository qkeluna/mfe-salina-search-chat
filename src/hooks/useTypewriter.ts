import { useCallback, useEffect, useState } from 'react';

interface UseTypewriterOptions {
  text: string;
  speed?: number;
  startDelay?: number;
  onComplete?: () => void;
  enabled?: boolean;
}

export const useTypewriter = ({
  text,
  speed = 30,
  startDelay = 500,
  onComplete,
  enabled = true,
}: UseTypewriterOptions) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const reset = useCallback(() => {
    setDisplayedText('');
    setCurrentIndex(0);
    setIsTyping(false);
  }, []);

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayedText(text);
      return;
    }

    // Reset when text changes
    if (text !== displayedText && currentIndex === 0) {
      reset();
    }

    let timeout: NodeJS.Timeout;

    const startTyping = () => {
      setIsTyping(true);

      const typeNextChar = () => {
        if (currentIndex < text.length) {
          setDisplayedText(text.slice(0, currentIndex + 1));
          setCurrentIndex((prev) => prev + 1);
          timeout = setTimeout(typeNextChar, speed + Math.random() * 20); // Add some variation
        } else {
          setIsTyping(false);
          if (onComplete) onComplete();
        }
      };

      timeout = setTimeout(typeNextChar, startDelay);
    };

    if (currentIndex === 0 && text.length > 0) {
      startTyping();
    }

    // eslint-disable-next-line consistent-return
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [
    text,
    speed,
    startDelay,
    onComplete,
    enabled,
    currentIndex,
    displayedText,
    reset,
  ]);

  return {
    displayedText,
    isTyping,
    reset,
  };
};
