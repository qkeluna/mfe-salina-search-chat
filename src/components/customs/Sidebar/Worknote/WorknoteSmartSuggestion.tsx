import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { useSmartSuggestions } from '@/hooks/useWorknote';
import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface WorknoteSmartSuggestionProps {
  worknoteId: string;
  disabled?: boolean;
  onEnhance?: () => void;
  onEditStart?: () => void;
}

const WorknoteSmartSuggestion = ({
  worknoteId,
  disabled = false,
  onEnhance,
  onEditStart,
}: WorknoteSmartSuggestionProps) => {
  const { toast } = useToast();
  const [fetchEnabled, setFetchEnabled] = useState(false);
  const hasProcessedData = useRef(false);

  const {
    setSmartSuggestions,
    showSuggestions,
    hideSuggestions,
    isShowingSuggestions,
    setLoadingSmartSuggestions,
  } = useWorknoteEditStore((state) => ({
    setSmartSuggestions: state.setSmartSuggestions,
    showSuggestions: state.showSuggestions,
    hideSuggestions: state.hideSuggestions,
    isShowingSuggestions:
      state.worknotes[worknoteId]?.isShowingSuggestions || false,
    setLoadingSmartSuggestions: state.setLoadingSmartSuggestions,
  }));

  // Fetch smart suggestions when triggered
  const {
    data: suggestionsData,
    isLoading,
    error,
  } = useSmartSuggestions({ worknote_id: worknoteId }, fetchEnabled);

  // Update loading state when isLoading changes
  useEffect(() => {
    setLoadingSmartSuggestions(worknoteId, isLoading);
  }, [isLoading, worknoteId, setLoadingSmartSuggestions]);

  // Process suggestions when data arrives (only once per fetch)
  useEffect(() => {
    if (suggestionsData?.data?.smart_suggestions && !hasProcessedData.current) {
      setSmartSuggestions(worknoteId, suggestionsData.data.smart_suggestions);
      showSuggestions(worknoteId);
      hasProcessedData.current = true;
      setFetchEnabled(false); // Disable fetching after processing
      setLoadingSmartSuggestions(worknoteId, false); // Stop loading
    }
  }, [
    suggestionsData,
    worknoteId,
    setSmartSuggestions,
    showSuggestions,
    setLoadingSmartSuggestions,
  ]);

  // Handle error
  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Smart Suggestions Failed',
        description: 'Could not fetch smart suggestions. Please try again.',
      });
      setFetchEnabled(false);
      hasProcessedData.current = false;
      setLoadingSmartSuggestions(worknoteId, false); // Stop loading on error
    }
  }, [error, toast, worknoteId, setLoadingSmartSuggestions]);

  // Reset hasProcessedData when worknoteId changes
  useEffect(() => {
    hasProcessedData.current = false;
  }, [worknoteId]);

  const handleEnhanceClick = () => {
    if (!worknoteId) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No worknote selected.',
      });
      return;
    }

    // Prevent multiple fetches
    if (isLoading || fetchEnabled) {
      return;
    }

    onEditStart?.();
    // First trigger editing mode, then fetch suggestions
    onEnhance?.(); // This should trigger editing mode
    hasProcessedData.current = false; // Reset before fetching
    setFetchEnabled(true); // This will trigger the useSmartSuggestions hook
  };

  const handleHideSuggestions = () => {
    hideSuggestions(worknoteId);
  };

  return (
    <TooltipWrapper
      content={isShowingSuggestions ? 'Hide Suggestions' : 'Smart Suggestions'}
      side="top"
    >
      <Button
        variant={isShowingSuggestions ? 'default' : 'ghost'}
        size="sm"
        onClick={
          isShowingSuggestions ? handleHideSuggestions : handleEnhanceClick
        }
        className="flex h-8 w-8 items-center justify-center p-0"
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Icon.MagicWand className="h-4 w-4" />
        )}
      </Button>
    </TooltipWrapper>
  );
};

export default WorknoteSmartSuggestion;
