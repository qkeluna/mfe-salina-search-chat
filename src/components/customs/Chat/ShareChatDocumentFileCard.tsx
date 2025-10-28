import Icon from '@/assets/icons/Icon';
import { FOOTNOTES_REGEX } from '@/lib/constants';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useMemo } from 'react';

interface DocumentBlock {
  id: string;
  title: string;
  content: string;
  filename?: string;
  messageId: string;
}

interface ShareChatDocumentFileCardProps {
  document?: DocumentBlock; // Make optional for backward compatibility
  chatHistory?: any[]; // Add chat history prop for extracting document blocks
  worknoteId?: string; // Optional worknote ID (not required for document extraction)
  documentIndex?: number; // Add document index for selection
  isShared?: boolean; // Add flag to indicate if this is a shared chat
  selectedDocumentId?: string | null; // Add selected document ID for comparison
  targetMessageId?: string; // Add message ID to focus on specific message
  onClick: (documentId: string) => void; // Change to pass documentId
  className?: string;
}

/**
 * ShareChatDocumentFileCard - Enhanced to extract document blocks from chat history
 *
 * This component now works for both shared chat and regular chat scenarios:
 * - Shared chat: Uses document prop directly
 * - Regular chat: Extracts document blocks from chatHistory by parsing content
 *
 * Key improvement: No longer relies on worknote_id matching, making it work
 * for different users continuing the same shared chat.
 */
