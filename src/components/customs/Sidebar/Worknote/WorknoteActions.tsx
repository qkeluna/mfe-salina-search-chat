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
  useWorknoteVersions,
} from '@/hooks/useWorknote';
import { toastLang } from '@/lib/lang/toastLang';
import '@/styles/WorknoteSharedStyles.css';
import {
  useWorknoteEditStore,
  useWorknoteUI,
} from '@/zustand/stores/worknoteEdit';
import { ChevronDownIcon, Redo2, Undo2 } from 'lucide-react';
import { useEffect } from 'react';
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
  onEditStart: () => void;
  onCancel: () => void;
  onLoadVersion: (versionContent: string) => void;
  worknoteId: string;
  totalVersions?: number;
  onEditComplete?: () => void; // ✅ new callback to hide buttons after save
}

const WorkNoteActions = ({
  fileName = 'untitled.txt',
  onCopy,
  onDownload,
  onEnhance,
  onAdd,
  disabled = false,
  isEditing,
  onEditStart,
  onCancel,
  onLoadVersion,
  worknoteId,
  totalVersions = 1,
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
  } = useWorknoteEditStore();

  const updateSameVersion = useUpdateSameVersion();
  const updateNewVersion = useUpdateNewVersion();
  const restoreEditHistory = useRestoreWorknoteEditHistory();
  const { setWorknoteEditing } = useWorknoteUI();

  const editHistory = getEditHistory(worknoteId);

  const shouldFetchVersions = totalVersions > 1 && !!worknoteId;
  const { data: versionsResponse, isLoading: versionsLoading } =
    useWorknoteVersions(worknoteId, shouldFetchVersions);

  const currentVersionNumber = worknoteState?.currentVersionNumber || 1;

  // ✅ Debug: Log edit history status
  // eslint-disable-next-line no-console
  console.log('🔍 Edit History Status:', {
    worknoteId,
    currentVersionNumber,
    editHistoryLength: editHistory.length,
    editHistory,
    shouldShowHistoryIcon: editHistory.length > 0,
    worknoteState: worknoteState
      ? {
          currentVersionNumber: worknoteState.currentVersionNumber,
          hasEditHistory: worknoteState.editHistory?.length > 0,
          editHistoryCount: worknoteState.editHistory?.length || 0,
        }
      : null,
  });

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

  useEffect(() => {
    if (!worknoteState && versions.length > 0 && worknoteId) {
      const latestVersion = Math.max(...versions.map((v) => v.version_number));
      const latest = versions.find((v) => v.version_number === latestVersion);

      if (latest) {
        // ✅ FIX: Pass edit history when initializing latest version
        initializeWorknote(
          worknoteId,
          latest.content,
          latest.version_number,
          undefined, // Let initializeWorknote preserve existing title
          latest.edit_history || [], // Pass edit history from version
        );
        onLoadVersion(latest.content);
        selectVersion(worknoteId, latest.version_number, latest.content);
      }
    }
  }, [versions, worknoteId]);

  const hasContentChanged = worknoteState?.hasChanges || false;
  const content = worknoteState?.content || '';
  const isLoading = worknoteState?.isLoading || false;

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
    if (!hasContentChanged || !worknoteState || !worknoteId) {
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

    setLoading(worknoteId, true);

    try {
      if (createNewVersion) {
        // NEW: Use separate function for new version updates
        const updateResult = await updateNewVersion.mutateAsync({
          id: worknoteId,
          content: trimmedContent,
        });

        const newVersionNumber =
          updateResult.data?.current_version || versions.length + 1;
        selectVersion(worknoteId, newVersionNumber, trimmedContent);
        markSaved(worknoteId, newVersionNumber, trimmedContent);
        clearEditHistory(worknoteId); // Clear history for new version
        initializeWorknote(worknoteId, trimmedContent, newVersionNumber);
        onLoadVersion(trimmedContent);
        // FIXED: Removed refetchVersions() - cache invalidation handles this automatically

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
        };

        // Add to local history first
        addEditHistoryEntry(worknoteId, editEntry);

        // ✅ Get the updated edit history AFTER adding the entry
        const updatedEditHistory = getEditHistory(worknoteId);

        // eslint-disable-next-line no-console
        console.log('🔍 Before saving - Edit History:', {
          editHistoryLength: updatedEditHistory.length,
          editHistory: updatedEditHistory,
        });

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
        onLoadVersion(trimmedContent);

        // eslint-disable-next-line no-console
        console.log('🔍 After saving - Edit History:', {
          editHistoryLength: getEditHistory(worknoteId).length,
          editHistory: getEditHistory(worknoteId),
        });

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

    // eslint-disable-next-line no-console
    console.log('🔍 Switching to version:', {
      version_number: version.version_number,
      edit_history_length: version.edit_history?.length || 0,
      edit_history: version.edit_history,
    });

    selectVersion(worknoteId, version.version_number, version.content);
    // ✅ FIX: Pass edit history when switching versions
    initializeWorknote(
      worknoteId,
      version.content,
      version.version_number,
      worknoteState.title, // Preserve title
      version.edit_history || [], // ✅ Pass edit history for this version
    );
    onLoadVersion(version.content);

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

      // eslint-disable-next-line no-console
      console.log('✅ Restore edit history response:', response);

      toast({
        variant: 'success',
        title: 'Restored Successfully',
        description:
          response.data.message || 'Content restored to previous edit state',
      });

      setLoading(targetWorknoteId, false);
    } catch (error) {
      setLoading(targetWorknoteId, false);
      // eslint-disable-next-line no-console
      console.error('❌ Failed to restore edit history:', error);
      toast({
        variant: 'destructive',
        title: 'Restore Failed',
        description:
          'Could not restore to previous edit state. Please try again.',
      });
    }
  };

  // Handle selecting an edit to preview in the editor
  const handleSelectEdit = (editContent: string, editId: number) => {
    if (!worknoteId) return;
    // eslint-disable-next-line no-console
    console.log('🔍 Preview edit:', {
      editId,
      contentPreview: editContent.substring(0, 100),
    });
    // This will update the editor content to show the selected edit
    onLoadVersion(editContent);
  };

  const handleCancel = () => {
    if (!worknoteState) return;
    resetChanges(worknoteId);
    onCancel();
    // ✅ Update global editing state
    setWorknoteEditing(worknoteId, false);
  };

  return (
    <div className="flex w-full items-end gap-3">
      {isEditing ? (
        <div className="flex gap-2" data-editing-toolbar="worknote">
          {/* Undo button */}
          <TooltipWrapper content="Undo (Ctrl+Z)" side="top">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => document.execCommand('undo')}
              className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                hasContentChanged && !isLoading
                  ? 'opacity-100'
                  : 'cursor-not-allowed opacity-50'
              }`}
              disabled={!hasContentChanged || isLoading}
            >
              <Undo2 className="h-4 w-4" />
            </Button>
          </TooltipWrapper>

          {/* Redo button */}
          <TooltipWrapper content="Redo (Ctrl+Y)" side="top">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => document.execCommand('redo')}
              className={`flex h-8 w-8 items-center justify-center p-0 transition-opacity ${
                hasContentChanged && !isLoading
                  ? 'opacity-100'
                  : 'cursor-not-allowed opacity-50'
              }`}
              disabled={!hasContentChanged || isLoading}
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </TooltipWrapper>
          {/* Cancel button */}
          <Button
            size="sm"
            variant="outline"
            onClick={handleCancel}
            className="border border-gray-300 bg-gray-200 text-gray-800 transition-all hover:bg-gray-300 hover:shadow-md"
          >
            Cancel
          </Button>

          {/* Save split button */}
          <div
            className="relative flex items-center rounded-md shadow-sm"
            data-worknote-save-buttons
          >
            {/* Main Save action - Same Version */}
            <Button
              size="sm"
              className={`rounded-r-none border-r ${
                hasContentChanged && !isLoading
                  ? 'border-gray-600 bg-gray-900 text-white hover:border-gray-800 hover:bg-gray-800 hover:shadow-md'
                  : 'cursor-not-allowed border-gray-500 bg-gray-700 text-gray-200'
              }`}
              disabled={!hasContentChanged || isLoading}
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
                    hasContentChanged && !isLoading
                      ? 'border-gray-900 bg-gray-900 text-white hover:border-gray-800 hover:bg-gray-800 hover:shadow-md'
                      : 'cursor-not-allowed border-gray-700 bg-gray-700 text-gray-200'
                  }`}
                  disabled={!hasContentChanged || isLoading}
                >
                  <ChevronDownIcon className="h-4 w-4 text-white" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-47 hover:bg-gray-400"
              >
                <DropdownMenuItem
                  onClick={() => handleSave(true)}
                  className="cursor-default hover:bg-transparent focus:bg-transparent active:bg-transparent"
                >
                  Save as new version
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          {!versionsLoading &&
            totalVersions > 1 &&
            versions.length > 1 &&
            shouldFetchVersions && (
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
              disabled={disabled}
              onRestore={handleRestoreEditHistory}
              onSelectEdit={handleSelectEdit}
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
                format="pdf"
              />
            </TooltipWrapper>

            <WorknoteSmartSuggestion
              worknoteId={worknoteId}
              disabled={disabled}
              onEnhance={onEnhance}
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
