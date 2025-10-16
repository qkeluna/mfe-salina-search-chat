import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import {
  WorknoteVersion as APIWorknoteVersion,
  EditHistoryEntry,
} from '@/dataServices/bebot/worknote';
import {
  useRestoreWorknoteEditHistory,
  useUpdateNewVersion,
  useUpdateSameVersion,
  useWorknote,
  useWorknoteVersions,
} from '@/hooks/useWorknote';
import { toastLang } from '@/lib/lang/toastLang';
import '@/styles/WorknoteSharedStyles.css';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { ChevronDownIcon, Redo2, Undo2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import WorkNoteAddToNote from './WorknoteAddToNote';
import WorknoteDownloadFile from './WorknoteDownloadFile';
import WorknoteHistoryVersion from './WorknoteHistoryVersion';
import WorknoteSmartSuggestion from './WorknoteSmartSuggestion';
import WorknoteVersion from './WorknoteVersion';

interface Version {
  version_number: number;
  label: string;
  content: string;
  created_at: string;
  edit_history?: EditHistoryEntry[]; // Add edit history to version interface
}

interface WorkNoteActionsProps {
  fileName?: string;
  onCopy?: () => void;
  onDownload?: () => void;
  onEnhance?: () => void;
  onAdd?: () => void;
  disabled?: boolean;
  isEditing: boolean;
  isSuggestionMode?: boolean; // ✅ New prop to distinguish suggestion mode
  onEditStart: () => void;
  onSuggestionModeStart?: () => void; // ✅ Handler for suggestion mode
  onCancel: () => void;
  onLoadVersion: (versionContent: string, versionNumber: number) => void;
  worknoteId: string;
  isGenerating?: boolean;
  onEditComplete?: () => void;
}

const WorkNoteActions = ({
  fileName = 'untitled.txt',
  onCopy,
  onDownload,
  onEnhance,
  onAdd,
  disabled = false,
  isEditing,
  isSuggestionMode = false, // ✅ receive suggestion mode state
  onEditStart,
  onSuggestionModeStart, // ✅ receive suggestion mode handler
  onCancel,
  onLoadVersion,
  worknoteId,
  isGenerating = false,
  onEditComplete, // ✅ receive callback
}: WorkNoteActionsProps) => {
  const { toast } = useToast();

  const worknoteState = useWorknoteEditStore((state) =>
    worknoteId ? state.worknotes[worknoteId] : undefined,
  );

  const {
    markSaved,
    setLoading,
    resetChanges,
    initializeWorknote,
    selectVersion,
    addEditHistoryEntry,
    getEditHistory,
    clearEditHistory,
    clearSuggestions,
    hideSuggestions,
    smartSuggestions,
    isShowingSuggestions,
    undoSuggestionAction,
    redoSuggestionAction,
    canUndoSuggestion,
    canRedoSuggestion,
    suggestionActionHistory,
  } = useWorknoteEditStore((state) => ({
    markSaved: state.markSaved,
    setLoading: state.setLoading,
    resetChanges: state.resetChanges,
    initializeWorknote: state.initializeWorknote,
    selectVersion: state.selectVersion,
    addEditHistoryEntry: state.addEditHistoryEntry,
    getEditHistory: state.getEditHistory,
    clearEditHistory: state.clearEditHistory,
    clearSuggestions: state.clearSuggestions,
    hideSuggestions: state.hideSuggestions,
    smartSuggestions: state.worknotes[worknoteId]?.smartSuggestions || [],
    isShowingSuggestions:
      state.worknotes[worknoteId]?.isShowingSuggestions || false,
    undoSuggestionAction: state.undoSuggestionAction,
    redoSuggestionAction: state.redoSuggestionAction,
    canUndoSuggestion: state.canUndoSuggestion,
    canRedoSuggestion: state.canRedoSuggestion,
    suggestionActionHistory:
      state.worknotes[worknoteId]?.suggestionActionHistory || [],
  }));

  const updateSameVersion = useUpdateSameVersion();
  const updateNewVersion = useUpdateNewVersion();
  const restoreEditHistory = useRestoreWorknoteEditHistory();
  const { setWorknoteEditing } = useWorknoteUI();

  // ✅ Fetch worknote data to get edit history from API
  const { data: worknoteResponse } = useWorknote(worknoteId, !!worknoteId);
  const worknoteData = worknoteResponse?.data;

  // ✅ Get edit history from Zustand (will be synced from API)
  const editHistory = getEditHistory(worknoteId);

  // ✅ Track the last known versions count to detect when new version is saved
  const lastVersionsCountRef = useRef<number>(0);
  // ✅ Track if this is the first mount to skip auto-selection on initial load
  const isInitialMountRef = useRef<boolean>(true);

  // ✅ FIX: Always fetch versions when worknoteId exists
  // This ensures immediate UI updates after saving new versions
  const shouldFetchVersions = !!worknoteId;
  const { data: versionsResponse, isLoading: versionsLoading } =
    useWorknoteVersions(worknoteId, shouldFetchVersions);

  const currentVersionNumber = worknoteState?.currentVersionNumber || 1;

  const apiVersions: APIWorknoteVersion[] = Array.isArray(versionsResponse)
    ? versionsResponse
    : [];
  const versions: Version[] = apiVersions.map((v) => ({
    version_number: v.version_number,
    label: `Version ${v.version_number}`,
    content: v.content || '',
    created_at: v.created_at,
    edit_history: v.edit_history || [], // Include edit history from API
  }));

  // ✅ Track if we're currently viewing an edit (to prevent useEffect interference)
  const isViewingEditRef = useRef(false);

  // ✅ Sync edit history from API to Zustand after refetch
  // BUT only when viewing the current version (not historical versions)
  useEffect(() => {
    if (worknoteData && worknoteId && worknoteState) {
      const apiEditHistory = worknoteData.edit_history || [];
      const currentEditHistory = editHistory;

      // ✅ NEW: Only sync if we're viewing the current version
      // Don't overwrite edit history when viewing historical versions
      const isViewingCurrentVersion =
        worknoteState.currentVersionNumber === worknoteData.current_version;

      if (!isViewingCurrentVersion) {
        // Don't sync - we're viewing a historical version
        // Edit history should come from the version's own edit_history field
        return;
      }

      // ✅ NEW: Don't sync when user is just viewing an edit
      // This prevents the icon from disappearing when browsing edit history
      if (isViewingEditRef.current) {
        return;
      }

      // Only update if API has different edit history
      const isDifferent =
        JSON.stringify(apiEditHistory) !== JSON.stringify(currentEditHistory);

      if (isDifferent) {
        initializeWorknote(
          worknoteId,
          worknoteState.content,
          worknoteState.currentVersionNumber,
          worknoteState.title,
          apiEditHistory, // ✅ Sync edit history from API
        );
      }
    }
  }, [
    worknoteData?.edit_history,
    worknoteData?.current_version,
    worknoteId,
    worknoteState?.currentVersionNumber,
  ]);

  // ✅ Auto-select latest version ONLY when a new version is created (versions count increases)
  useEffect(() => {
    if (versions.length > 0 && worknoteId && worknoteState) {
      // Skip auto-selection on initial mount
      if (isInitialMountRef.current) {
        lastVersionsCountRef.current = versions.length;
        isInitialMountRef.current = false;
        return;
      }

      const latestVersion = Math.max(...versions.map((v) => v.version_number));

      // Only auto-select if versions count increased (new version was saved)
      const versionsCountIncreased =
        versions.length > lastVersionsCountRef.current;

      if (versionsCountIncreased && currentVersionNumber !== latestVersion) {
        const latest = versions.find((v) => v.version_number === latestVersion);

        if (latest) {
          // ✅ Switch to latest version after save
          initializeWorknote(
            worknoteId,
            latest.content,
            latest.version_number,
            worknoteState.title, // Preserve existing title
            latest.edit_history || [], // Pass edit history from version
          );
          onLoadVersion(latest.content, latest.version_number);
          selectVersion(worknoteId, latest.version_number, latest.content);
        }
      }

      // Update the ref to current count
      lastVersionsCountRef.current = versions.length;
    }
  }, [versions, worknoteId, currentVersionNumber]);

  const hasContentChanged = worknoteState?.hasChanges || false;
  const content = worknoteState?.content || '';
  const isLoading = worknoteState?.isLoading || false;

  // ✅ Check if there are pending smart suggestions (accepted/rejected suggestions count as changes)
  const hasPendingSuggestions =
    isShowingSuggestions && smartSuggestions.length > 0;

  // ✅ Enable buttons if content changed OR there are pending suggestions
  const hasAnyChanges = hasContentChanged || hasPendingSuggestions;

  // ✅ Check if there are any suggestion actions (for enabling save button in suggestion mode)
  const hasSuggestionActions = suggestionActionHistory.length > 0;

  // ✅ Helper function to reject all remaining suggestions in DOM
  const rejectAllRemainingSuggestions = () => {
    const editorElement = document.querySelector('.bn-editor');
    if (!editorElement) return;

    // Find all suggestion spans that are still active
    const allSuggestionSpans = editorElement.querySelectorAll(
      '[data-suggestion-id]',
    );

    allSuggestionSpans.forEach((span) => {
      const spanElement = span as HTMLElement;

      // Handle DELETE suggestions - restore original text
      if (spanElement.classList.contains('suggestion-delete')) {
        const originalText =
          spanElement.getAttribute('data-original-text') ||
          spanElement.textContent ||
          '';
        const textNode = document.createTextNode(originalText);
        spanElement.parentNode?.replaceChild(textNode, spanElement);
      }
      // Handle REPLACE suggestions - restore original text
      else if (spanElement.classList.contains('suggestion-replace')) {
        const originalText =
          spanElement.getAttribute('data-original-text') ||
          spanElement.textContent ||
          '';
        const textNode = document.createTextNode(originalText);
        spanElement.parentNode?.replaceChild(textNode, spanElement);
      }
      // Handle suggested text spans - remove them
      else if (spanElement.classList.contains('suggestion-text')) {
        spanElement.remove();
      }
      // Handle INSERT suggestions - remove them
      else if (spanElement.classList.contains('suggestion-insert')) {
        spanElement.remove();
      }
    });
  };

  const handleCopy = () => {
    if (!worknoteState) return;
    try {
      const editorElement = document.querySelector('.bn-editor');
      if (!editorElement) return;

      const clone = editorElement.cloneNode(true) as HTMLElement;

      // Convert BlockNote structure to proper HTML lists that Google Docs recognizes
      const convertToProperLists = (element: HTMLElement) => {
        // Find all BlockNote list elements and convert them to proper HTML lists
        const listBlocks = element.querySelectorAll(
          '[data-content-type="bulletListItem"], [data-content-type="numberedListItem"]',
        );

        listBlocks.forEach((block) => {
          const isNumbered =
            block.getAttribute('data-content-type') === 'numberedListItem';
          const listType = isNumbered ? 'ol' : 'ul';

          // Find or create the parent list
          let parentList = block.previousElementSibling;
          if (!parentList || parentList.tagName.toLowerCase() !== listType) {
            parentList = document.createElement(listType);
            block.parentNode?.insertBefore(parentList, block);

            // Apply proper list styling
            if (isNumbered) {
              parentList.setAttribute(
                'style',
                'list-style-type: decimal; padding-left: 24px; margin-bottom: 12px;',
              );
            } else {
              parentList.setAttribute(
                'style',
                'list-style-type: disc; padding-left: 24px; margin-bottom: 12px;',
              );
            }
          }

          // Create proper li element
          const li = document.createElement('li');
          li.innerHTML = block.innerHTML;
          li.setAttribute(
            'style',
            'display: list-item; margin-bottom: 4px; line-height: 26px; font-size: 16px;',
          );

          parentList.appendChild(li);
          block.remove();
        });
      };

      // Apply the conversion
      convertToProperLists(clone);

      // Create a temporary container with proper styling
      const tempContainer = document.createElement('div');
      tempContainer.className =
        'worknote-shared blocknote-styled-markdown prose prose-sm dark:prose-invert';
      tempContainer.appendChild(clone);

      // Temporarily add to DOM to get computed styles with CSS applied
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.visibility = 'hidden';
      document.body.appendChild(tempContainer);

      // Get computed styles and apply them
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
      const styledElements: { element: HTMLElement; styles: string }[] = [];

      // Collect styles from all elements
      styledElements.push({
        element: clone,
        styles: Array.from(window.getComputedStyle(clone))
          .map(
            (prop) =>
              `${prop}:${window.getComputedStyle(clone).getPropertyValue(prop)};`,
          )
          .join(''),
      });

      while (walker.nextNode()) {
        const node = walker.currentNode as HTMLElement;
        const computed = window.getComputedStyle(node);
        styledElements.push({
          element: node,
          styles: Array.from(computed)
            .map((prop) => `${prop}:${computed.getPropertyValue(prop)};`)
            .join(''),
        });
      }

      // Clean up temporary container
      document.body.removeChild(tempContainer);

      // Apply collected styles to the clone
      styledElements.forEach(({ element, styles }) => {
        element.setAttribute('style', styles);

        // Ensure proper list styling for Google Docs compatibility
        const tagName = element.tagName.toLowerCase();
        if (tagName === 'ul') {
          element.style.setProperty('list-style-type', 'disc', 'important');
          element.style.setProperty('padding-left', '24px', 'important');
          element.style.setProperty('margin-left', '0', 'important');
          element.style.setProperty('margin-bottom', '12px', 'important');
        } else if (tagName === 'ol') {
          element.style.setProperty('list-style-type', 'decimal', 'important');
          element.style.setProperty('padding-left', '24px', 'important');
          element.style.setProperty('margin-left', '0', 'important');
          element.style.setProperty('margin-bottom', '12px', 'important');
        } else if (tagName === 'li') {
          element.style.setProperty('display', 'list-item', 'important');
          element.style.setProperty('list-style', 'inherit', 'important');
          element.style.setProperty('margin-bottom', '4px', 'important');
          element.style.setProperty('line-height', '26px', 'important');
          element.style.setProperty('font-size', '16px', 'important');
          element.style.setProperty('margin-left', '0', 'important');
        }
      });

      // Create clean HTML for clipboard
      const htmlContent = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">${clone.innerHTML}</div>`;

      navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([htmlContent], { type: 'text/html' }),
          'text/plain': new Blob([clone.innerText], { type: 'text/plain' }),
        }),
      ]);

      toast({
        variant: 'success',
        title: 'Copied!',
        description: 'Content copied with bullet points!',
      });
    } catch {
      toast({
        variant: 'destructive',
        title: 'Copy Failed',
        description: 'Could not copy content.',
      });
    }

    onCopy?.();
  };

  const handleSave = async (createNewVersion: boolean = false) => {
    if (!hasAnyChanges || !worknoteState || !worknoteId) {
      toast({
        variant: 'destructive',
        title: 'Nothing to Save',
        description: 'No changes detected or worknote not loaded.',
      });
      return;
    }

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      toast({
        variant: 'destructive',
        title: 'Empty Content',
        description: 'Cannot save empty content.',
      });
      return;
    }

    // ✅ Reject all remaining suggestions in DOM before save
    // This ensures only accepted changes are saved, unresolved suggestions revert to original
    rejectAllRemainingSuggestions();

    // Small delay to let BlockNote capture the DOM changes
    await new Promise<void>((resolve) => {
      setTimeout(() => resolve(), 100);
    });

    // Get the final content after rejecting remaining suggestions
    const editorElement = document.querySelector('.bn-editor');
    if (editorElement) {
      // Force BlockNote to update its content
      const updateEvent = new Event('input', { bubbles: true });
      editorElement.dispatchEvent(updateEvent);
    }

    // Clear suggestions UI state
    clearSuggestions(worknoteId);
    hideSuggestions(worknoteId);

    setLoading(worknoteId, true);

    try {
      if (createNewVersion) {
        // NEW: Use separate function for new version updates
        const updateResult = await updateNewVersion.mutateAsync({
          id: worknoteId,
          content: trimmedContent,
        });

        // ✅ Calculate new version number (should be current max + 1)
        const currentMaxVersion =
          versions.length > 0
            ? Math.max(...versions.map((v) => v.version_number))
            : 0;
        const newVersionNumber =
          updateResult.data?.current_version || currentMaxVersion + 1;

        // ✅ Immediately update to the new version
        selectVersion(worknoteId, newVersionNumber, trimmedContent);
        markSaved(worknoteId, newVersionNumber, trimmedContent);
        clearEditHistory(worknoteId); // Clear history for new version
        initializeWorknote(
          worknoteId,
          trimmedContent,
          newVersionNumber,
          worknoteState.title, // Preserve title
        );
        onLoadVersion(trimmedContent, newVersionNumber);

        toast({
          variant: 'success',
          title: toastLang.success,
          description: `Worknote updated and saved as Version ${newVersionNumber}`,
        });
      } else {
        // NEW: Use separate function for same version updates with edit history
        const editEntry = {
          type: 'content_update' as const,
          summary: 'Content updated',
          previous_content: worknoteState.lastSavedContent,
          new_content: trimmedContent,
          version_number: worknoteState.currentVersionNumber,
        };

        // Add to local history first
        addEditHistoryEntry(worknoteId, editEntry);

        // ✅ Get the updated edit history AFTER adding the entry
        const updatedEditHistory = getEditHistory(worknoteId);

        await updateSameVersion.mutateAsync({
          id: worknoteId,
          content: trimmedContent,
          new_edit_entry: editEntry,
        });

        markSaved(
          worknoteId,
          worknoteState.currentVersionNumber,
          trimmedContent,
        );

        // ✅ FIX: Preserve edit history by passing it to initializeWorknote
        initializeWorknote(
          worknoteId,
          trimmedContent,
          worknoteState.currentVersionNumber,
          worknoteState.title, // ✅ Also preserve title
          updatedEditHistory, // ✅ Pass the updated edit history
        );
        onLoadVersion(trimmedContent, worknoteState.currentVersionNumber);

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Worknote updated with edit history preserved',
        });
      }

      onEditComplete?.();
      setWorknoteEditing(worknoteId, false);
    } catch (error) {
      setLoading(worknoteId, false);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Could not save worknote. Please try again.',
      });
    }
  };

  const handleSelectVersion = (version: Version) => {
    if (!worknoteState || !worknoteId) return;

    // selectVersion(worknoteId, version.version_number, version.content);
    // ✅ FIX: Pass edit history when switching versions
    initializeWorknote(
      worknoteId,
      version.content,
      version.version_number,
      worknoteState.title, // Preserve title
      version.edit_history || [], // ✅ Pass edit history for this version
    );
    onLoadVersion(version.content, version.version_number);

    toast({
      variant: 'success',
      title: 'Version Selected',
      description: `Now viewing ${version.label}. Make changes and save to create a new version.`,
    });
  };

  // Add restore function for edit history
  const handleRestoreEditHistory = async (
    targetWorknoteId: string,
    versionNumber: number,
    editId: number,
  ) => {
    try {
      setLoading(targetWorknoteId, true);

      const response = await restoreEditHistory.mutateAsync({
        worknote_id: targetWorknoteId,
        version_number: versionNumber,
        edit_id: editId,
      });

      // ✅ NEW: After restore, refetch worknote data to get updated edit history
      // This ensures the edit history icon reflects the new state
      // The useWorknote hook will automatically refetch and trigger the sync effect

      toast({
        variant: 'success',
        title: 'Restored Successfully',
        description:
          response.data.message || 'Content restored to previous edit state',
      });

      setLoading(targetWorknoteId, false);

      // ✅ The data will be automatically synced by the useEffect above
      // since we're on the current version after restore
    } catch (error) {
      setLoading(targetWorknoteId, false);
      toast({
        variant: 'destructive',
        title: 'Restore Failed',
        description:
          'Could not restore to previous edit state. Please try again.',
      });
    }
  };

  // Handle selecting an edit to view in the editor (like WorknoteVersion does)
  const handleSelectEdit = (editContent: string) => {
    if (!worknoteId || !worknoteState) return;

    // ✅ Set flag to prevent useEffect interference while viewing
    isViewingEditRef.current = true;

    // ✅ Use the editHistory from getEditHistory() instead of worknoteState
    // This ensures we have the most up-to-date edit history
    const currentEditHistory = getEditHistory(worknoteId);

    // ✅ Load the content directly into editor (like handleSelectVersion does)
    // Instead of just preview mode, actually initialize the worknote with this content
    initializeWorknote(
      worknoteId,
      editContent,
      worknoteState.currentVersionNumber, // Keep same version number
      worknoteState.title, // Preserve title
      currentEditHistory, // ✅ Use the fetched edit history, not from worknoteState
    );

    // Load into editor
    onLoadVersion(editContent, worknoteState.currentVersionNumber);

    // ✅ Clear the flag after a short delay to allow normal sync to resume
    setTimeout(() => {
      isViewingEditRef.current = false;
    }, 100);

    // Optional: Show a subtle indicator that this is a historical edit
    toast({
      variant: 'default',
      title: 'Edit History Loaded',
      description:
        'Viewing a previous edit. Click "Restore" to make it permanent.',
      duration: 2000,
    });
  };

  // ✅ NEW: Handlers for suggestion undo/redo
  // These update the store which triggers the editor to reload with the correct content
  const handleUndoSuggestion = () => {
    if (!worknoteId) return;

    // ✅ Undo in the store:
    // - Restores previousContent
    // - Re-adds the suggestion to smartSuggestions array
    // - Decrements suggestionHistoryIndex
    undoSuggestionAction(worknoteId);

    // The editor will automatically reload with the reverted content
    // and useApplySmartSuggestions will re-apply the suggestion styling
  };

  const handleRedoSuggestion = () => {
    if (!worknoteId) return;

    // ✅ Redo in the store:
    // - Re-applies the content change
    // - Removes the suggestion from smartSuggestions array
    // - Increments suggestionHistoryIndex
    redoSuggestionAction(worknoteId);

    // The editor will automatically reload with the updated content
  };

  const handleCancel = () => {
    if (!worknoteState) return;

    // ✅ Clear all smart suggestions and hide them
    clearSuggestions(worknoteId);
    hideSuggestions(worknoteId);

    // Reset content to last saved state
    resetChanges(worknoteId);

    // Reload the original content to remove DOM suggestions
    onLoadVersion(
      worknoteState.lastSavedContent,
      worknoteState.currentVersionNumber,
    );

    onCancel();
    // ✅ Update global editing state
    setWorknoteEditing(worknoteId, false);
  };

  return (
    <div className="flex w-full items-end gap-3">
      {isEditing ? (
        <div className="flex gap-2" data-editing-toolbar="worknote">
          {/* ✅ Show undo/redo - different behavior for suggestion vs full edit mode */}
          {isSuggestionMode ? (
            <>
              {/* Undo button - for suggestions */}
              <TooltipWrapper content="Undo Suggestion" side="top">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleUndoSuggestion}
                  className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                    canUndoSuggestion(worknoteId)
                      ? 'opacity-100'
                      : 'cursor-not-allowed opacity-50'
                  }`}
                  disabled={!canUndoSuggestion(worknoteId)}
                >
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipWrapper>

              {/* Redo button - for suggestions */}
              <TooltipWrapper content="Redo Suggestion" side="top">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleRedoSuggestion}
                  className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                    canRedoSuggestion(worknoteId)
                      ? 'opacity-100'
                      : 'cursor-not-allowed opacity-50'
                  }`}
                  disabled={!canRedoSuggestion(worknoteId)}
                >
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipWrapper>
            </>
          ) : (
            <>
              {/* Undo button - for full edit mode */}
              <TooltipWrapper content="Undo (Ctrl+Z)" side="top">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => document.execCommand('undo')}
                  className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                    hasAnyChanges && !isLoading
                      ? 'opacity-100'
                      : 'cursor-not-allowed opacity-50'
                  }`}
                  disabled={!hasAnyChanges || isLoading}
                >
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipWrapper>

              {/* Redo button - for full edit mode */}
              <TooltipWrapper content="Redo (Ctrl+Y)" side="top">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => document.execCommand('redo')}
                  className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                    hasAnyChanges && !isLoading
                      ? 'opacity-100'
                      : 'cursor-not-allowed opacity-50'
                  }`}
                  disabled={!hasAnyChanges || isLoading}
                >
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipWrapper>
            </>
          )}

          {/* Cancel button - always clickable */}
          <Button
            size="sm"
            variant="outline"
            onClick={handleCancel}
            className="border border-gray-300 bg-gray-200 text-gray-800 transition-all hover:bg-gray-300 hover:shadow-md"
          >
            Cancel
          </Button>

          {/* Save split button - conditional enable logic based on mode */}
          <div
            className="relative flex items-center rounded-md shadow-sm"
            data-worknote-save-buttons
          >
            {/* Main Save action - Same Version */}
            <Button
              size="sm"
              className={`rounded-r-none border-r ${
                (isSuggestionMode ? hasSuggestionActions : hasAnyChanges) &&
                !isLoading
                  ? 'border-gray-600 bg-gray-900 text-white hover:border-gray-800 hover:bg-gray-800 hover:shadow-md'
                  : 'cursor-not-allowed border-gray-500 bg-gray-700 text-gray-200'
              }`}
              disabled={
                (isSuggestionMode ? !hasSuggestionActions : !hasAnyChanges) ||
                isLoading
              }
              onClick={() => handleSave(false)} // Same version
            >
              {isLoading ? 'Saving...' : 'Save'}
            </Button>

            {/* Split dropdown toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className={`flex w-6 items-center justify-center rounded-l-none border-l ${
                    (isSuggestionMode ? hasSuggestionActions : hasAnyChanges) &&
                    !isLoading
                      ? 'border-gray-900 bg-gray-900 text-white hover:border-gray-800 hover:bg-gray-800 hover:shadow-md'
                      : 'cursor-not-allowed border-gray-700 bg-gray-700 text-gray-200'
                  }`}
                  disabled={
                    (isSuggestionMode
                      ? !hasSuggestionActions
                      : !hasAnyChanges) || isLoading
                  }
                >
                  <ChevronDownIcon className="h-4 w-4 text-white" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-47 hover:bg-hover-dropdown"
              >
                <DropdownMenuItem
                  onClick={() => handleSave(true)}
                  className="text-neutral-text cursor-default hover:bg-transparent focus:bg-transparent active:bg-transparent"
                >
                  Save as new version
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          {/* ✅ Show version dropdown when we have 2+ versions */}
          {!versionsLoading && versions.length > 1 && (
            <WorknoteVersion
              versions={versions}
              currentVersionNumber={currentVersionNumber}
              onSelectVersion={handleSelectVersion}
            />
          )}

          <div className="flex gap-0">
            {/* Edit History Dropdown - only show if there's edit history */}
            <WorknoteHistoryVersion
              worknoteId={worknoteId}
              editHistory={editHistory}
              currentVersionNumber={currentVersionNumber}
              currentContent={content}
              disabled={disabled || isGenerating}
              onRestore={handleRestoreEditHistory}
              onSelectEdit={handleSelectEdit}
              isGenerating={isGenerating}
            />

            <TooltipWrapper content="Copy" side="top">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="flex h-8 w-8 items-center justify-center p-0"
                disabled={disabled}
              >
                <Icon.Copy className="h-4 w-4" />
              </Button>
            </TooltipWrapper>

            <TooltipWrapper content="Edit" side="top">
              <Button
                variant="ghost"
                size="sm"
                onClick={onEditStart}
                className="flex h-8 w-8 items-center justify-center p-0"
                disabled={disabled}
              >
                <Icon.PencilOutlined className="h-4 w-4" />
              </Button>
            </TooltipWrapper>

            <TooltipWrapper content="Download" side="top">
              <WorknoteDownloadFile
                content={content}
                fileName={`${fileName} V${currentVersionNumber}`}
                onDownload={onDownload}
                disabled={disabled}
                worknoteId={worknoteId}
                // format="pdf"
              />
            </TooltipWrapper>

            <WorknoteSmartSuggestion
              worknoteId={worknoteId}
              disabled={disabled}
              onEnhance={onEnhance}
              onSuggestionModeStart={onSuggestionModeStart} // ✅ Pass from parent
            />
          </div>

          <TooltipWrapper content="Add to Note" side="top">
            <WorkNoteAddToNote
              onAdd={onAdd}
              disabled={disabled}
              worknoteId={worknoteId}
              currentVersionNumber={currentVersionNumber}
            />
          </TooltipWrapper>
        </div>
      )}
    </div>
  );
};

export default WorkNoteActions;
