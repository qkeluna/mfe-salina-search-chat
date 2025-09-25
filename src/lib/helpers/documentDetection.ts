// Document Generation Detection Utility
// Detects when user requests document creation based on keywords

export interface DocumentDetectionResult {
  isDocumentRequest: boolean;
  requestType: string | null;
  documentType: string | null;
  fullMatch: string | null;
  confidence: number;
}

// FR-WC-001: Document creation request keywords
const REQUEST_KEYWORDS = [
  'create a',
  'create an',
  'write me a',
  'write me an',
  'draft a',
  'draft an',
  'make me a',
  'make me an',
  'generate a',
  'generate an',
  'build a',
  'build an',
  'develop a',
  'develop an',
] as const;

// FR-WC-002: Document type indicators
const DOCUMENT_TYPES = [
  'document',
  'report',
  'proposal',
  'plan',
  'strategy',
  'guide',
  'manual',
  'procedure',
  'policy',
  'contract',
  'agreement',
  'outline',
  'summary',
  'brief',
  'analysis',
  'study',
  'research',
  'presentation',
  'letter',
  'email',
  'memo',
  'article',
  'essay',
  'story',
  'script',
  'resume',
  'template',
] as const;

/**
 * Detects document generation requests in text
 * @param text - Input text to analyze
 * @returns DocumentDetectionResult with detection details
 */
export const detectDocumentRequest = (
  text: string,
): DocumentDetectionResult => {
  if (!text || typeof text !== 'string') {
    return {
      isDocumentRequest: false,
      requestType: null,
      documentType: null,
      fullMatch: null,
      confidence: 0,
    };
  }

  const normalizedText = text.toLowerCase().trim();

  // Check for request keyword + document type combinations
  // eslint-disable-next-line no-plusplus
  for (let i = 0; i < REQUEST_KEYWORDS.length; i++) {
    const requestKeyword = REQUEST_KEYWORDS[i];
    // eslint-disable-next-line no-plusplus
    for (let j = 0; j < DOCUMENT_TYPES.length; j++) {
      const docType = DOCUMENT_TYPES[j];
      const pattern = new RegExp(`\\b${requestKeyword}\\s+${docType}\\b`, 'i');
      const match = normalizedText.match(pattern);

      if (match) {
        return {
          isDocumentRequest: true,
          requestType: requestKeyword,
          documentType: docType,
          fullMatch: match[0],
          confidence: 1.0, // Exact match = high confidence
        };
      }
    }
  }

  // Check for partial matches (lower confidence)
  const hasRequestKeyword = REQUEST_KEYWORDS.some((keyword) =>
    normalizedText.includes(keyword.toLowerCase()),
  );

  const hasDocumentType = DOCUMENT_TYPES.some((docType) =>
    normalizedText.includes(docType.toLowerCase()),
  );

  if (hasRequestKeyword && hasDocumentType) {
    const foundRequest = REQUEST_KEYWORDS.find((keyword) =>
      normalizedText.includes(keyword.toLowerCase()),
    );
    const foundDocType = DOCUMENT_TYPES.find((docType) =>
      normalizedText.includes(docType.toLowerCase()),
    );

    return {
      isDocumentRequest: true,
      requestType: foundRequest || null,
      documentType: foundDocType || null,
      fullMatch: null,
      confidence: 0.7, // Partial match = medium confidence
    };
  }

  // Check for document generation without specific request patterns
  const generalDocumentPatterns = [
    /\b(create|make|generate|write|draft|build|develop)\b.*\b(document|file|paper|text)\b/i,
    /\bneed\s+(a|an)\s+(document|report|file|paper)\b/i,
    /\bhelp\s+me\s+(write|create|make)\b.*\b(document|report|file)\b/i,
  ];

  // eslint-disable-next-line no-plusplus
  for (let k = 0; k < generalDocumentPatterns.length; k++) {
    const pattern = generalDocumentPatterns[k];
    const match = normalizedText.match(pattern);
    if (match) {
      return {
        isDocumentRequest: true,
        requestType: 'general',
        documentType: 'document',
        fullMatch: match[0],
        confidence: 0.5, // Pattern match = lower confidence
      };
    }
  }

  return {
    isDocumentRequest: false,
    requestType: null,
    documentType: null,
    fullMatch: null,
    confidence: 0,
  };
};

/**
 * Detects if bot response contains generated document content
 * @param content - Bot response content to analyze
 * @returns boolean indicating if response contains generated document
 */
export const detectBotDocumentGeneration = (content: string): boolean => {
  if (!content || typeof content !== 'string') return false;

  // Check for document generation indicators in bot response
  const botDocumentIndicators = [
    /here'?s\s+(a|an|your)\s+(document|report|draft|outline|summary|proposal)/i,
    /i'?ve\s+(created|generated|drafted|written|made|built)\s+(a|an|your)\s+/i,
    /below\s+is\s+(a|an|the)\s+(document|report|draft|outline|summary)/i,
    /(created|generated|drafted)\s+(document|content|file|report)/i,
    /# .+\s*(document|report|proposal|plan|guide|manual)/i, // Markdown headers
    /## .+/i, // Multiple headers (likely a structured document)
  ];

  const hasDocumentIndicator = botDocumentIndicators.some((pattern) =>
    pattern.test(content),
  );

  // Check for structured content (multiple headers, lists, etc.)
  const hasMarkdownHeaders = (content.match(/^#{1,6}\s/gm) || []).length >= 2;
  const hasLists =
    /^\s*[-*+]\s/gm.test(content) || /^\s*\d+\.\s/gm.test(content);
  const hasStructuredContent = hasMarkdownHeaders && hasLists;

  // Check content length (longer content is more likely to be a document)
  const isLongContent = content.length > 300;

  return hasDocumentIndicator || (hasStructuredContent && isLongContent);
};

/**
 * Utility function to format document detection result for display
 * @param result - DocumentDetectionResult to format
 * @returns Formatted string for debugging/display
 */
export const formatDetectionResult = (
  result: DocumentDetectionResult,
): string => {
  if (!result.isDocumentRequest) {
    return 'No document request detected';
  }

  return `Document request detected: "${result.requestType}" + "${result.documentType}" (${Math.round(result.confidence * 100)}% confidence)`;
};
