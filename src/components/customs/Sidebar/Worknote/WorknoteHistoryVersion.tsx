import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditHistoryEntry } from '@/dataServices/bebot/worknote';
import { useWorknoteEditStore } from '@/zustand/stores/worknoteEdit';
import { History } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WorknoteHistoryVersionProps {
  worknoteId: string;
  editHistory: EditHistoryEntry[];
  currentVersionNumber: number;
  currentContent: string; // Current content in the editor
  disabled?: boolean;
  isGenerating?: boolean;
  onRestore: (
    worknoteId: string,
    versionNumber: number,
    editId: number,
  ) => void;
  // New prop to load edit content
}

const WorknoteHistoryVersion = ({
  worknoteId,
  editHistory,
  isGenerating = false,
  currentVersionNumber,
  currentContent,
  disabled = false,
  onRestore,
}: WorknoteHistoryVersionProps) => {
  const [selectedEditId, setSelectedEditId] = useState<number | null>(null);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [editToRestore, setEditToRestore] = useState<EditHistoryEntry | null>(
    null,
  );
  // ✅ Track if we're actively viewing an edit to prevent icon disappearing
  const [isViewingEdit, setIsViewingEdit] = useState(false);
  // ✅ Control dropdown open state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // ✅ Filter edit history to only show entries from current version
  const currentVersionEdits = editHistory.filter(
    (entry) => entry.version_number === currentVersionNumber,
  );

  // ✅ Reset isViewingEdit when version changes or when edit history becomes available again
  useEffect(() => {
    if (currentVersionEdits.length >= 2) {
      // Edit history is available, reset viewing state
      setIsViewingEdit(false);
    }
  }, [currentVersionNumber, currentVersionEdits.length]);

  // ✅ Hide edit history when generating/streaming or when there are less than 2 edits
  // BUT keep it visible if we're currently viewing an edit
  if (isGenerating || (currentVersionEdits.length < 2 && !isViewingEdit)) {
    return null;
  }

  const handleOpenRestoreModal = (entry: EditHistoryEntry) => {
    setEditToRestore(entry);
    setIsRestoreModalOpen(true);
  };

  const handleConfirmRestore = () => {
    if (editToRestore) {
      onRestore(worknoteId, currentVersionNumber, editToRestore.edit_id);
      setIsRestoreModalOpen(false);
      setEditToRestore(null);
      // ✅ Reset viewing state after restore
      setIsViewingEdit(false);
    }
  };

  const handleCancelRestore = () => {
    setIsRestoreModalOpen(false);
    setEditToRestore(null);
  };

  const handleSelectEdit = (entry: EditHistoryEntry) => {
    setSelectedEditId(entry.edit_id);
    // ✅ Mark that we're viewing an edit to keep icon visible
    setIsViewingEdit(true);

    // ✅ Load the edit content into preview mode
    // Try both possible content fields (new_content or content)
    const contentToPreview = entry.new_content || entry.content || '';

    if (contentToPreview && worknoteId) {
      const { setPreviewMode } = useWorknoteEditStore.getState();
      setPreviewMode(worknoteId, contentToPreview, entry.edit_id);
    }

    // ✅ Close dropdown after selecting an edit
    setIsDropdownOpen(false);
  };

  // Handle dropdown open/close
  const handleOpenChange = (open: boolean) => {
    setIsDropdownOpen(open);

    if (!open) {
      // Clear the selection highlighting
      setSelectedEditId(null);

      // Exit preview mode when dropdown closes
      if (worknoteId) {
        const { clearPreviewMode } = useWorknoteEditStore.getState();
        clearPreviewMode(worknoteId);
      }

      // Reset viewing state
      setIsViewingEdit(false);
    }
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const day = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    const dateStr = `${month} ${day}, ${year}`;

    // Format time without seconds (HH:MM AM/PM)
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours %= 12;
    hours = hours || 12; // the hour '0' should be '12'
    const minutesStr = minutes < 10 ? `0${minutes}` : minutes;
    const timeStr = `${hours}:${minutesStr} ${ampm}`;

    return { date: dateStr, time: timeStr };
  };

  // Sort current version edits by timestamp (newest first)
  const sortedHistory = [...currentVersionEdits].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  // Get the latest entry for current version (most recent edit in this version)
  const latestEntry = sortedHistory[0];

  // Check if an entry is restored (has "Restored" in summary)
  const isRestored = (entry: EditHistoryEntry) => {
    return entry.summary?.toLowerCase().includes('restored');
  };

  // Get the original timestamp from restored entry summary
  const getRestoredFromInfo = (entry: EditHistoryEntry) => {
    // For restored entries, show when they were restored from
    // Parse the summary to extract version and edit info if available
    const summaryMatch = entry.summary?.match(/version (\d+), edit (\d+)/);
    if (summaryMatch) {
      const versionNum = parseInt(summaryMatch[1], 10);
      const editNum = parseInt(summaryMatch[2], 10);
      // Find the original edit entry to get its timestamp
      const originalEdit = editHistory.find(
        (e) => e.edit_id === editNum && e.version_number === versionNum,
      );
      if (originalEdit) {
        const { date, time } = formatDateTime(originalEdit.timestamp);
        return `Restored from ${date}, ${time}`;
      }
    }
    // Fallback: use the restored entry's own timestamp
    const { date, time } = formatDateTime(entry.timestamp);
    return `Restored from ${date} ${time}`;
  };

  // Check if entry content matches current editor content
  const isCurrentContent = (entry: EditHistoryEntry) => {
    return entry.new_content?.trim() === currentContent?.trim();
  };

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={handleOpenChange}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="flex h-8 w-8 items-center justify-center p-0"
            disabled={disabled}
            title="Edit History"
          >
            <History className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-75 max-h-96 overflow-y-auto border-none shadow-none"
        >
          {sortedHistory.map((entry) => {
            const { date, time } = formatDateTime(entry.timestamp);
            // The latest entry is the most recent edit in current version
            const isLatest =
              entry.edit_id === latestEntry?.edit_id &&
              entry.version_number === latestEntry?.version_number;
            const isCurrent = isCurrentContent(entry);
            const isSelected = selectedEditId === entry.edit_id || isCurrent;
            const isRestoredEntry = isRestored(entry);
            // Show restored info text for all restored entries (including latest)
            const showRestoredInfo = isRestoredEntry;

            // Determine background color class
            let bgClass = '';
            if (isSelected && isLatest) {
              bgClass = 'bg-card-hover';
            } else if (isSelected) {
              bgClass = 'bg-card-hover';
            }

            return (
              <div
                key={`${entry.version_number}-${entry.edit_id}`}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectEdit(entry)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleSelectEdit(entry);
                  }
                }}
                className={`mb-1 cursor-pointer rounded-md px-3 py-2 transition-colors last:border-b-0 hover:bg-card-hover ${bgClass}`}
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        <span>{date}</span>
                      </span>
                      {isLatest && (
                        <span className="rounded bg-red-500 px-1 py-0.5 text-xs font-medium text-white">
                          Latest
                        </span>
                      )}
                    </div>
                    {showRestoredInfo && (
                      <div className="text-neutral-text text-xs">
                        {getRestoredFromInfo(entry)}
                      </div>
                    )}
                    <div className="text-neutral-text flex flex-col text-xs">
                      <span>{time}</span>
                    </div>
                  </div>
                  {!isLatest && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent triggering the parent onClick
                        handleOpenRestoreModal(entry);
                      }}
                      className="text-neutral-text text-xs"
                    >
                      Restore
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Restore Confirmation Modal */}
      <Dialog open={isRestoreModalOpen} onOpenChange={setIsRestoreModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore Edit History</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this version? This will replace
              your current content with the selected edit.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelRestore}>
              Cancel
            </Button>
            <Button onClick={handleConfirmRestore}>Confirm Restore</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WorknoteHistoryVersion;
