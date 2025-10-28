import { Button } from '@/components/ui';
import { FOOTNOTES_REGEX } from '@/lib/constants';
import '@/styles/WorknoteSharedStyles.css';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FiFileText, FiX } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Helper function to extract document blocks
const extractDocumentBlocks = (
  content: string,
  messageId: string,
): DocumentBlock[] => {
  const blocks: DocumentBlock[] = [];

  const processedMessage = content
    .replace(FOOTNOTES_REGEX, '')
    .replace(/\s*"marker":\s*"End of Sources"*/, '');

  // Updated regex to match the exact format from API response
  // Looking for: ~~~document{filename="..."; title="..."; type="..."}
  const completeRegex = /~~~document\{([^}]+)\}\s*([\s\S]*?)~~~/g;
  let match;
  let blockIndex = 0;

  // eslint-disable-next-line no-cond-assign
  while ((match = completeRegex.exec(processedMessage)) !== null) {
    const metadataString = match[1];
    const documentContent = match[2];

    // Extract metadata from the metadata string
    const filenameMatch = metadataString.match(/filename="([^"]+)"/);
    const titleMatch = metadataString.match(/title="([^"]+)"/);

    const title =
      titleMatch?.[1] ||
      filenameMatch?.[1]?.replace(/\.[^.]+$/, '') ||
      `Document ${blockIndex + 1}`;
    const filename = filenameMatch?.[1];

    // Clean the document content - remove escaped newlines and excessive whitespace
    const cleanContent = documentContent
      .replace(/\\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (cleanContent) {
      // Generate a unique ID that matches BotChat format
      const contentHash = cleanContent
        ? cleanContent.substring(0, 50).replace(/\s+/g, '').toLowerCase()
        : 'empty';
      const uniqueId = `doc-${contentHash}-${blockIndex}-${messageId || 'unknown'}`;

      blocks.push({
        id: uniqueId,
        title,
        content: cleanContent,
        filename,
        messageId,
      });
      blockIndex += 1;
    }
  }

  return blocks;
};

interface DocumentBlock {
  id: string;
  title: string;
  content: string;
  filename?: string;
  messageId: string;
}

interface ShareChatWorknoteSidebarProps {
  chatHistory: any[];
  isOpen: boolean;
  onClose: () => void;
  selectedDocumentId?: string | null;
  onDocumentSelect?: (documentId: string) => void;
}

const ShareChatWorknoteSidebar: React.FC<ShareChatWorknoteSidebarProps> = ({
  chatHistory,
  isOpen,
  onClose,
  selectedDocumentId: propSelectedDocumentId,
  onDocumentSelect,
}) => {
  const [internalSelectedDocumentId, setInternalSelectedDocumentId] = useState<
    string | null
  >(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [padding, setPadding] = useState(200);

  // Use prop value if provided, otherwise use internal state
  const selectedDocumentId =
    propSelectedDocumentId ?? internalSelectedDocumentId;
  const setSelectedDocumentId =
    onDocumentSelect ?? setInternalSelectedDocumentId;

  // Extract all document blocks from chat history
  const documentBlocks = useMemo(() => {
    const blocks: DocumentBlock[] = [];

    chatHistory.forEach((message) => {
      if (message.role === 'assistant' && message.content) {
        const extractedBlocks = extractDocumentBlocks(
          message.content,
          message._id, // eslint-disable-line no-underscore-dangle
        );
        blocks.push(...extractedBlocks);
      }
    });

    return blocks;
  }, [chatHistory]);

  // Set first document as selected by default (only if no prop is provided)
  useEffect(() => {
    if (
      documentBlocks.length > 0 &&
      !selectedDocumentId &&
      !propSelectedDocumentId
    ) {
      setSelectedDocumentId(documentBlocks[0].id);
    }
  }, [
    documentBlocks,
    selectedDocumentId,
    propSelectedDocumentId,
    setSelectedDocumentId,
  ]);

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

  const selectedDocument = documentBlocks.find(
    (doc) => doc.id === selectedDocumentId,
  );

  if (!isOpen || documentBlocks.length === 0) {
    return null;
  }

  return (
    <AnimatePresence mode="popLayout">
      {isOpen && (
        <motion.aside
          className="bg-background relative h-full w-full rounded-lg shadow-sm dark:border-gray-800"
          initial={{ x: '100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.5, type: 'spring', ease: 'easeOut' }}
        >
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="flex items-center justify-between rounded-t-lg border-none bg-background-main p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <h3 className="text-foreground text-xl font-semibold">
                  <h2 className="worknote-shared text-xl font-semibold">
                    {selectedDocument?.title || 'Document'}
                  </h2>
                </h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-muted-foreground hover:text-gray-600 dark:text-neutral-600 dark:hover:text-neutral-500"
              >
                <FiX className="h-5 w-5" />
              </Button>
            </div>

            {/* Document Content */}
            <div className="flex-1 overflow-hidden rounded-b-lg">
              {selectedDocument ? (
                <div
                  ref={containerRef}
                  className="scrollbar h-full overflow-auto"
                  style={{
                    backgroundColor: 'rgb(var(--color-background-translated))',
                    paddingLeft: `${padding}px`,
                    paddingRight: `${padding}px`,
                    paddingTop: '40px',
                    paddingBottom: '40px',
                  }}
                >
                  <div className="worknote-shared text-foreground rounded-lg">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {selectedDocument.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground flex h-full items-center justify-center">
                  <div className="text-center">
                    <FiFileText className="mx-auto h-12 w-12 opacity-50" />
                    <p>No document selected</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default ShareChatWorknoteSidebar;