const ShareChatDocumentFileCard: React.FC<ShareChatDocumentFileCardProps> = ({
  document,
  chatHistory,
  worknoteId,
  documentIndex = 0,
  isShared = false,
  selectedDocumentId,
  targetMessageId,
  onClick,
  className,
}) => {
  // ✅ Extract document blocks from chat history if document prop is not provided
  const extractedDocument = useMemo(() => {
    // If document is provided, use it (for shared chat)
    if (document) {
      return document;
    }

    // If chatHistory is provided, extract document blocks by content matching
    // This works for both same user and different user scenarios
    if (chatHistory) {
      const extractDocumentBlocks = (
        content: string,
        messageId: string,
      ): DocumentBlock[] => {
        const blocks: DocumentBlock[] = [];
        const processedMessage = content
          .replace(FOOTNOTES_REGEX, '')
          .replace(/\s*"marker":\s*"End of Sources"*/, '');

        const completeRegex = /~~~document\{([^}]+)\}\s*([\s\S]*?)~~~/g;
        let match;
        let blockIndex = 0;

        // eslint-disable-next-line no-cond-assign
        while ((match = completeRegex.exec(processedMessage)) !== null) {
          const metadataString = match[1];
          const documentContent = match[2];

          // Extract metadata - don't filter by worknote_id
          const filenameMatch = metadataString.match(/filename="([^"]+)"/);
          const titleMatch = metadataString.match(/title="([^"]+)"/);

          const title =
            titleMatch?.[1] ||
            filenameMatch?.[1]?.replace(/\.[^.]+$/, '') ||
            `Document ${blockIndex + 1}`;
          const filename = filenameMatch?.[1];

          const cleanContent = documentContent
            .replace(/\\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

          if (cleanContent) {
            const contentHash = cleanContent
              .substring(0, 50)
              .replace(/\s+/g, '')
              .toLowerCase();
            const uniqueId = `doc-${contentHash}-${blockIndex}-${messageId}`;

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

      // Extract document blocks from chat history
      const allBlocks: DocumentBlock[] = [];

      if (targetMessageId) {
        // Focus on specific message if targetMessageId is provided
        const targetMessage = chatHistory.find(
          (msg) => msg._id === targetMessageId, // eslint-disable-line no-underscore-dangle
        );
        if (
          targetMessage &&
          targetMessage.role === 'assistant' &&
          targetMessage.content
        ) {
          const blocks = extractDocumentBlocks(
            targetMessage.content,
            targetMessage._id, // eslint-disable-line no-underscore-dangle
          );
          allBlocks.push(...blocks);
        }
      } else {
        // Extract ALL document blocks from chat history (fallback)
        chatHistory.forEach((message) => {
          if (message.role === 'assistant' && message.content) {
            const blocks = extractDocumentBlocks(
              message.content,
              message._id, // eslint-disable-line no-underscore-dangle
            );
            allBlocks.push(...blocks);
          }
        });
      }

      // For shared chats, don't use worknote_id - just use document index
      if (isShared) {
        if (allBlocks.length > 0 && documentIndex < allBlocks.length) {
          return allBlocks[documentIndex];
        }
        if (allBlocks.length > 0) {
          return allBlocks[0]; // Fallback to first document
        }
      }

      // For regular chats, try to find a matching document by worknote_id first
      if (worknoteId && allBlocks.length > 0) {
        const matchingBlock = allBlocks.find((block) => {
          // Try to extract worknote_id from the original message content
          const message = chatHistory.find(
            (msg) => msg._id === block.messageId, // eslint-disable-line no-underscore-dangle
          );
          if (message && message.content) {
            const worknoteIdMatch = message.content.match(
              /worknote_id[=:]"?([^"\s}]+)"?/,
            );
            return worknoteIdMatch && worknoteIdMatch[1] === worknoteId;
          }
          return false;
        });

        if (matchingBlock) {
          return matchingBlock;
        }
      }

      // If no worknoteId match or no worknoteId provided, return document by index
      if (allBlocks.length > 0 && documentIndex < allBlocks.length) {
        return allBlocks[documentIndex];
      }
      if (allBlocks.length > 0) {
        return allBlocks[0]; // Fallback to first document
      }
    }

    return null;
  }, [
    document,
    chatHistory,
    worknoteId,
    documentIndex,
    isShared,
    targetMessageId,
  ]);

  // Use extracted document or fallback
  const displayDocument = extractedDocument || {
    id: worknoteId || 'unknown',
    title: 'Untitled Document',
    content: '',
    messageId: 'unknown',
  };

  // Get the actual document ID for selection (this is what should be passed to onClick)
  const actualDocumentId = extractedDocument?.id || worknoteId || 'unknown';

  // Determine if this document is selected
  const isSelected = selectedDocumentId === actualDocumentId;
  return (
    <div className={cn('mt-4 flex w-full flex-col gap-2', className)}>
      <div
        onClick={() => onClick(actualDocumentId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(actualDocumentId);
          }
        }}
        role="button"
        tabIndex={0}
        className={cn(
          'group mb-1 flex w-full cursor-pointer flex-col rounded-md bg-[rgb(var(--color-worknote-file-card))] text-text-paragraph transition-all duration-200 hover:shadow-md hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
        )}
        style={{
          borderWidth: '1.5px',
          borderColor: 'transparent',
        }}
      >
        <div className="flex h-[72px] w-full items-center justify-start p-2">
          {/* Left icon */}
          <div
            className={cn(
              'flex h-full w-[64px] flex-col items-center justify-center gap-[2px] rounded-[4px] bg-white px-[5px] pb-[0px] pt-[5px] dark:bg-neutral-800',
            )}
          >
            <div className="h-[20px] w-[20px]">
              <Icon.File3
                className={cn('text-text-paragraph dark:text-neutral-200')}
              />
            </div>
            <span className="p-0 text-[12px] font-normal text-placeholder-dark dark:text-neutral-400">
              DOC
            </span>
          </div>

          {/* Right content */}
          <div className="flex w-full items-center justify-between">
            <div className="ml-2 flex w-full flex-col items-start justify-start gap-1 px-2 py-4 text-text-paragraph">
              <span className="w-full text-sm font-medium">
                {ellipseText(displayDocument.title || 'Untitled Document', 50)}
              </span>
              <span
                className={cn(
                  'text-xs font-light',
                  isSelected ? '' : 'text-placeholder-dark',
                )}
              >
                <span className="font-light">Click to open</span>
                <span className="px-1 text-xs font-light">•</span>
                <span className="text-xs font-light">Document</span>
              </span>
            </div>

            {/* Chevron container */}
            <div
              className={cn(
                'mr-3 flex h-[40px] w-[45px] items-center justify-center rounded-[20px] bg-white text-gray-600 transition-all duration-500 group-hover:shadow-md dark:bg-neutral-700 dark:text-neutral-200 group-hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
              )}
            >
              <motion.div
                key={isSelected ? 'left' : 'right'} // triggers re-render on direction change
                initial={{ rotate: 180 }}
                animate={{ rotate: isSelected ? 0 : 360 }} // rotate full circle
                transition={{ duration: 0.5, ease: 'easeInOut' }} // slower rotation
                className="flex items-end justify-end"
              >
                {isSelected ? (
                  <ChevronLeft className="h-[20px] w-[20px]" />
                ) : (
                  <ChevronRight className="h-[20px] w-[20px]" />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareChatDocumentFileCard;
