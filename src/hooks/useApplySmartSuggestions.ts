/* eslint-disable no-cond-assign */
/* eslint-disable no-continue */
/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
import { SmartSuggestion } from '@/dataServices/bebot/worknote';
import { BlockNoteEditor } from '@blocknote/core';
import React, { useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import WorknoteSuggestionOption from '../components/customs/Sidebar/Worknote/WorknoteSuggestionOption';

interface UseApplySmartSuggestionsProps {
  containerRef: React.RefObject<HTMLDivElement>;
  editor: BlockNoteEditor<any, any, any>;
  smartSuggestions: SmartSuggestion[];
  isShowingSuggestions: boolean;
  worknoteId: string;
  currentContent: string;
  onAcceptSuggestion: (suggestionId: number) => void;
  onRejectSuggestion: (suggestionId: number) => void;
}

export const useApplySmartSuggestions = ({
  containerRef,
  editor,
  smartSuggestions,
  isShowingSuggestions,
  worknoteId,
  currentContent,
  onAcceptSuggestion,
  onRejectSuggestion,
}: UseApplySmartSuggestionsProps) => {
  // Function to reload editor content (removes all DOM highlights)
  const reloadEditorContent = useCallback(
    async (content: string) => {
      try {
        const blocks = await editor.tryParseMarkdownToBlocks(content);
        editor.replaceBlocks(editor.document, blocks);
      } catch (error) {
        console.error('Error reloading editor content:', error);
      }
    },
    [editor],
  );

  // Function to remove suggestion styling from DOM and restore original content (REJECT)
  const removeSuggestionFromDOM = useCallback(
    (suggestionId: number) => {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      // Find all spans with this suggestion ID
      const suggestionSpans = editorElement.querySelectorAll(
        `[data-suggestion-id="${suggestionId}"]`,
      );

      suggestionSpans.forEach((span) => {
        const spanElement = span as HTMLElement;

        // Handle DELETE suggestions
        if (spanElement.classList.contains('suggestion-delete')) {
          const suggestionType = spanElement.getAttribute(
            'data-suggestion-type',
          );

          if (suggestionType === 'delete') {
            // DELETE: Remove strikethrough, restore original text
            const originalText =
              spanElement.getAttribute('data-original-text') ||
              spanElement.textContent ||
              '';
            const textNode = document.createTextNode(originalText);
            spanElement.parentNode?.replaceChild(textNode, spanElement);
          } else if (suggestionType === 'insert') {
            // INSERT: Restore punctuation that was struck through
            const originalPunctuation = spanElement.getAttribute(
              'data-original-punctuation',
            );
            if (originalPunctuation) {
              const textNode = document.createTextNode(originalPunctuation);
              spanElement.parentNode?.replaceChild(textNode, spanElement);
            } else {
              spanElement.remove();
            }
          }
        }
        // Handle REPLACE suggestions - strikethrough span
        else if (spanElement.classList.contains('suggestion-replace')) {
          const currentSuggestionId =
            spanElement.getAttribute('data-suggestion-id');
          const suggestionData = smartSuggestions?.find(
            (s) => s.id.toString() === currentSuggestionId,
          );

          const originalText =
            suggestionData?.original_text ||
            spanElement.getAttribute('data-original-text') ||
            spanElement.textContent ||
            '';

          const textNode = document.createTextNode(originalText);
          spanElement.parentNode?.replaceChild(textNode, spanElement);
        }
        // Handle REPLACE suggestions - colored suggestion text
        else if (spanElement.classList.contains('suggestion-text')) {
          // This is the colored suggestion span - remove it completely
          spanElement.remove();
        }
        // Handle INSERT suggestions
        else if (spanElement.classList.contains('suggestion-insert')) {
          // INSERT: Remove the inserted text span completely
          spanElement.remove();
        }
      });
    },
    [containerRef],
  );

  // Function to accept suggestion in DOM (ACCEPT)
  const acceptSuggestionInDOM = useCallback(
    (suggestionId: number, suggestion: SmartSuggestion) => {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      // Find all spans with this suggestion ID
      const suggestionSpans = editorElement.querySelectorAll(
        `[data-suggestion-id="${suggestionId}"]`,
      );

      if (suggestion.change_type === 'delete') {
        // DELETE: Remove all strikethrough spans entirely
        suggestionSpans.forEach((span) => {
          span.remove();
        });
      } else if (suggestion.change_type === 'replace') {
        // REPLACE: Replace strikethrough text with suggestion text IN PLACE
        // Strategy: Keep first strikethrough span, replace its text with suggestion,
        // remove all other spans
        let firstReplaceSpan: HTMLElement | null = null;
        const otherSpans: Element[] = [];
        let suggestionTextSpan: HTMLElement | null = null;

        // Collect all spans
        suggestionSpans.forEach((span) => {
          const spanElement = span as HTMLElement;
          if (spanElement.classList.contains('suggestion-replace')) {
            if (!firstReplaceSpan) {
              firstReplaceSpan = spanElement;
            } else {
              otherSpans.push(spanElement);
            }
          } else if (spanElement.classList.contains('suggestion-text')) {
            suggestionTextSpan = spanElement;
            otherSpans.push(spanElement);
          }
        });

        // Replace the first strikethrough span's content with suggestion text
        if (firstReplaceSpan && suggestionTextSpan) {
          const firstSpan = firstReplaceSpan as HTMLElement;
          const suggestionSpan = suggestionTextSpan as HTMLElement;

          // Remove strikethrough styling and update text content
          firstSpan.style.textDecoration = 'none';
          firstSpan.style.color = '';
          firstSpan.style.fontWeight = '';
          firstSpan.style.cursor = '';
          firstSpan.textContent = suggestionSpan.textContent?.trim() || '';
          firstSpan.removeAttribute('data-suggestion-id');
          firstSpan.removeAttribute('data-suggestion-type');
          firstSpan.removeAttribute('data-original-text');
          firstSpan.removeAttribute('data-suggested-text');
          firstSpan.className = '';

          // Remove all other spans (additional strikethrough parts + suggestion text span)
          otherSpans.forEach((span) => span.remove());
        }
      } else if (suggestion.change_type === 'insert') {
        // INSERT: Just remove the styling, keep the text in place
        suggestionSpans.forEach((span) => {
          const spanElement = span as HTMLElement;
          if (spanElement.classList.contains('suggestion-insert')) {
            // Remove styling but keep text in place
            spanElement.style.color = '';
            spanElement.style.fontWeight = '';
            spanElement.style.cursor = '';
            spanElement.removeAttribute('data-suggestion-id');
            spanElement.removeAttribute('data-suggestion-type');
            spanElement.removeAttribute('data-inserted-text');
            spanElement.removeAttribute('data-original-text');
            spanElement.removeAttribute('data-suggested-text');
            spanElement.className = '';
          }
        });
      }
    },
    [containerRef],
  );

  // Function to show suggestion popover
  const showSuggestionPopover = useCallback(
    (target: HTMLElement, suggestion: any) => {
      // Remove any existing popover
      const existingPopover = document.querySelector('.suggestion-popover');
      if (existingPopover) {
        existingPopover.remove();
      }

      // Get the editor container for positioning context
      const editorContainer = containerRef.current;
      if (!editorContainer) return;

      // Create popover container with absolute positioning
      const popover = document.createElement('div');
      popover.className = 'suggestion-popover absolute z-50';

      // Function to update popover position
      const updatePosition = () => {
        const rect = target.getBoundingClientRect();
        const containerRect = editorContainer.getBoundingClientRect();

        // Calculate position relative to the editor container
        let left = rect.left - containerRect.left;
        let top = rect.bottom - containerRect.top + 8;

        // Ensure popover stays within container bounds
        const popoverWidth = 320;
        const popoverHeight = 200;
        const containerWidth = containerRect.width;
        const containerHeight = containerRect.height;

        // Adjust horizontal position if it goes outside container
        if (left + popoverWidth > containerWidth) {
          left = containerWidth - popoverWidth - 16;
        }
        left = Math.max(16, left);

        // Adjust vertical position if it goes outside container
        // Try to show below first, if not enough space, show above
        if (top + popoverHeight > containerHeight) {
          // Show above the target
          top = rect.top - containerRect.top - popoverHeight - 8;
        }
        top = Math.max(16, top);

        popover.style.left = `${left}px`;
        popover.style.top = `${top}px`;
      };

      // Initial positioning
      updatePosition();

      // Create popover content
      const popoverContent = document.createElement('div');
      popover.appendChild(popoverContent);

      // Close popover when clicking outside - define first before using in onClose
      const handleOutsideClick = (event: Event) => {
        if (!popover.contains(event.target as Node)) {
          popover.remove();
          document.removeEventListener('click', handleOutsideClick);
          editorContainer.removeEventListener('scroll', updatePosition);
        }
      };

      // Use React to render the popover content
      const root = ReactDOM.createRoot(popoverContent);
      root.render(
        React.createElement(WorknoteSuggestionOption, {
          suggestion,
          onAccept: (s) => {
            // ✅ First apply the change in DOM (keep suggested text, remove styling)
            acceptSuggestionInDOM(s.id, s);
            // Then update the store
            onAcceptSuggestion(s.id);
            popover.remove();
            // Clean up scroll listener
            editorContainer.removeEventListener('scroll', updatePosition);
            // Clean up outside click listener
            document.removeEventListener('click', handleOutsideClick);
          },
          onReject: (s) => {
            // First remove the suggestion from DOM (restore original content)
            removeSuggestionFromDOM(s.id);
            // Then update the store to remove from suggestions array
            onRejectSuggestion(s.id);
            popover.remove();
            // Clean up scroll listener
            editorContainer.removeEventListener('scroll', updatePosition);
            // Clean up outside click listener
            document.removeEventListener('click', handleOutsideClick);
          },
          onClose: () => {
            // ✅ Just close the popover, keeping the suggestion highlighted in the editor
            popover.remove();
            // Clean up scroll listener
            editorContainer.removeEventListener('scroll', updatePosition);
            // Clean up outside click listener
            document.removeEventListener('click', handleOutsideClick);
          },
        }),
      );

      // Add to editor container instead of document.body
      editorContainer.appendChild(popover);

      // Update position on scroll
      editorContainer.addEventListener('scroll', updatePosition);

      setTimeout(() => {
        document.addEventListener('click', handleOutsideClick);
      }, 0);
    },
    [
      containerRef,
      onAcceptSuggestion,
      onRejectSuggestion,
      acceptSuggestionInDOM,
      removeSuggestionFromDOM,
    ],
  );

  // Reload editor content when currentContent changes (after accept)
  // ✅ FIX: Only reload when suggestions are completely done to prevent conflicts
  // Note: Reject is handled directly in DOM via removeSuggestionFromDOM
  //
  // CRITICAL FIX: Disabled automatic reload to prevent cursor jumps during normal editing
  // Content changes from typing are already handled by BlockNote's onChange event
  // This reload was causing the cursor to jump to the end of the document after typing
  useEffect(() => {
    // Don't reload while suggestions are active - prevents text mixing
    // Skip automatic reload - it's not needed during normal editing and causes cursor issues
    // Only reload when explicitly needed (handled elsewhere, e.g., after accepting suggestions)
    // const timer = setTimeout(async () => {
    //   await reloadEditorContent(currentContent);
    // }, 150);
    // return () => clearTimeout(timer);
  }, [
    currentContent,
    isShowingSuggestions,
    smartSuggestions.length,
    reloadEditorContent,
  ]);

  // Apply suggestions via DOM manipulation
  useEffect(() => {
    if (!isShowingSuggestions || smartSuggestions.length === 0) {
      return;
    }

    const timer = setTimeout(async () => {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      // ✅ CRITICAL FIX: Check if suggestions are already applied to prevent duplication
      const existingSuggestionIds = new Set<string>();
      const existingSuggestions = editorElement.querySelectorAll(
        '[data-suggestion-id]',
      );
      existingSuggestions.forEach((el) => {
        const id = el.getAttribute('data-suggestion-id');
        if (id) existingSuggestionIds.add(id);
      });

      // Filter out suggestions that are already applied
      const suggestionsToApply = smartSuggestions.filter(
        (s) => !existingSuggestionIds.has(s.id.toString()),
      );

      // If no new suggestions to apply, skip
      if (suggestionsToApply.length === 0) {
        return;
      }

      // Get markdown content from editor for position matching
      const markdownContent = await editor.blocksToMarkdownLossy(
        editor.document,
      );

      // Get all text nodes in the editor
      const getTextContent = () => {
        const walker = document.createTreeWalker(
          editorElement,
          NodeFilter.SHOW_TEXT,
          null,
        );

        const textNodes: { node: Text; text: string }[] = [];
        let node: Text | null;

        while ((node = walker.nextNode() as Text)) {
          if (
            node.parentElement &&
            !node.parentElement.classList.contains('suggestion-delete') &&
            !node.parentElement.classList.contains('suggestion-replace') &&
            !node.parentElement.classList.contains('suggestion-insert') &&
            !node.parentElement.classList.contains('suggestion-text')
          ) {
            textNodes.push({ node, text: node.textContent || '' });
          }
        }

        return textNodes;
      };

      const textNodes = getTextContent();

      // Build full text from DOM nodes
      let domFullText = '';
      const nodeMap: { start: number; end: number; node: Text }[] = [];

      textNodes.forEach(({ node, text }) => {
        const start = domFullText.length;
        const end = start + text.length;
        nodeMap.push({ start, end, node });
        domFullText += text;
      });

      // Sort suggestions by start position in descending order
      const pendingSuggestions = suggestionsToApply.sort(
        (a, b) => (b.start_position ?? 0) - (a.start_position ?? 0),
      );

      // Apply each suggestion
      pendingSuggestions.forEach((suggestion) => {
        let startPos = suggestion.start_position;
        let endPos = suggestion.end_position;

        if (startPos === undefined || endPos === undefined) return;

        // Handle INSERT type - find exact position by comparing original and suggested text
        if (suggestion.change_type === 'insert') {
          const insertedText = (suggestion as any).inserted_text || '';
          const originalText = suggestion.original_text || '';
          const suggestedText = suggestion.suggested_text || '';

          if (!insertedText || !originalText || !suggestedText) {
            console.warn('Missing required fields for insert suggestion');
            return;
          }

          // Find where the inserted text appears in the suggested text
          const insertedTextIndex = suggestedText.indexOf(insertedText);

          if (insertedTextIndex === -1) {
            console.warn('Could not find inserted text in suggested text');
            return;
          }

          // Get the text before the insertion point in the suggested text
          const textBeforeInsertion = suggestedText
            .substring(0, insertedTextIndex)
            .trim();

          // Find the original text in the DOM
          let originalTextIndex = domFullText.indexOf(originalText);

          if (originalTextIndex === -1) {
            // Try with normalized whitespace
            const normalizedOriginal = originalText.replace(/\s+/g, ' ').trim();
            const normalizedDomText = domFullText.replace(/\s+/g, ' ');
            originalTextIndex = normalizedDomText.indexOf(normalizedOriginal);
          }

          if (originalTextIndex === -1) {
            console.warn('Could not find original text in DOM:', originalText);
            return;
          }

          // Calculate the insertion position within the original text
          // By finding where textBeforeInsertion ends in the original text
          let insertionOffset = 0;

          // Find the common prefix between suggested and original to locate insertion point
          if (textBeforeInsertion) {
            // The insertion happens after textBeforeInsertion
            const textBeforeInOriginal = textBeforeInsertion
              .replace(insertedText, '')
              .trim();
            const indexInOriginal = originalText.indexOf(textBeforeInOriginal);

            if (indexInOriginal !== -1) {
              insertionOffset = indexInOriginal + textBeforeInOriginal.length;

              // Skip any whitespace after the text before insertion
              while (
                insertionOffset < originalText.length &&
                /\s/.test(originalText[insertionOffset])
              ) {
                insertionOffset += 1;
              }
            }
          }

          // Calculate the absolute DOM position for insertion
          const domInsertPos = originalTextIndex + insertionOffset;

          // Find the node that contains this position
          for (const { start, end, node } of nodeMap) {
            if (domInsertPos >= start && domInsertPos <= end) {
              const localPos = domInsertPos - start;

              const insertRange = document.createRange();
              insertRange.setStart(node, localPos);
              insertRange.setEnd(node, localPos);

              const insertSpan = document.createElement('span');
              insertSpan.className = 'suggestion-insert';
              insertSpan.setAttribute(
                'data-suggestion-id',
                suggestion.id.toString(),
              );
              insertSpan.setAttribute('data-suggestion-type', 'insert');
              insertSpan.setAttribute('data-inserted-text', insertedText);
              insertSpan.setAttribute('data-original-text', originalText);
              insertSpan.setAttribute('data-suggested-text', suggestedText);
              insertSpan.style.color = '#E05044';
              insertSpan.style.fontWeight = '500';
              insertSpan.style.cursor = 'pointer';
              insertSpan.style.pointerEvents = 'auto'; // ✅ Ensure clickable in edit mode
              insertSpan.textContent = `${insertedText} `;

              insertRange.insertNode(insertSpan);

              break;
            }
          }
          return;
        }

        // For DELETE and REPLACE
        let textToHighlight;
        if (
          suggestion.change_type === 'delete' &&
          (suggestion as any).deleted_text
        ) {
          textToHighlight = (suggestion as any).deleted_text;
        } else if (suggestion.original_text) {
          textToHighlight = suggestion.original_text;
        } else {
          while (
            startPos > 0 &&
            markdownContent[startPos - 1] &&
            /\S/.test(markdownContent[startPos - 1]) &&
            !/[\s\n\r.,!?;:]/.test(markdownContent[startPos - 1])
          ) {
            startPos -= 1;
          }

          while (
            endPos < markdownContent.length &&
            markdownContent[endPos] &&
            /\S/.test(markdownContent[endPos]) &&
            !/[\s\n\r.,!?;:]/.test(markdownContent[endPos])
          ) {
            endPos += 1;
          }

          textToHighlight = markdownContent.substring(startPos, endPos);
        }

        let domIndex = -1;

        domIndex = domFullText.indexOf(textToHighlight);

        // try with normalized whitespace
        if (domIndex === -1) {
          const normalizedTextToHighlight = textToHighlight
            .replace(/\s+/g, ' ')
            .trim();
          const normalizedDomText = domFullText.replace(/\s+/g, ' ');

          const normalizedIndex = normalizedDomText.indexOf(
            normalizedTextToHighlight,
          );
          if (normalizedIndex !== -1) {
            let charCount = 0;
            let originalIndex = 0;

            for (
              let i = 0;
              i < domFullText.length && charCount < normalizedIndex;
              i += 1
            ) {
              if (
                !/\s/.test(domFullText[i]) ||
                (i > 0 && !/\s/.test(domFullText[i - 1]))
              ) {
                charCount += 1;
              }
              originalIndex = i + 1;
            }
            domIndex = originalIndex;
          }
        }

        if (domIndex === -1 && suggestion.original_text) {
          // fallback original text
          domIndex = domFullText.indexOf(suggestion.original_text);

          if (domIndex === -1) {
            const normalizedOriginal = suggestion.original_text
              .replace(/\s+/g, ' ')
              .trim();
            const normalizedDomText = domFullText.replace(/\s+/g, ' ');

            const normalizedIndex =
              normalizedDomText.indexOf(normalizedOriginal);
            if (normalizedIndex !== -1) {
              let charCount = 0;
              let originalIndex = 0;

              for (
                let i = 0;
                i < domFullText.length && charCount < normalizedIndex;
                i += 1
              ) {
                if (
                  !/\s/.test(domFullText[i]) ||
                  (i > 0 && !/\s/.test(domFullText[i - 1]))
                ) {
                  charCount += 1;
                }
                originalIndex = i + 1;
              }
              domIndex = originalIndex;

              textToHighlight = suggestion.original_text;
            }
          } else {
            textToHighlight = suggestion.original_text;
          }
        }

        if (domIndex === -1) return;

        const domStartPos = domIndex;
        const domEndPos = domIndex + textToHighlight.length;

        // Find the text nodes that contain the target text with improved precision
        const targetNodes = [];

        for (const { start, end, node } of nodeMap) {
          if (domStartPos < end && domEndPos > start) {
            const nodeStartInTarget = Math.max(0, start - domStartPos);
            const nodeEndInTarget = Math.min(
              textToHighlight.length,
              end - domStartPos,
            );
            const localStart = Math.max(0, domStartPos - start);
            const localEnd = Math.min(
              node.textContent?.length || 0,
              domEndPos - start,
            );

            if (localEnd > localStart) {
              targetNodes.push({
                node,
                localStart,
                localEnd,
                nodeStartInTarget,
                nodeEndInTarget,
              });
            }
          }
        }

        if (targetNodes.length === 0) return;

        const targetNode = targetNodes[0];
        const { node, localStart, localEnd } = targetNode;

        if (localEnd <= localStart) return;

        const range = document.createRange();
        try {
          range.setStart(node, localStart);
          range.setEnd(node, localEnd);
        } catch (error) {
          return;
        }

        const selectedText = range.toString();

        // Apply the suggestion styling based on change type
        if (suggestion.change_type === 'delete') {
          const span = document.createElement('span');
          span.className = 'suggestion-delete';
          span.setAttribute('data-suggestion-id', suggestion.id.toString());
          span.setAttribute('data-suggestion-type', 'delete');
          span.setAttribute('data-original-text', selectedText);
          span.style.textDecoration = 'line-through';
          span.style.color = 'inherit';
          span.style.cursor = 'pointer';
          span.style.pointerEvents = 'auto'; // ✅ Ensure clickable in edit mode
          span.textContent = selectedText;

          range.deleteContents();
          range.insertNode(span);
        } else if (suggestion.change_type === 'replace') {
          let processedOriginalText = selectedText;
          const processedSuggestedText = suggestion.suggested_text;

          // check if both original and suggested end with the same punctuation
          const originalEndsWithPunctuation = /[.!?;:]$/.test(selectedText);
          const suggestedEndsWithPunctuation = /[.!?;:]$/.test(
            suggestion.suggested_text,
          );

          if (originalEndsWithPunctuation && suggestedEndsWithPunctuation) {
            const originalPunctuation = selectedText.match(/[.!?;:]$/)?.[0];
            const suggestedPunctuation =
              suggestion.suggested_text.match(/[.!?;:]$/)?.[0];

            // get the suggested punctuation
            if (originalPunctuation === suggestedPunctuation) {
              processedOriginalText = selectedText.slice(0, -1);
            }
          }

          const deleteSpan = document.createElement('span');
          deleteSpan.className = 'suggestion-replace';
          deleteSpan.setAttribute(
            'data-suggestion-id',
            suggestion.id.toString(),
          );
          deleteSpan.setAttribute('data-suggestion-type', 'replace');
          deleteSpan.setAttribute('data-original-text', processedOriginalText);
          deleteSpan.setAttribute(
            'data-suggested-text',
            processedSuggestedText,
          );
          deleteSpan.style.textDecoration = 'line-through';
          deleteSpan.style.color = 'inherit';
          deleteSpan.style.cursor = 'pointer';
          deleteSpan.style.pointerEvents = 'auto'; // ✅ Ensure clickable in edit mode
          deleteSpan.textContent = processedOriginalText;

          const suggestSpan = document.createElement('span');
          suggestSpan.className = 'suggestion-text';
          suggestSpan.setAttribute(
            'data-suggestion-id',
            suggestion.id.toString(),
          );
          suggestSpan.setAttribute(
            'data-suggested-text',
            processedSuggestedText,
          );
          suggestSpan.style.color = '#E05044';
          suggestSpan.style.fontWeight = '500';
          suggestSpan.style.cursor = 'pointer';
          suggestSpan.style.pointerEvents = 'auto'; // ✅ Ensure clickable in edit mode
          suggestSpan.textContent = ` ${processedSuggestedText}`;

          range.deleteContents();
          range.insertNode(suggestSpan);
          range.insertNode(deleteSpan);
        }
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [
    isShowingSuggestions,
    smartSuggestions,
    containerRef,
    editor,
    worknoteId,
  ]);

  // Clean up DOM when suggestions are hidden OR cleared (Cancel/Save)
  useEffect(() => {
    // ✅ CRITICAL FIX: Clean up when isShowingSuggestions becomes false
    // This handles both hide button AND cancel/save scenarios
    if (!isShowingSuggestions) {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      // Remove all suggestion highlighting and revert to original text
      const allSuggestionSpans = editorElement.querySelectorAll(
        '[data-suggestion-id]',
      );

      // Only proceed if there are actual suggestion spans to clean up
      if (allSuggestionSpans.length === 0) return;

      allSuggestionSpans.forEach((span) => {
        const spanElement = span as HTMLElement;
        const textContent = spanElement.textContent || '';

        // For delete/replace - restore original text
        if (
          spanElement.classList.contains('suggestion-delete') ||
          spanElement.classList.contains('suggestion-replace')
        ) {
          const originalText =
            spanElement.getAttribute('data-original-text') || textContent;
          const textNode = document.createTextNode(originalText);
          spanElement.parentNode?.replaceChild(textNode, spanElement);
        }
        // For suggestion-text spans (colored suggestions) - remove them
        else if (spanElement.classList.contains('suggestion-text')) {
          spanElement.remove();
        }
        // For insert - remove the inserted text
        else if (spanElement.classList.contains('suggestion-insert')) {
          spanElement.remove();
        }
      });
    }
  }, [isShowingSuggestions, containerRef]);

  // Handle suggestion clicks
  useEffect(() => {
    if (!isShowingSuggestions || smartSuggestions.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      const handleSuggestionClick = (event: Event) => {
        const target = event.target as HTMLElement;
        if (
          target.classList.contains('suggestion-delete') ||
          target.classList.contains('suggestion-replace') ||
          target.classList.contains('suggestion-insert') ||
          target.classList.contains('suggestion-text')
        ) {
          event.preventDefault();
          event.stopPropagation();

          const suggestionId = target.getAttribute('data-suggestion-id');
          const suggestion = smartSuggestions.find(
            (s) => s.id.toString() === suggestionId,
          );
          if (!suggestion) return;

          showSuggestionPopover(target, suggestion);
        }
      };

      editorElement.addEventListener('click', handleSuggestionClick);

      const cleanup = () => {
        editorElement.removeEventListener('click', handleSuggestionClick);
      };
      return cleanup;
    }, 200);

    // eslint-disable-next-line consistent-return
    return () => {
      clearTimeout(timer);
    };
  }, [
    isShowingSuggestions,
    smartSuggestions,
    showSuggestionPopover,
    containerRef,
  ]);
};
