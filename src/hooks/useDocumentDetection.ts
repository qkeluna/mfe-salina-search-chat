// Document Detection Hook
// Manages document generation detection state and coordination between components

import {
  detectBotDocumentGeneration,
  detectDocumentRequest,
  DocumentDetectionResult,
} from '@/lib/helpers/documentDetection';
import { useCallback, useEffect, useState } from 'react';

interface DocumentGenerationEvent {
  id: string;
  type: 'user_request' | 'bot_generated';
  content: string;
  detectionResult: DocumentDetectionResult;
  timestamp: Date;
}

interface UseDocumentDetectionReturn {
  // State
  isDocumentDetected: boolean;
  currentDetection: DocumentDetectionResult | null;
  generationEvents: DocumentGenerationEvent[];
  shouldShowWorknoteCard: boolean;

  // Actions
  analyzeUserInput: (text: string) => DocumentDetectionResult;
  analyzeBotResponse: (content: string) => boolean;
  triggerWorknoteCard: (show: boolean) => void;
  clearDetection: () => void;

  // Event management
  addGenerationEvent: (
    event: Omit<DocumentGenerationEvent, 'id' | 'timestamp'>,
  ) => void;
  getLatestEvent: () => DocumentGenerationEvent | null;
}

let globalEventCounter = 0;

export const useDocumentDetection = (): UseDocumentDetectionReturn => {
  const [isDocumentDetected, setIsDocumentDetected] = useState(false);
  const [currentDetection, setCurrentDetection] =
    useState<DocumentDetectionResult | null>(null);
  const [generationEvents, setGenerationEvents] = useState<
    DocumentGenerationEvent[]
  >([]);
  const [shouldShowWorknoteCard, setShouldShowWorknoteCard] = useState(false);

  // Analyze user input for document requests
  const analyzeUserInput = useCallback(
    (text: string): DocumentDetectionResult => {
      const result = detectDocumentRequest(text);

      if (result.isDocumentRequest) {
        setIsDocumentDetected(true);
        setCurrentDetection(result);

        // Add to event history
        const event: DocumentGenerationEvent = {
          // eslint-disable-next-line no-plusplus
          id: `user_${globalEventCounter++}`,
          type: 'user_request',
          content: text,
          detectionResult: result,
          timestamp: new Date(),
        };

        setGenerationEvents((prev) => [...prev.slice(-9), event]); // Keep last 10 events

        // Console log for debugging
        // eslint-disable-next-line no-console
        console.log('📝 Document request detected:', {
          request: result.requestType,
          docType: result.documentType,
          confidence: result.confidence,
          text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        });
      }

      return result;
    },
    [],
  );

  // Analyze bot response for document generation
  const analyzeBotResponse = useCallback((content: string): boolean => {
    const isDocumentGenerated = detectBotDocumentGeneration(content);

    if (isDocumentGenerated) {
      // Extract document type from content (look for headers)
      const headerMatch = content.match(/^#\s+(.+?)(?:\n|$)/m);
      let documentType = 'document';

      if (headerMatch) {
        const title = headerMatch[1].toLowerCase();
        if (title.includes('plan')) documentType = 'plan';
        else if (title.includes('report')) documentType = 'report';
        else if (title.includes('proposal')) documentType = 'proposal';
        else if (title.includes('guide') || title.includes('manual'))
          documentType = 'guide';
        else if (title.includes('strategy')) documentType = 'strategy';
        else if (title.includes('policy')) documentType = 'policy';
        else if (title.includes('contract') || title.includes('agreement'))
          documentType = 'contract';
      }

      // Create a synthetic detection result for bot generation
      const syntheticResult: DocumentDetectionResult = {
        isDocumentRequest: true,
        requestType: 'bot_generated',
        documentType,
        fullMatch: null,
        confidence: 0.8,
      };

      setIsDocumentDetected(true);
      setCurrentDetection(syntheticResult);
      setShouldShowWorknoteCard(true);

      // Add to event history with the actual content
      const event: DocumentGenerationEvent = {
        // eslint-disable-next-line no-plusplus
        id: `bot_${globalEventCounter++}`,
        type: 'bot_generated',
        content,
        detectionResult: syntheticResult,
        timestamp: new Date(),
      };

      setGenerationEvents((prev) => [...prev.slice(-9), event]);

      // Note: Auto-creation is now handled directly by BotChat.tsx
      // No need to dispatch events since WorknoteDummyFileCard is rendered inline

      // Console log for debugging
      // eslint-disable-next-line no-console
      console.log('🤖 Bot document generation detected:', {
        contentLength: content.length,
        documentType,
        hasHeaders: /^#{1,6}\s/gm.test(content),
        contentPreview:
          content.substring(0, 150) + (content.length > 150 ? '...' : ''),
      });
    }

    return isDocumentGenerated;
  }, []);

  // Trigger worknote card visibility
  const triggerWorknoteCard = useCallback((show: boolean) => {
    setShouldShowWorknoteCard(show);
  }, []);

  // Clear detection state
  const clearDetection = useCallback(() => {
    setIsDocumentDetected(false);
    setCurrentDetection(null);
    setShouldShowWorknoteCard(false);
  }, []);

  // Add generation event
  const addGenerationEvent = useCallback(
    (event: Omit<DocumentGenerationEvent, 'id' | 'timestamp'>) => {
      const fullEvent: DocumentGenerationEvent = {
        ...event,
        // eslint-disable-next-line no-plusplus
        id: `manual_${globalEventCounter++}`,
        timestamp: new Date(),
      };

      setGenerationEvents((prev) => [...prev.slice(-9), fullEvent]);
    },
    [],
  );

  // Get latest event
  const getLatestEvent = useCallback((): DocumentGenerationEvent | null => {
    return generationEvents.length > 0
      ? generationEvents[generationEvents.length - 1]
      : null;
  }, [generationEvents]);

  // Auto-clear detection after 30 seconds of inactivity
  useEffect(() => {
    if (!isDocumentDetected) return;

    const timeout = setTimeout(() => {
      clearDetection();
    }, 30000); // 30 seconds

    // eslint-disable-next-line consistent-return
    return () => clearTimeout(timeout);
  }, [isDocumentDetected, clearDetection]);

  return {
    // State
    isDocumentDetected,
    currentDetection,
    generationEvents,
    shouldShowWorknoteCard,

    // Actions
    analyzeUserInput,
    analyzeBotResponse,
    triggerWorknoteCard,
    clearDetection,

    // Event management
    addGenerationEvent,
    getLatestEvent,
  };
};

// Global instance for cross-component communication
let globalDocumentDetection: ReturnType<typeof useDocumentDetection> | null =
  null;

export const getGlobalDocumentDetection = () => globalDocumentDetection;
export const setGlobalDocumentDetection = (
  instance: ReturnType<typeof useDocumentDetection>,
) => {
  globalDocumentDetection = instance;
};
