import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { useSmartSuggestions } from '@/hooks/useWorknote';
import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import { useEffect, useRef, useState } from 'react';

interface WorknoteSmartSuggestionProps {
  worknoteId: string;
  disabled?: boolean;
  onEnhance?: () => void;
  onSuggestionModeStart?: () => void; // ✅ Use suggestion mode instead of full edit mode
}

const WorknoteSmartSuggestion = ({
  worknoteId,
  disabled = false,
  onEnhance,
  onSuggestionModeStart,
}: WorknoteSmartSuggestionProps) => {
  const { toast } = useToast();
  const [fetchEnabled, setFetchEnabled] = useState(false);
  const hasProcessedData = useRef(false);
  // ✅ Track if edit mode was already triggered to prevent re-triggering
  const hasTriggeredEditMode = useRef(false);

  const {
    setSmartSuggestions,
    showSuggestions,
    hideSuggestions,
    clearSuggestions,
    isShowingSuggestions,
    setLoadingSmartSuggestions,
    smartSuggestions,
  } = useWorknoteEditStore((state) => ({
    setSmartSuggestions: state.setSmartSuggestions,
    showSuggestions: state.showSuggestions,
    hideSuggestions: state.hideSuggestions,
    clearSuggestions: state.clearSuggestions,
    isShowingSuggestions:
      state.worknotes[worknoteId]?.isShowingSuggestions || false,
    setLoadingSmartSuggestions: state.setLoadingSmartSuggestions,
    smartSuggestions: state.worknotes[worknoteId]?.smartSuggestions || [],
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
    // ✅ CRITICAL FIX: Only process if fetchEnabled is true
    // This prevents re-processing when cancel/save clears suggestions
    if (
      suggestionsData?.data?.smart_suggestions &&
      !hasProcessedData.current &&
      fetchEnabled
    ) {
      setSmartSuggestions(worknoteId, suggestionsData.data.smart_suggestions);
      showSuggestions(worknoteId);
      hasProcessedData.current = true;
      setFetchEnabled(false); // Disable fetching after processing
      setLoadingSmartSuggestions(worknoteId, false); // Stop loading

      // ✅ Auto-trigger suggestion mode AFTER API response and suggestions are loaded
      // Suggestion mode shows save/cancel but keeps BlockNote read-only
      // Only trigger once per fetch to prevent re-triggering after cancel/save
      if (!hasTriggeredEditMode.current) {
        setTimeout(() => {
          onSuggestionModeStart?.();
          hasTriggeredEditMode.current = true;
        }, 200);
      }
    }
  }, [
    suggestionsData,
    worknoteId,
    setSmartSuggestions,
    showSuggestions,
    setLoadingSmartSuggestions,
    onSuggestionModeStart,
    fetchEnabled,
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
    hasTriggeredEditMode.current = false;
  }, [worknoteId]);

  // ✅ Reset flags when suggestions are cleared (from Cancel/Save)
  useEffect(() => {
    if (
      !isShowingSuggestions &&
      smartSuggestions.length === 0 &&
      !fetchEnabled
    ) {
      // When suggestions are hidden/cleared (both flags false AND array empty),
      // AND we're not currently fetching,
      // Reset BOTH flags to allow fresh API call on next click
      hasTriggeredEditMode.current = false; // ✅ Allow suggestion mode to trigger again
      hasProcessedData.current = false; // ✅ Allow processing new data
    }
  }, [isShowingSuggestions, smartSuggestions.length, fetchEnabled]);

  const handleEnhanceClick = () => {
    if (!worknoteId) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No worknote selected.',
      });
      return;
    }

    // ✅ Always allow re-triggering to fetch new suggestions
    // Clear existing suggestions first to show loader
    clearSuggestions(worknoteId);
    hideSuggestions(worknoteId);

    // ✅ Reset all flags to allow fresh API call and processing
    hasTriggeredEditMode.current = false;
    hasProcessedData.current = false;

    // ✅ Start loading immediately (shows loader)
    setLoadingSmartSuggestions(worknoteId, true);

    // ✅ Note: Suggestion mode will be triggered AFTER API responds (see useEffect above)
    onEnhance?.(); // Optional callback for parent component
    setFetchEnabled(true); // This will trigger the useSmartSuggestions hook
  };

  const handleHideSuggestions = () => {
    // ✅ Hide suggestions in UI (button toggles off)
    hideSuggestions(worknoteId);

    // ✅ Reset the edit mode trigger flag to prevent re-triggering
    hasTriggeredEditMode.current = true; // Mark as already triggered

    // ✅ NOTE: Suggestions remain in state but are just hidden
    // They will be visible again if user clicks the button
    // Actual clearing happens on Cancel or Save in WorknoteActions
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
        disabled={disabled}
      >
        <Icon.MagicWand className="h-4 w-4" />
      </Button>
    </TooltipWrapper>
  );
};

export default WorknoteSmartSuggestion;
