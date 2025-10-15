/* eslint-disable react/no-unescaped-entities */
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { SmartSuggestion } from '@/dataServices/bebot/worknote';
import { CheckIcon, XIcon } from 'lucide-react';
import React from 'react';

interface WorknoteSuggestionOptionProps {
  suggestion: SmartSuggestion;
  onAccept?: (suggestion: SmartSuggestion) => void;
  onReject?: (suggestion: SmartSuggestion) => void;
  onClose?: () => void; // New prop for closing without accept/reject
}

const WorknoteSuggestionOption: React.FC<WorknoteSuggestionOptionProps> = ({
  suggestion,
  onAccept,
  onReject,
  onClose,
}) => {
  const { toast } = useToast();

  // Helper function to format text with quotes highlighted
  const formatExplanation = (text: string) => {
    // Split by single quotes and process each part
    const parts = text.split(/'([^']+)'/g);

    return parts.map((part, index) => {
      // Create a stable key using part content hash and position
      const keyPrefix = index % 2 === 1 ? 'quoted' : 'text';
      const stableKey = `${keyPrefix}-${part.substring(0, 20)}-${index}`;

      // Odd indices are the quoted text (content between quotes)
      if (index % 2 === 1) {
        return (
          <span key={stableKey} style={{ color: '#E05044' }}>
            '{part}'
          </span>
        );
      }
      // Even indices are regular text
      return <span key={stableKey}>{part}</span>;
    });
  };

  const handleAccept = () => {
    onAccept?.(suggestion);
    toast({
      variant: 'success',
      title: 'Suggestion Applied',
      description: 'The suggestion has been applied to your worknote.',
    });
  };

  const handleReject = () => {
    onReject?.(suggestion);
    toast({
      variant: 'default',
      title: 'Suggestion Rejected',
      description: 'The suggestion has been dismissed.',
    });
  };

  const handleClose = () => {
    // Just close the popover without accepting or rejecting
    // The suggestion remains in the editor
    onClose?.();
  };

  return (
    <div className="w-[360px] space-y-3 rounded-lg border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold">Smart Suggestion</span>
        <button
          type="button"
          onClick={handleClose}
          className="flex h-6 w-6 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          aria-label="Close suggestion"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>
      {/* Explanation */}
      <div className="rounded py-2 text-sm">
        <span className="font-normal text-black dark:text-gray-400">
          {formatExplanation(suggestion.explanation)}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex w-full justify-end gap-2">
        <div className="flex w-[200px] justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleReject}
            className="h-8 flex-1 border-none bg-gray-50 hover:bg-gray-500"
          >
            <div className="flex items-center justify-center text-gray-700">
              <XIcon className="mr-1 h-4 w-4" />
              <span className="text-sm">Reject</span>
            </div>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleAccept}
            className="h-8 flex-1 border-none bg-[#E05044] hover:bg-[#E05044]/80"
          >
            <div className="flex items-center justify-center text-white">
              <CheckIcon className="mr-1 h-4 w-4" />
              <span className="text-sm">Accept</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WorknoteSuggestionOption;
