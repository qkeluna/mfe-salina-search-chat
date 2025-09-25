# Text Selection Explain Feature

## Overview
This feature allows users to select text within the Document markdown view and get an explanation via a convenient popover interface.

## Components Added

### 1. `useTextSelection` Hook (`src/hooks/useTextSelection.tsx`)
- Detects text selections within a specified container
- Provides selection data including selected text, range, and position
- Handles cleanup and clearing of selections

### 2. `ExplainPopover` Component (`src/components/customs/TextSelection/ExplainPopover.tsx`)
- Displays a popover with "Explain" button above selected text
- Positions itself dynamically based on selection bounds
- Provides close functionality

### 3. Integration in `DocumentMarkdown` Component
- Uses the text selection hook to monitor selections within the markdown container
- Shows the explain popover when text is selected
- Handles the explain action (currently shows a toast, ready for chat integration)

## How It Works

1. User selects text in the document markdown view
2. An "Explain" popover appears above the selected text
3. User clicks the "Explain" button
4. The system prepares an explanation query with the selected text
5. Currently shows a toast notification (ready for chat integration)

## Future Integration

The feature is designed to integrate with the existing chat functionality. To complete the integration:

1. Pass the `handleQuery` function from the Chat component to DocumentMarkdown
2. Uncomment and configure the chat integration code in `handleExplainSelection`
3. The explain query will be sent to the chat system automatically

## Usage

The feature is automatically active when viewing documents in the markdown tab. Simply:
1. Select any text in the document
2. Click the "💡 Explain" button in the popover
3. The explanation request will be processed

## Technical Details

- Uses native browser Selection API for text detection
- Positioned using fixed positioning with scroll compensation
- Integrates with existing UI components (Button, Toast)
- Follows the existing codebase patterns and styling
