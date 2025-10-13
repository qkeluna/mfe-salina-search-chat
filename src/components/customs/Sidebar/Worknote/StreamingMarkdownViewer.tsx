import { FOOTNOTES_REGEX } from '@/lib/constants';
import '@/styles/WorknoteSharedStyles.css';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface StreamingMarkdownViewerProps {
  content: string;
  onStreamingComplete?: (processedContent?: string) => void; // Add processedContent parameter
  isStreaming?: boolean;
  speed?: number; // ms delay per character
  // NEW: Props to get document blocks from BotChat flow
  botResponse?: string;
  isBotTyping?: boolean;
  chatId?: string; // Change from worknoteId to chatId
}

const StreamingMarkdownViewer: React.FC<StreamingMarkdownViewerProps> = ({
  content,
  onStreamingComplete,
  isStreaming = true,
  speed = 30,
  // NEW: Props to get document blocks from BotChat flow
  botResponse,
  isBotTyping,
  chatId, // Change from worknoteId to chatId
}) => {
  const [displayedContent, setDisplayedContent] = useState('');

  const [padding, setPadding] = useState(200); // Add responsive padding state
  const [hasUserScrolled, setHasUserScrolled] = useState(false); // Track if user has manually scrolled

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCompletedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null); // Add container ref for responsive padding
  const messagesEndRef = useRef<HTMLDivElement>(null); // Scroll anchor for auto-scroll

  // NEW: Process document blocks from botResponse with improved cleaning
  const processedDocumentContent = React.useMemo(() => {
    if (!chatId) return null; // Use chatId instead of worknoteId

    // Process the current message content (prioritize botResponse when streaming)
    const contentToProcess = isBotTyping && botResponse ? botResponse : content;
    if (!contentToProcess) return null;

    const processedMessage = contentToProcess
      .replace(FOOTNOTES_REGEX, '')
      .replace(/\s*"marker":\s*"End of Sources"*/, '');

    // Extract document blocks
    const documentBlocks = [];
    const completeRegex = /```document\s*([\s\S]*?)```/g;
    let match;

    // eslint-disable-next-line no-cond-assign
    while ((match = completeRegex.exec(processedMessage)) !== null) {
      const documentContent = match[1];
      // Enhanced cleaning: Remove document metadata and clean up formatting
      const cleanDocumentContent = documentContent
        // Remove document metadata at the beginning (comprehensive patterns)
        .replace(/^\s*\{[^}]*\}\s*/gm, '')
        .replace(/^\s*filename="[^"]*"[^}]*\}\s*/gm, '')
        // Remove any remaining document{...} patterns anywhere
        .replace(/document\s*\{[^}]*\}\s*/g, '')
        // Remove standalone metadata patterns
        .replace(/filename="[^"]*";\s*title="[^"]*";\s*type="[^"]*"\}\s*/g, '')
        .replace(/\{[^}]*filename="[^"]*"[^}]*\}\s*/g, '')
        // Clean up literal \n characters and newlines
        .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
        .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
        // Remove leading/trailing whitespace
        .trim();

      // Only add if we have actual content after cleaning
      if (cleanDocumentContent) {
        documentBlocks.push({
          content: cleanDocumentContent,
          fullBlock: match[0],
          isComplete: true,
        });
      }
    }

    // Partial blocks (for streaming)
    if (isBotTyping && documentBlocks.length === 0) {
      const partialRegex = /```document\s*([\s\S]*)$/;
      const partialMatch = processedMessage.match(partialRegex);
      if (partialMatch) {
        const documentContent = partialMatch[1] || '';
        // Enhanced cleaning for partial content
        const cleanDocumentContent = documentContent
          // Remove document metadata at the beginning (comprehensive patterns)
          .replace(/^\s*\{[^}]*\}\s*/gm, '')
          .replace(/^\s*filename="[^"]*"[^}]*\}\s*/gm, '')
          // Remove any remaining document{...} patterns anywhere
          .replace(/document\s*\{[^}]*\}\s*/g, '')
          // Remove standalone metadata patterns
          .replace(
            /filename="[^"]*";\s*title="[^"]*";\s*type="[^"]*"\}\s*/g,
            '',
          )
          .replace(/\{[^}]*filename="[^"]*"[^}]*\}\s*/g, '')

          // NEW: Handle incomplete metadata patterns during streaming
          .replace(/^\s*\{[^}]*$/gm, '') // Remove incomplete JSON objects at start of lines
          .replace(/^\s*filename="[^"]*$/gm, '') // Remove incomplete filename patterns
          .replace(/^\s*title="[^"]*$/gm, '') // Remove incomplete title patterns
          .replace(/^\s*type="[^"]*$/gm, '') // Remove incomplete type patterns
          .replace(/^\s*\{[^}]*filename="[^"]*$/gm, '') // Remove incomplete filename objects
          .replace(/^\s*\{[^}]*title="[^"]*$/gm, '') // Remove incomplete title objects
          .replace(/^\s*\{[^}]*type="[^"]*$/gm, '') // Remove incomplete type objects

          // Clean up literal \n characters and newlines
          .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
          .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
          // Remove leading/trailing whitespace
          .trim();

        // Only add if we have actual content after cleaning
        if (cleanDocumentContent) {
          documentBlocks.push({
            content: cleanDocumentContent,
            fullBlock: partialMatch[0],
            isComplete: false,
          });
        }
      }
    }

    // Return the first document block's content for streaming
    return documentBlocks.length > 0 ? documentBlocks[0].content : null;
  }, [chatId, content, botResponse, isBotTyping]); // Use chatId instead of worknoteId

  // NEW: Use processed document content when available, ensure we don't show empty content
  const effectiveContent = React.useMemo(() => {
    const processedContent =
      processedDocumentContent && processedDocumentContent.trim()
        ? processedDocumentContent
        : '';

    // Clean up \n characters and other formatting issues
    return processedContent
      .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
      .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
      .trim();
  }, [processedDocumentContent]);

  // Reset when new content comes in
  useEffect(() => {
    setDisplayedContent('');
    hasCompletedRef.current = false;
    setHasUserScrolled(false); // Reset scroll flag for new content
  }, [effectiveContent]);

  const startStreaming = useCallback(() => {
    if (!effectiveContent || hasCompletedRef.current) return;

    let currentIndex = 0;

    intervalRef.current = setInterval(() => {
      currentIndex += 1;
      const nextContent = effectiveContent.substring(0, currentIndex);
      setDisplayedContent(nextContent);

      if (currentIndex >= effectiveContent.length) {
        clearInterval(intervalRef.current!);
        intervalRef.current = null;

        hasCompletedRef.current = true;

        if (onStreamingComplete) {
          // Pass the cleaned processed document content back
          const cleanedContent = processedDocumentContent
            ? processedDocumentContent
                // Additional cleaning for final content - comprehensive metadata removal
                .replace(/document\s*\{[^}]*\}/g, '') // Remove any remaining document{...}
                .replace(
                  /filename="[^"]*";\s*title="[^"]*";\s*type="[^"]*"\}/g,
                  '',
                ) // Remove metadata patterns
                .replace(/\{[^}]*filename="[^"]*"[^}]*\}/g, '') // Remove any {...filename...} patterns
                .replace(/^\s*\{[^}]*\}\s*/gm, '') // Remove any remaining {...} at start of lines
                .replace(/\\n/g, '\n') // Convert literal \n to actual newlines
                .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
                .replace(/^\s+|\s+$/g, '') // Trim whitespace
                .replace(/\s*\n\s*/g, '\n') // Clean up spacing around newlines
            : '';

          setTimeout(() => onStreamingComplete(cleanedContent), 500);
        }
      }
    }, speed);
  }, [effectiveContent, speed, onStreamingComplete, processedDocumentContent]);

  // Trigger streaming when content or isStreaming changes
  useEffect(() => {
    if (isStreaming) {
      startStreaming();
    } else {
      // Show full content instantly if not streaming
      setDisplayedContent(effectiveContent);
      hasCompletedRef.current = true;
      if (onStreamingComplete) {
        onStreamingComplete();
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, startStreaming, effectiveContent, onStreamingComplete]);

  // Auto-scroll to bottom whenever displayed content updates (follows streaming text)
  // Only auto-scroll if user hasn't manually scrolled
  useEffect(() => {
    if (!hasUserScrolled) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [displayedContent, hasUserScrolled]);

  // Detect user manual scrolling to disable auto-scroll permanently
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = () => {
      // User is actively scrolling with wheel
      setHasUserScrolled(true);
    };

    const handleTouchStart = () => {
      // User is actively scrolling with touch
      setHasUserScrolled(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // User is scrolling with keyboard (arrow keys, page up/down, etc.)
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(
          e.key,
        )
      ) {
        setHasUserScrolled(true);
      }
    };

    container.addEventListener('wheel', handleWheel, {
      passive: true,
    });
    container.addEventListener('touchstart', handleTouchStart, {
      passive: true,
    });
    container.addEventListener('keydown', handleKeyDown);

    // eslint-disable-next-line consistent-return
    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasUserScrolled]);

  // Responsive padding with zoom detection (handles Ctrl+/Ctrl-)
  useEffect(() => {
    if (!containerRef.current) return;
    const MIN_PADDING = 16;
    const MAX_PADDING = 200;
    const MIN_WIDTH = 320;
    const MAX_WIDTH = 1600;

    const updatePadding = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      let calculatedPadding =
        ((width - MIN_WIDTH) / (MAX_WIDTH - MIN_WIDTH)) *
          (MAX_PADDING - MIN_PADDING) +
        MIN_PADDING;
      calculatedPadding = Math.max(
        MIN_PADDING,
        Math.min(MAX_PADDING, calculatedPadding),
      );
      setPadding(calculatedPadding);
    };

    // Initial update
    updatePadding();

    // ResizeObserver for container size changes
    const observer = new ResizeObserver(updatePadding);
    observer.observe(containerRef.current);

    // Listen to window resize for zoom detection (Ctrl+/Ctrl-)
    window.addEventListener('resize', updatePadding);

    // Listen to visualViewport resize for better zoom detection
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updatePadding);
    }

    // eslint-disable-next-line consistent-return
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePadding);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updatePadding);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="streaming-markdown-viewer relative flex h-full w-full justify-center overflow-auto bg-transparent py-[50px] transition-colors duration-500 ease-in-out"
    >
      <div
        className="relative w-full"
        style={{ paddingLeft: padding, paddingRight: padding }}
      >
        {/* Markdown content with cursor - matching BlockNote editor styling */}
        <div className="worknote-shared h-full w-full !bg-transparent">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {displayedContent}
          </ReactMarkdown>

          {/* Invisible scroll target - keeps latest content visible */}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
};

export default StreamingMarkdownViewer;
