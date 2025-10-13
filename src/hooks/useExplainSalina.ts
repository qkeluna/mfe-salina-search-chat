import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';

interface UseExplainSalinaOptions {
  /**
   * CSS selector for identifying container elements that support text selection
   * Default: '[id^="single-closecaption-container-"], [id^="single-translated-closecaption-container-"]'
   */
  containerSelector?: string;
  /**
   * The content type being explained (used in the query)
   * Default: 'transcript'
   */
  contentType?: 'transcript' | 'close caption' | 'sentence';
  /**
   * Delay in milliseconds before showing the explain popover
   * Default: 300
   */
  popoverDelay?: number;
}

interface UseExplainSalinaReturn {
  // Text selection state
  selectedText: string;
  selectionRect: DOMRect | null;
  selectionContainer: Element | null;
  showExplainPopover: boolean;

  // Event handlers
  handleTextSelection: () => void;
  handleExplain: (text: string) => void;
  handleAskSalina: (text: string) => void;
  handleDirectQuery: (text: string) => void;
  handlePopoverClose: () => void;

  // Chat state
  isChatVisible: boolean;
  isBotTyping: boolean;

  // Cleanup
  cleanup: () => void;
}

/**
 * Custom hook for handling text selection and explain functionality across different transcript components
 *
 * This hook provides a unified interface for:
 * - Text selection detection within specific containers
 * - Explain popover management
 * - Ask Salina functionality
 * - Chat UI integration
 * - Direct query handling when chat is already visible
 *
 * @param options Configuration options for the hook
 * @returns Object with all necessary handlers and state for explain functionality
 */
