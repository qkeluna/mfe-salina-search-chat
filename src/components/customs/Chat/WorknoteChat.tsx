/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unstable-nested-components */
import {
  hasDocumentBlocks,
  parseDocumentContent,
} from '@/lib/helpers/parseDocumentContent';
import { cn } from '@/lib/utils';
import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import WorknoteFileCard from './WorknoteFileCard';

interface WorknoteChatProps {
  message: string;
  worknoteId: string;
  isFileGenerated: boolean;
  isBotTyping?: boolean;
  botResponse?: string;
  className?: string;
}

const WorknoteChat: React.FC<WorknoteChatProps> = ({
  message,
  worknoteId,
  isFileGenerated,
  isBotTyping = false,
  botResponse,
  className,
}) => {
  // ✅ Get Zustand streaming functions
  const { startStreaming, appendStreamingContent, stopStreaming } =
    useWorknoteEditStore((state) => ({
      startStreaming: state.startStreaming,
      appendStreamingContent: state.appendStreamingContent,
      stopStreaming: state.stopStreaming,
    }));

  // ✅ Streaming state management
  const [isStreamingDocument, setIsStreamingDocument] = useState(false);
  const [lastProcessedMessage, setLastProcessedMessage] = useState('');

  // ✅ Use real streaming content from Chat.tsx
  const contentToDisplay = isBotTyping && botResponse ? botResponse : message;

  // ✅ Extract streaming title from document content
  const extractStreamingTitle = (content: string): string => {
    if (!content) return '';

    // Try to extract filename from document block
    const filenameMatch = content.match(
      /```document\{[^}]*filename="([^"]+)"[^}]*\}/,
    );
    if (filenameMatch) {
      return filenameMatch[1].replace(/\.(md|txt)$/, ''); // Remove extension
    }

    // Try to extract title attribute
    const titleMatch = content.match(
      /```document\{[^}]*title="([^"]+)"[^}]*\}/,
    );
    if (titleMatch) {
      return titleMatch[1];
    }

    // Try to extract first markdown header from document content
    const docMatch = /```document\{[^}]*\}\s*([\s\S]*?)(?:```|$)/.exec(content);
    if (docMatch) {
      const headerMatch = /^#+\s+(.+)$/m.exec(docMatch[1]);
      if (headerMatch) {
        return headerMatch[1].trim();
      }
    }

    return '';
  };

  // ✅ Get streaming title for real-time updates
  const streamingTitle =
    isBotTyping && botResponse ? extractStreamingTitle(botResponse) : undefined;

  // ✅ Function to extract document content from streaming message
  const extractDocumentContent = (text: string): string => {
    // Look for document blocks like: ```document{...}\n content \n```
    // Handle both complete and incomplete blocks during streaming

    // First, try to find a complete document block
    const completeBlockRegex = /```document\{[^}]*\}\s*([\s\S]*?)```/g;
    const completeMatches = text.match(completeBlockRegex);

    if (completeMatches && completeMatches.length > 0) {
      // Extract the content inside the complete document block
      const lastMatch = completeMatches[completeMatches.length - 1];
      const contentMatch = lastMatch.match(
        /```document\{[^}]*\}\s*([\s\S]*?)```/,
      );
      return contentMatch ? contentMatch[1].trim() : '';
    }

    // If no complete block, try to find partial/streaming block
    const partialBlockRegex = /```document\{[^}]*\}\s*([\s\S]*?)$/;
    const partialMatch = text.match(partialBlockRegex);

    if (partialMatch) {
      // Extract the content from the partial block (streaming content)
      return partialMatch[1] || '';
    }

    return '';
  };

  // ✅ Handle streaming document content to WorknoteEditor
  useEffect(() => {
    if (!worknoteId) return;

    // Use botResponse for real-time streaming content when bot is typing
    // Use message for final content when bot finishes typing
    const contentSource = isBotTyping && botResponse ? botResponse : message;

    // Start streaming when bot starts typing and we detect document content
    if (isBotTyping && contentSource && contentSource.length > 0) {
      const documentContent = extractDocumentContent(contentSource);

      // Start streaming when we first detect document content
      if (
        documentContent &&
        !isStreamingDocument &&
        contentSource.includes('```document{')
      ) {
        setIsStreamingDocument(true);
        startStreaming(worknoteId);
        setLastProcessedMessage('');
      }

      // Continue streaming - append new content
      if (documentContent && isStreamingDocument) {
        // Only update if content has actually grown
        if (documentContent !== lastProcessedMessage) {
          const newContent = documentContent.slice(lastProcessedMessage.length);
          if (newContent) {
            appendStreamingContent(worknoteId, newContent);
          }
          setLastProcessedMessage(documentContent);
        }
      }
    }

    // Stop streaming when bot finishes typing
    if (!isBotTyping && isStreamingDocument) {
      const finalContent = extractDocumentContent(message);
      stopStreaming(worknoteId, finalContent);
      setIsStreamingDocument(false);
      setLastProcessedMessage('');
    }
  }, [
    message,
    botResponse,
    isBotTyping,
    worknoteId,
    isStreamingDocument,
    startStreaming,
    appendStreamingContent,
    stopStreaming,
    lastProcessedMessage,
  ]);

  // ✅ Check if this is a document with file blocks
  if (isFileGenerated && hasDocumentBlocks(contentToDisplay)) {
    const parsedContent = parseDocumentContent(contentToDisplay);

    return (
      <div className={cn('space-y-4', className)}>
        {/* ✅ Render pre-text if it exists */}
        {parsedContent.preText && (
          <ReactMarkdown
            children={parsedContent.preText}
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children, ...props }) => (
                <p
                  className="text-default whitespace-pre-line break-words"
                  {...props}
                >
                  {children}
                </p>
              ),
              strong: ({ children, ...props }) => (
                <strong className="text-default font-semibold" {...props}>
                  {children}
                </strong>
              ),
            }}
          />
        )}

        {/* ✅ File card for document */}
        {isFileGenerated && worknoteId && (
          <WorknoteFileCard
            key={worknoteId}
            worknoteId={worknoteId}
            isLoading={isBotTyping && !streamingTitle} // Loading until we have streaming title
            streamingTitle={streamingTitle} // Real-time streaming title
          />
        )}

        {/* ✅ Render post-text only when streaming is complete */}
        {parsedContent.postText && !isBotTyping && (
          <ReactMarkdown
            children={parsedContent.postText}
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children, ...props }) => (
                <p
                  className="text-default whitespace-pre-line break-words"
                  {...props}
                >
                  {children}
                </p>
              ),
              strong: ({ children, ...props }) => (
                <strong className="text-default font-semibold" {...props}>
                  {children}
                </strong>
              ),
            }}
          />
        )}
      </div>
    );
  }

  // ✅ For worknotes without document blocks but still need to show hierarchy
  if (isFileGenerated && worknoteId) {
    const messageLines = contentToDisplay.split('\n');
    const midPoint = Math.ceil(messageLines.length / 2);
    const preText = messageLines.slice(0, midPoint).join('\n').trim();
    const postText = messageLines.slice(midPoint).join('\n').trim();

    return (
      <div className={cn('space-y-4', className)}>
        {/* ✅ Render pre-text */}
        {preText && (
          <ReactMarkdown
            children={preText}
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children, ...props }) => (
                <p
                  className="text-default whitespace-pre-line break-words"
                  {...props}
                >
                  {children}
                </p>
              ),
              strong: ({ children, ...props }) => (
                <strong className="text-default font-semibold" {...props}>
                  {children}
                </strong>
              ),
            }}
          />
        )}

        {/* ✅ File card */}
        <WorknoteFileCard
          key={worknoteId}
          worknoteId={worknoteId}
          isLoading={isBotTyping && !streamingTitle} // Loading until we have streaming title
          streamingTitle={streamingTitle} // Real-time streaming title
        />

        {/* ✅ Render post-text only when streaming is complete */}
        {postText && !isBotTyping && (
          <ReactMarkdown
            children={postText}
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children, ...props }) => (
                <p
                  className="text-default whitespace-pre-line break-words"
                  {...props}
                >
                  {children}
                </p>
              ),
              strong: ({ children, ...props }) => (
                <strong className="text-default font-semibold" {...props}>
                  {children}
                </strong>
              ),
            }}
          />
        )}
      </div>
    );
  }

  // ✅ Not a worknote
  return null;
};

export default WorknoteChat;
