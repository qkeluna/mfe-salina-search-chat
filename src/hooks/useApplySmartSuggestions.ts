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
        // eslint-disable-next-line no-console
        console.error('Error reloading editor content:', error);
      }
    },
    [editor],
  );

  // Function to remove suggestion styling from DOM and restore original content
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
          // This is the strikethrough span - restore original text
          const originalText =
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

      // eslint-disable-next-line no-console
      console.log(`✅ Removed suggestion ${suggestionId} from DOM`);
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

      // Create popover container
      const popover = document.createElement('div');
      popover.className = 'suggestion-popover fixed z-50';

      // Get the editor container for better positioning context
      const editorContainer = containerRef.current;
      if (!editorContainer) return;

      // Position the popover relative to the clicked element
      const rect = target.getBoundingClientRect();
      let { left } = rect;
      let top = rect.bottom + 8;

      // Ensure popover stays within viewport bounds
      const popoverWidth = 320;
      const popoverHeight = 200;

      if (left + popoverWidth > window.innerWidth) {
        left = window.innerWidth - popoverWidth - 16;
      }

      if (top + popoverHeight > window.innerHeight) {
        top = rect.top - popoverHeight - 8;
      }

      left = Math.max(16, left);
      top = Math.max(16, top);

      popover.style.left = `${left}px`;
      popover.style.top = `${top}px`;

      // Create popover content
      const popoverContent = document.createElement('div');
      popover.appendChild(popoverContent);

      // Use React to render the popover content
      const root = ReactDOM.createRoot(popoverContent);
      root.render(
        React.createElement(WorknoteSuggestionOption, {
          suggestion,
          onAccept: (s) => {
            onAcceptSuggestion(s.id);
            popover.remove();
          },
          onReject: (s) => {
            // First remove the suggestion from DOM (restore original content)
            removeSuggestionFromDOM(s.id);
            // Then update the store to remove from suggestions array
            onRejectSuggestion(s.id);
            popover.remove();
          },
        }),
      );

      // Add to document
      document.body.appendChild(popover);

      // Close popover when clicking outside
      const handleOutsideClick = (event: Event) => {
        if (!popover.contains(event.target as Node)) {
          popover.remove();
          document.removeEventListener('click', handleOutsideClick);
        }
      };

      setTimeout(() => {
        document.addEventListener('click', handleOutsideClick);
      }, 0);
    },
    [
      containerRef,
      onAcceptSuggestion,
      onRejectSuggestion,
      reloadEditorContent,
      removeSuggestionFromDOM,
    ],
  );

  // Reload editor content when currentContent changes (after accept)
  // Note: Reject is handled directly in DOM via removeSuggestionFromDOM
  useEffect(() => {
    if (!isShowingSuggestions) return;

    const timer = setTimeout(async () => {
      await reloadEditorContent(currentContent);
    }, 150);

    return () => clearTimeout(timer);
  }, [currentContent, isShowingSuggestions, reloadEditorContent]);

  // Apply suggestions via DOM manipulation
  useEffect(() => {
    if (!isShowingSuggestions || smartSuggestions.length === 0) {
      return;
    }

    const timer = setTimeout(async () => {
      const editorElement = containerRef.current?.querySelector('.bn-editor');
      if (!editorElement) return;

      // Get markdown content from editor for position matching
      const markdownContent = await editor.blocksToMarkdownLossy(
        editor.document,
      );

      // eslint-disable-next-line no-console
      console.log('📝 Markdown content length:', markdownContent.length);
      // eslint-disable-next-line no-console
      console.log(
        '🔍 Processing',
        smartSuggestions.length,
        'smart suggestions',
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
      const pendingSuggestions = smartSuggestions.sort(
        (a, b) => (b.start_position ?? 0) - (a.start_position ?? 0),
      );

      // Apply each suggestion
      pendingSuggestions.forEach((suggestion) => {
        // eslint-disable-next-line no-console
        console.log(
          `\n🎯 Processing suggestion ${suggestion.id} (${suggestion.change_type}):`,
          {
            start: suggestion.start_position,
            end: suggestion.end_position,
            originalText: suggestion.original_text?.substring(0, 80),
            suggestedText:
              suggestion.change_type === 'replace'
                ? suggestion.suggested_text?.substring(0, 80)
                : undefined,
            insertedText:
              suggestion.change_type === 'insert'
                ? (suggestion as any).inserted_text?.substring(0, 80)
                : undefined,
            deletedText:
              suggestion.change_type === 'delete'
                ? (suggestion as any).deleted_text?.substring(0, 80)
                : undefined,
            insertionPosition:
              suggestion.change_type === 'insert'
                ? (suggestion as any).insertion_position
                : undefined,
          },
        );

        let startPos = suggestion.start_position;
        let endPos = suggestion.end_position;

        if (startPos === undefined || endPos === undefined) return;

        // Handle INSERT type differently
        if (suggestion.change_type === 'insert') {
          const insertedText = (suggestion as any).inserted_text || '';
          const insertionPos = (suggestion as any).insertion_position;

          // eslint-disable-next-line no-console
          console.log(`➕ [Suggestion ${suggestion.id}] INSERT:`, {
            insertedText,
            insertionPos,
            originalText: suggestion.original_text?.substring(0, 100),
          });

          if (suggestion.original_text && insertedText) {
            const textInEditor = suggestion.original_text
              .replace(
                new RegExp(
                  `\\s*${insertedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`,
                ),
                '',
              )
              .trim();

            const punctuationMatch = textInEditor.match(/[.!?,;:]$/);
            const endPunctuation = punctuationMatch ? punctuationMatch[0] : '';
            const textWithoutEndPunctuation = endPunctuation
              ? textInEditor.slice(0, -1)
              : textInEditor;

            let domIndex = domFullText.indexOf(textInEditor);

            if (domIndex === -1) {
              const normalizedTextInEditor = textInEditor
                .replace(/\s+/g, ' ')
                .trim();
              const normalizedDomText = domFullText.replace(/\s+/g, ' ');
              domIndex = normalizedDomText.indexOf(normalizedTextInEditor);
            }

            if (domIndex === -1) {
              // eslint-disable-next-line no-console
              console.warn(
                `❌ [Suggestion ${suggestion.id}] Could not find text in DOM:`,
                textInEditor.substring(0, 100),
              );
              return;
            }

            const domInsertPos = endPunctuation
              ? domIndex + textWithoutEndPunctuation.length
              : domIndex + textInEditor.length;

            // eslint-disable-next-line no-console
            console.log(
              `✅ [Suggestion ${suggestion.id}] Found insert position ${endPunctuation ? 'before punctuation' : 'at end'} (DOM ${domInsertPos})`,
            );

            for (const { start, end, node } of nodeMap) {
              if (domInsertPos >= start && domInsertPos <= end) {
                const localPos = domInsertPos - start;

                if (endPunctuation) {
                  const punctuationRange = document.createRange();
                  punctuationRange.setStart(node, localPos);
                  punctuationRange.setEnd(node, localPos + 1);

                  const deleteSpan = document.createElement('span');
                  deleteSpan.className = 'suggestion-delete';
                  deleteSpan.setAttribute(
                    'data-suggestion-id',
                    suggestion.id.toString(),
                  );
                  deleteSpan.setAttribute(
                    'data-original-punctuation',
                    endPunctuation,
                  );
                  deleteSpan.style.textDecoration = 'line-through';
                  deleteSpan.style.color = 'inherit';
                  deleteSpan.style.cursor = 'pointer';
                  deleteSpan.textContent = endPunctuation;

                  punctuationRange.deleteContents();
                  punctuationRange.insertNode(deleteSpan);
                }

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
                if (endPunctuation) {
                  insertSpan.setAttribute(
                    'data-replaced-punctuation',
                    endPunctuation,
                  );
                }
                insertSpan.style.color = '#E05044';
                insertSpan.style.fontWeight = '500';
                insertSpan.style.cursor = 'pointer';
                insertSpan.textContent = ` ${insertedText}`;

                insertRange.insertNode(insertSpan);

                // eslint-disable-next-line no-console
                console.log(
                  `✅ [Suggestion ${suggestion.id}] INSERT span created successfully${endPunctuation ? ' (with punctuation replacement)' : ''}`,
                );
                break;
              }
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
          // eslint-disable-next-line no-console
          console.log(
            `🗑️ [Suggestion ${suggestion.id}] Using deleted_text:`,
            textToHighlight,
          );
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

        let domIndex = domFullText.indexOf(textToHighlight);

        if (domIndex === -1) {
          const normalizedTextToHighlight = textToHighlight
            .replace(/\s+/g, ' ')
            .trim();
          const normalizedDomText = domFullText.replace(/\s+/g, ' ');
          domIndex = normalizedDomText.indexOf(normalizedTextToHighlight);

          if (domIndex === -1) {
            if (suggestion.original_text) {
              domIndex = domFullText.indexOf(suggestion.original_text);

              if (domIndex === -1) {
                const normalizedOriginal = suggestion.original_text
                  .replace(/\s+/g, ' ')
                  .trim();
                domIndex = normalizedDomText.indexOf(normalizedOriginal);
              }
            }
          }
        }

        if (domIndex === -1) {
          // eslint-disable-next-line no-console
          console.warn(
            `❌ [Suggestion ${suggestion.id}] Could not find text in DOM:`,
            {
              textToHighlight: textToHighlight.substring(0, 100),
              originalText: suggestion.original_text?.substring(0, 100),
              startPos,
              endPos,
              changeType: suggestion.change_type,
            },
          );
          return;
        }

        // eslint-disable-next-line no-console
        console.log(
          `✅ [Suggestion ${suggestion.id}] Found at DOM position ${domIndex}`,
        );

        const domStartPos = domIndex;
        const domEndPos = domIndex + textToHighlight.length;

        for (const { start, end, node } of nodeMap) {
          if (domStartPos >= start && domStartPos < end) {
            const localStart = domStartPos - start;
            const localEnd = Math.min(
              domEndPos - start,
              node.textContent?.length || 0,
            );

            if (localEnd <= localStart) continue;

            const range = document.createRange();
            range.setStart(node, localStart);
            range.setEnd(node, localEnd);

            const selectedText = range.toString();

            if (suggestion.change_type === 'delete') {
              const span = document.createElement('span');
              span.className = 'suggestion-delete';
              span.setAttribute('data-suggestion-id', suggestion.id.toString());
              span.setAttribute('data-suggestion-type', 'delete');
              span.setAttribute('data-original-text', selectedText);
              span.style.textDecoration = 'line-through';
              span.style.color = 'inherit';
              span.style.cursor = 'pointer';
              span.textContent = selectedText;

              range.deleteContents();
              range.insertNode(span);
            } else if (suggestion.change_type === 'replace') {
              const deleteSpan = document.createElement('span');
              deleteSpan.className = 'suggestion-replace';
              deleteSpan.setAttribute(
                'data-suggestion-id',
                suggestion.id.toString(),
              );
              deleteSpan.setAttribute('data-suggestion-type', 'replace');
              deleteSpan.setAttribute('data-original-text', selectedText);
              deleteSpan.setAttribute(
                'data-suggested-text',
                suggestion.suggested_text,
              );
              deleteSpan.style.textDecoration = 'line-through';
              deleteSpan.style.color = 'inherit';
              deleteSpan.style.cursor = 'pointer';
              deleteSpan.textContent = selectedText;

              const suggestSpan = document.createElement('span');
              suggestSpan.className = 'suggestion-text';
              suggestSpan.setAttribute(
                'data-suggestion-id',
                suggestion.id.toString(),
              );
              suggestSpan.setAttribute(
                'data-suggested-text',
                suggestion.suggested_text,
              );
              suggestSpan.style.color = '#E05044';
              suggestSpan.style.fontWeight = '500';
              suggestSpan.style.cursor = 'pointer';
              suggestSpan.textContent = ` ${suggestion.suggested_text}`;

              range.deleteContents();
              range.insertNode(suggestSpan);
              range.insertNode(deleteSpan);
            }

            break;
          }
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
          if (!suggestion) {
            console.warn('Suggestion not found for ID:', suggestionId);
            return;
          }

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