export const useExplainSalina = (
  options: UseExplainSalinaOptions = {},
): UseExplainSalinaReturn => {
  const {
    containerSelector = '[id^="single-closecaption-container-"], [id^="single-translated-closecaption-container-"]',
    contentType = 'transcript',
    popoverDelay = 300,
  } = options;

  // Text selection state
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const [selectionContainer, setSelectionContainer] = useState<Element | null>(
    null,
  );
  const [showExplainPopover, setShowExplainPopover] = useState<boolean>(false);
  const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Get current route and params for chat state detection
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('rid') || searchParams.get('roomId');
  const fileId = searchParams.get('fileId');

  // Store hooks
  const {
    setShowChatroom,
    activeSidePannel,
    showChatroom,
    setActiveSidePannel,
  } = transcribeStore([
    'setShowChatroom',
    'activeSidePannel',
    'showChatroom',
    'setActiveSidePannel',
  ]);

  const { setDefaultQuery, isBotTyping } = useChatStore([
    'setDefaultQuery',
    'isBotTyping',
  ]);

  const { setQuery } = useChatroomStore();

  // Handle popover close - defined first to avoid circular dependencies
  const handlePopoverClose = useCallback(() => {
    // Clear any pending timeout
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }

    setSelectedText('');
    setSelectionRect(null);
    setSelectionContainer(null);
    setShowExplainPopover(false);

    // Clear the selection
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  }, []);

  // Handle text selection within specified containers
  const handleTextSelection = useCallback(() => {
    // Clear any existing timeout
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }

    // Hide the popover immediately while user is still selecting
    setShowExplainPopover(false);

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    const selectedTextContent = selection.toString().trim();
    if (!selectedTextContent) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    // Check if the selection is within a supported container
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const targetContainer = (
      container.nodeType === Node.TEXT_NODE
        ? container.parentElement
        : (container as Element)
    )?.closest(containerSelector);

    if (!targetContainer) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    // Get the bounding rect of the selection
    const rect = range.getBoundingClientRect();

    // Store the selection data immediately
    setSelectedText(selectedTextContent);
    setSelectionRect(rect);
    setSelectionContainer(targetContainer);

    // Delay showing the popover to ensure user has finished selecting
    selectionTimeoutRef.current = setTimeout(() => {
      setShowExplainPopover(true);
    }, popoverDelay);
  }, [containerSelector, popoverDelay]);

  // Handle explain action - opens chat and sets query
  const handleExplain = useCallback(
    (text: string) => {
      // Prevent new explain requests if bot is currently typing
      if (isBotTyping) {
        return;
      }

      // Trigger the chat UI to show - using both methods to ensure compatibility
      // For VideoTranscription route (uses activeSidePannel)
      // For explain functionality, we want to set chat as the only active panel
      // This replaces any currently active panels (video, notes, etc.) with just chat
      setActiveSidePannel(['chat']);

      // For Transcription route (uses showChatroom)
      setShowChatroom(true);

      // Clean the selected text by removing excessive whitespace and line breaks
      const cleanedText = text
        .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
        .trim(); // Remove leading/trailing whitespace

      // Create an explain query with the cleaned selected text formatted as a blockquote
      const explainQuery = `Please explain this text:\n\n> ${cleanedText}`;

      // Small delay to ensure UI state has settled before triggering the query
      // This prevents the defaultQuery effect from being interrupted by subsequent re-renders
      setTimeout(() => {
        // Set the default query in the chat store to trigger the API call
        setDefaultQuery({
          query: explainQuery,
          aiSearch: false, // Use file-based search since we're explaining content
        });
      }, 0);

      // Close the popover after handling the explain action
      handlePopoverClose();
    },
    [
      isBotTyping,
      setActiveSidePannel,
      setShowChatroom,
      setDefaultQuery,
      handlePopoverClose,
    ],
  );

  // Handle Ask Salina action - opens chat and sets query with different format
  const handleAskSalina = useCallback(
    (text: string) => {
      // Prevent new requests if bot is currently typing
      if (isBotTyping) {
        return;
      }

      // Clean the selected text by removing excessive whitespace and line breaks
      const cleanedText = text
        .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
        .trim(); // Remove leading/trailing whitespace

      // Check if chat is already visible
      const isChatCurrentlyVisible = pathname.includes('/transcriptions/')
        ? activeSidePannel.includes('chat')
        : showChatroom;

      // Create Ask Salina query with a different format
      const askSalinaQuery = `Ask Salina: ${cleanedText}`;

      if (isChatCurrentlyVisible) {
        // Chat is already open, just set the query directly
        setQuery(askSalinaQuery);
      } else {
        // Chat is not visible, so we need to open it
        // Set the query in the chatroom store
        setQuery(askSalinaQuery);

        // For Ask Salina functionality, we want to replace video with chat (same as Explain)
        // Remove video and set chat as the only active panel
        const newActivePanels = activeSidePannel.filter(
          (panel: string) => panel !== 'video',
        );
        if (!newActivePanels.includes('chat')) {
          newActivePanels.push('chat');
        }

        // Batch all state updates to prevent separate re-render cycles
        setActiveSidePannel(newActivePanels);
        setShowChatroom(true);

        // Trigger auto-send by updating URL params without navigation
        const currentSearchParams = new URLSearchParams(window.location.search);
        const currentFileId =
          currentSearchParams.get('fileId') ||
          currentSearchParams.get('fileID');
        const currentRid =
          currentSearchParams.get('rid') || currentSearchParams.get('roomId');

        if (currentRid) {
          // Add autoSend parameter to current URL without navigation
          const currentUrl = new URL(window.location.href);
          currentUrl.searchParams.set('autoSend', 'true');

          // Update URL without triggering navigation/reload
          window.history.replaceState({}, '', currentUrl.toString());

          // Manually trigger a custom event to notify the Chat component
          const autoSendEvent = new CustomEvent('triggerAutoSend', {
            detail: {
              query: askSalinaQuery,
              fileId: currentFileId || null,
              rid: currentRid,
              keepSidebarOpen: true,
            },
          });
          window.dispatchEvent(autoSendEvent);
        }
      }

      // Close the popover after handling the Ask Salina action
      handlePopoverClose();
    },
    [
      isBotTyping,
      pathname,
      activeSidePannel,
      showChatroom,
      setQuery,
      setActiveSidePannel,
      setShowChatroom,
      handlePopoverClose,
    ],
  );

  // Check if TranscriptChat UI is currently visible
  const isChatVisible = useMemo(() => {
    // For VideoTranscription route (includes closecaption, transcription paths under /transcriptions/)
    if (pathname.includes('/transcriptions/')) {
      return activeSidePannel.includes('chat');
    }
    // For Transcription route (/transcription), check showChatroom
    return showChatroom;
  }, [pathname, activeSidePannel, showChatroom]);

  // Handle direct query when chat is already visible
  const handleDirectQuery = useCallback(
    (text: string) => {
      // Prevent new explain requests if bot is currently typing
      if (isBotTyping) {
        return;
      }

      // For components that need chatRoomId and fileId validation
      if (contentType === 'close caption' && (!chatRoomId || !fileId)) {
        // Fallback to regular explain behavior if missing required params
        handleExplain(text);
        return;
      }

      // Clean the selected text by removing excessive whitespace and line breaks
      const cleanedText = text
        .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
        .trim(); // Remove leading/trailing whitespace

      // Create an explain query with the cleaned selected text formatted as a blockquote
      const explainQuery = `Explain the following text from the ${contentType}:\n\n> ${cleanedText}`;

      // Set the default query in the chat store to trigger the API call
      setDefaultQuery({
        query: explainQuery,
        aiSearch: false, // Use file-based search since we're explaining content
      });

      // Close the popover after handling the direct query
      handlePopoverClose();
    },
    [
      chatRoomId,
      fileId,
      setDefaultQuery,
      contentType,
      handleExplain,
      isBotTyping,
      handlePopoverClose,
    ],
  );

  // Cleanup function for timeouts
  const cleanup = useCallback(() => {
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }
  }, []);

  // Cleanup timeout on component unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    // State
    selectedText,
    selectionRect,
    selectionContainer,
    showExplainPopover,

    // Handlers
    handleTextSelection,
    handleExplain,
    handleAskSalina,
    handleDirectQuery,
    handlePopoverClose,

    // Chat state
    isChatVisible,
    isBotTyping,

    // Cleanup
    cleanup,
  };
};

export default useExplainSalina;
