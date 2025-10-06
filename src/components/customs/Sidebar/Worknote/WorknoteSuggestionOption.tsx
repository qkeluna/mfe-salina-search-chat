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
}

const WorknoteSuggestionOption: React.FC<WorknoteSuggestionOptionProps> = ({
  suggestion,
  onAccept,
  onReject,
}) => {
  const { toast } = useToast();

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

  return (
    <div className="w-80 space-y-3 rounded-lg border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      {/* Explanation */}
      <div className="rounded bg-red-50 px-3 py-2 text-sm dark:bg-blue-900/20">
        <span className="text-black dark:text-blue-300">
          {suggestion.explanation}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleAccept}
          className="h-8 flex-1 border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-900/20"
        >
          <div className="flex items-center justify-center">
            <CheckIcon className="mr-1 h-4 w-4 text-green-600 dark:text-green-400" />
            <span className="text-sm">Accept</span>
          </div>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleReject}
          className="h-8 flex-1 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
        >
          <div className="flex items-center justify-center">
            <XIcon className="mr-1 h-4 w-4 text-red-600 dark:text-red-400" />
            <span className="text-sm">Reject</span>
          </div>
        </Button>
      </div>
    </div>
  );
};

export default WorknoteSuggestionOption;
