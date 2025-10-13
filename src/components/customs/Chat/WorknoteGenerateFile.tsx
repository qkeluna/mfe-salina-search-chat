/**
 * Component to test document parsing functionality with real API data
 * This displays how the parsing works with actual worknote content from the API
 */
import { useInfiniteWorknotes, useWorknote } from '@/hooks/useWorknote';
import { parseDocumentContent } from '@/lib/helpers/parseDocumentContent';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import React, { useState } from 'react';

interface Props {
  worknoteId?: string; // Optional specific worknote ID to test with
}

const WorknoteGenerateFile: React.FC<Props> = ({ worknoteId }) => {
  const [selectedWorknoteId, setSelectedWorknoteId] = useState<string>(
    worknoteId || '',
  );

  // Get the last created worknote from Zustand
  const { lastCreatedWorknote } = useWorknoteUI();

  // Fetch recent worknotes for selection
  const { data: worknotesData, isLoading: worknotesLoading } =
    useInfiniteWorknotes({
      payload: { limit: 10 },
      isEnabled: true,
    });

  // Fetch specific worknote if ID is provided
  const { data: worknoteData, isLoading: worknoteLoading } = useWorknote(
    selectedWorknoteId,
    !!selectedWorknoteId,
  );

  // Determine the content to parse
  const getContentToParse = () => {
    // Priority 1: Specific worknote data from API
    if (worknoteData?.data?.content) {
      return {
        source: 'API Worknote',
        content: worknoteData.data.content,
        title: worknoteData.data.title,
        // eslint-disable-next-line no-underscore-dangle
        id: worknoteData.data._id,
      };
    }

    // Priority 2: Last created worknote from Zustand
    if (lastCreatedWorknote?.content) {
      return {
        source: 'Last Created Worknote (Zustand)',
        content: lastCreatedWorknote.content,
        title: lastCreatedWorknote.title,
        // eslint-disable-next-line no-underscore-dangle
        id: lastCreatedWorknote._id,
      };
    }

    return null;
  };

  const contentInfo = getContentToParse();
  const parsed = contentInfo ? parseDocumentContent(contentInfo.content) : null;

  // Get list of available worknotes for testing
  const availableWorknotes = worknotesData?.pages?.[0]?.data || [];

  if (worknotesLoading || worknoteLoading) {
    return (
      <div className="space-y-4 rounded-md border bg-gray-50 p-4">
        <h3 className="text-lg font-semibold">Document Parsing Test</h3>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <span>Loading worknote data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-md border bg-gray-50 p-4">
      <h3 className="text-lg font-semibold">
        Document Parsing Test - Real API Data
      </h3>

      {/* Worknote Selection */}
      <div className="space-y-2">
        <h4 className="font-medium">Select Worknote to Test:</h4>
        <div className="space-y-2">
          <select
            value={selectedWorknoteId}
            onChange={(e) => setSelectedWorknoteId(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Select a worknote...</option>
            {availableWorknotes.map((worknote: any) => (
              // eslint-disable-next-line no-underscore-dangle
              <option key={worknote._id} value={worknote._id}>
                {/* eslint-disable-next-line no-underscore-dangle */}
                {worknote.title} ({worknote._id.slice(-6)})
              </option>
            ))}
          </select>
          {lastCreatedWorknote && (
            <button
              type="button"
              onClick={() =>
                // eslint-disable-next-line no-underscore-dangle
                setSelectedWorknoteId(lastCreatedWorknote._id)
              }
              className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600"
            >
              Use Last Created Worknote
            </button>
          )}
        </div>
      </div>

      {contentInfo && (
        <>
          {/* Source Info */}
          <div className="rounded bg-gray-100 p-3">
            <h4 className="font-medium">Content Source:</h4>
            <div className="text-sm text-gray-700">
              <p>
                <strong>Source:</strong> {contentInfo.source}
              </p>
              <p>
                <strong>Title:</strong> {contentInfo.title}
              </p>
              <p>
                <strong>ID:</strong> {contentInfo.id}
              </p>
              <p>
                <strong>Content Length:</strong> {contentInfo.content.length}{' '}
                characters
              </p>
            </div>
          </div>

          {parsed && (
            <>
              {/* Pre-text */}
              <div className="space-y-2">
                <h4 className="font-medium">Pre-text:</h4>
                <div className="rounded bg-blue-50 p-2 text-sm">
                  {parsed.preText || '(No pre-text)'}
                </div>
              </div>

              {/* Document Blocks */}
              <div className="space-y-2">
                <h4 className="font-medium">
                  Document Blocks ({parsed.documentBlocks.length}):
                </h4>
                {parsed.documentBlocks.length > 0 ? (
                  parsed.documentBlocks.map((block) => (
                    <div
                      key={`${block.filename}-${block.title}`}
                      className="space-y-2 rounded bg-green-50 p-3"
                    >
                      <div className="text-sm">
                        <strong>Filename:</strong> {block.filename}
                      </div>
                      <div className="text-sm">
                        <strong>Title:</strong> {block.title}
                      </div>
                      <div className="text-sm">
                        <strong>Type:</strong> {block.type}
                      </div>
                      <div className="text-sm">
                        <strong>Content Preview:</strong>{' '}
                        {block.content.substring(0, 100)}
                        {block.content.length > 100 && '...'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded bg-gray-100 p-2 text-sm text-gray-600">
                    No document blocks detected - this appears to be legacy
                    format content
                  </div>
                )}
              </div>

              {/* Post-text */}
              <div className="space-y-2">
                <h4 className="font-medium">Post-text:</h4>
                <div className="rounded bg-yellow-50 p-2 text-sm">
                  {parsed.postText || '(No post-text)'}
                </div>
              </div>

              {/* Clean Markdown */}
              <div className="space-y-2">
                <h4 className="font-medium">
                  Clean Markdown (for WorknoteEditor):
                </h4>
                <div className="max-h-48 overflow-y-auto rounded bg-purple-50 p-2 text-sm">
                  <pre className="whitespace-pre-wrap">
                    {parsed.cleanMarkdown}
                  </pre>
                </div>
              </div>

              {/* Parsing Summary */}
              <div className="rounded bg-indigo-50 p-3">
                <h4 className="font-medium">Parsing Summary:</h4>
                <ul className="text-sm text-gray-700">
                  <li>
                    ✅ Has Document Blocks:{' '}
                    {parsed.hasDocumentBlocks ? 'Yes' : 'No'}
                  </li>
                  <li>
                    ✅ Pre-text Length: {parsed.preText.length} characters
                  </li>
                  <li>
                    ✅ Post-text Length: {parsed.postText.length} characters
                  </li>
                  <li>
                    ✅ Clean Markdown Length: {parsed.cleanMarkdown.length}{' '}
                    characters
                  </li>
                  <li>
                    ✅ Document Blocks Count: {parsed.documentBlocks.length}
                  </li>
                </ul>
              </div>
            </>
          )}
        </>
      )}

      {!contentInfo && (
        <div className="rounded bg-gray-100 p-3 text-center text-gray-600">
          <p>No worknote data available to parse.</p>
          <p className="text-sm">
            Create a document in chat or select an existing worknote above.
          </p>
        </div>
      )}
    </div>
  );
};

export default WorknoteGenerateFile;
