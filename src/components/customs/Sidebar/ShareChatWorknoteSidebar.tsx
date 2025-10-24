import { Button } from '@/components/ui';
import { FOOTNOTES_REGEX } from '@/lib/constants';
import '@/styles/WorknoteSharedStyles.css';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useMemo, useState } from 'react';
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
  // Looking for: ```document{filename="..."; title="..."; type="..."}
  const completeRegex = /```document\{([^}]+)\}\s*([\s\S]*?)```/g;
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

  const selectedDocument = documentBlocks.find(
    (doc) => doc.id === selectedDocumentId,
  );

  if (!isOpen || documentBlocks.length === 0) {
    return null;
  }

  // Animation variants
  const sidebarVariants = {
    hidden: {
      x: '100%',
      opacity: 0,
    },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
        duration: 0.4,
      },
    },
    exit: {
      x: '100%',
      opacity: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
        duration: 0.3,
      },
    },
  };

  const contentVariants = {
    hidden: {
      opacity: 0,
      y: 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.2,
        duration: 0.3,
        ease: 'easeOut',
      },
    },
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          className="bg-background relative h-screen w-full rounded-lg border-l shadow-sm dark:border-gray-800"
          variants={sidebarVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div
            className="flex h-full flex-col"
            variants={contentVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-none p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <h3 className="text-foreground text-lg font-semibold">
                  <h4 className="worknote-shared text-lg font-semibold">
                    {selectedDocument?.title || 'Document'}
                  </h4>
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
            <div className="flex-1 overflow-hidden">
              {selectedDocument ? (
                <div className="h-full overflow-auto px-14 pt-10">
                  <div className="worknote-shared text-foreground p-6">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ShareChatWorknoteSidebar;
