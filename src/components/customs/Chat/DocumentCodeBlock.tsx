import { useMainStore } from '@/zustand/stores/mainStore';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import React, { useEffect, useState } from 'react';
import WorknoteFileCard from './WorknoteFileCard';

interface DocumentCodeBlockProps {
  children: string;
  className?: string;
  // Props passed from BotChat
  worknoteId?: string;
  isBotTyping?: boolean;
  botResponse?: string; // eslint-disable-line @typescript-eslint/no-unused-vars
}

interface DocumentMetadata {
  filename?: string;
  title?: string;
  type?: string;
  worknote_id?: string;
}

const DocumentCodeBlock: React.FC<DocumentCodeBlockProps> = ({
  children,
  className,
  worknoteId,
  isBotTyping,
  botResponse: _botResponse, // eslint-disable-line @typescript-eslint/no-unused-vars
}) => {
  // Zustand stores
  const { selectWorknote } = useWorknoteUI();
  const { startStreaming, appendStreamingContent, stopStreaming } =
    useWorknoteEditStore();
  const {
    setShowFilesSidebar,
    setShowAgentSidebar,
    setShowPdfViewer,
    setActiveIcon,
  } = useMainStore([
    'setShowFilesSidebar',
    'setShowAgentSidebar',
    'setShowPdfViewer',
    'setActiveIcon',
  ]);

  // Local state for streaming
  const [isStreamingDocument, setIsStreamingDocument] = useState(false);
  const [lastProcessedContent, setLastProcessedContent] = useState('');

  // Check if this is a document block
  const isDocumentBlock =
    className === 'language-document' ||
    (typeof children === 'string' && children.trim().startsWith('{'));

  if (isDocumentBlock && typeof children === 'string') {
    // Parse document metadata from the block content
    const parseDocumentMetadata = (content: string): DocumentMetadata => {
      const metadata: DocumentMetadata = {};

      // Extract filename
      const filenameMatch = content.match(/filename="([^"]+)"/);
      if (filenameMatch) [, metadata.filename] = filenameMatch;

      // Extract title
      const titleMatch = content.match(/title="([^"]+)"/);
      if (titleMatch) [, metadata.title] = titleMatch;

      // Extract type
      const typeMatch = content.match(/type="([^"]+)"/);
      if (typeMatch) [, metadata.type] = typeMatch;

      // Extract worknote_id
      const worknoteIdMatch = content.match(/worknote_id="([^"]+)"/);
      if (worknoteIdMatch) [, metadata.worknote_id] = worknoteIdMatch;

      return metadata;
    };

    // Extract document body content (everything after the metadata block)
    const extractDocumentBody = (content: string): string => {
      // Remove the metadata part and get the body
      const lines = content.split('\n');
      const bodyStartIndex = lines.findIndex(
        (line) => !line.includes('=') && line.trim() !== '',
      );
      return bodyStartIndex >= 0
        ? lines.slice(bodyStartIndex).join('\n').trim()
        : '';
    };

    const metadata = parseDocumentMetadata(children);
    const bodyContent = extractDocumentBody(children);

    // Use worknoteId from props or metadata
    const effectiveWorknoteId = worknoteId || metadata.worknote_id;

    // Get streaming title from metadata
    const streamingTitle =
      metadata.title || metadata.filename?.replace(/\.[^.]+$/, '');

    // Handle streaming and sidebar opening
    useEffect(() => {
      if (!effectiveWorknoteId) return;

      // Open worknote sidebar when we have a document block
      setShowFilesSidebar(false);
      setShowAgentSidebar(false);
      setShowPdfViewer(false);
      setActiveIcon(['worknote']);
      selectWorknote(effectiveWorknoteId);

      // Handle document content streaming
      if (isBotTyping && bodyContent) {
        // Start streaming when we first detect document content
        if (!isStreamingDocument) {
          setIsStreamingDocument(true);
          startStreaming(effectiveWorknoteId);
          setLastProcessedContent('');
        }

        // Continue streaming - append new content
        if (bodyContent !== lastProcessedContent) {
          const newContent = bodyContent.slice(lastProcessedContent.length);
          if (newContent) {
            appendStreamingContent(effectiveWorknoteId, newContent);
          }
          setLastProcessedContent(bodyContent);
        }
      }

      // Stop streaming when bot finishes typing
      if (!isBotTyping && isStreamingDocument) {
        stopStreaming(effectiveWorknoteId, bodyContent);
        setIsStreamingDocument(false);
        setLastProcessedContent('');
      }
    }, [
      effectiveWorknoteId,
      bodyContent,
      isBotTyping,
      isStreamingDocument,
      lastProcessedContent,
      selectWorknote,
      setShowFilesSidebar,
      setShowAgentSidebar,
      setShowPdfViewer,
      setActiveIcon,
      startStreaming,
      appendStreamingContent,
      stopStreaming,
    ]);

    if (effectiveWorknoteId) {
      return (
        <div className="space-y-4">
          {/* Render the WorknoteFileCard with metadata */}
          <WorknoteFileCard
            worknoteId={effectiveWorknoteId}
            isLoading={isBotTyping && !streamingTitle}
            streamingTitle={streamingTitle}
          />

          {/* Document content is now streamed to WorknoteEditor via Zustand store */}
        </div>
      );
    }

    // If no worknoteId yet, we might be in streaming mode
    // Return a placeholder or loading state
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-4 text-center text-gray-500">
        <div className="animate-pulse">
          <div className="mx-auto mb-2 h-4 w-3/4 rounded bg-gray-200" />
          <div className="mx-auto h-3 w-1/2 rounded bg-gray-200" />
          <div className="mt-2 text-xs">Generating worknote...</div>
        </div>
      </div>
    );
  }

  // Regular code block - render normally
  return <code className={className}>{children}</code>;
};

export default DocumentCodeBlock;
