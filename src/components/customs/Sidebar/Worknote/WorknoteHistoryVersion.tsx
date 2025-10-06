import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditHistoryEntry } from '@/dataServices/bebot/worknote';
import { History } from 'lucide-react';
import { useState } from 'react';

interface WorknoteHistoryVersionProps {
  worknoteId: string;
  editHistory: EditHistoryEntry[];
  currentVersionNumber: number;
  currentContent: string; // Current content in the editor
  disabled?: boolean;
  onRestore: (
    worknoteId: string,
    versionNumber: number,
    editId: number,
  ) => void;
  onSelectEdit: (content: string, editId: number) => void; // New prop to preview edit
}

const WorknoteHistoryVersion = ({
  worknoteId,
  editHistory,
  currentVersionNumber,
  currentContent,
  disabled = false,
  onRestore,
  onSelectEdit,
}: WorknoteHistoryVersionProps) => {
  const [selectedEditId, setSelectedEditId] = useState<number | null>(null);

  if (editHistory.length === 0) {
    return null;
  }

  const handleRestore = (editId: number) => {
    onRestore(worknoteId, currentVersionNumber, editId);
  };

  const handleSelectEdit = (entry: EditHistoryEntry) => {
    setSelectedEditId(entry.edit_id);
    // Preview the content from this edit
    if (entry.new_content) {
      onSelectEdit(entry.new_content, entry.edit_id);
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

  // Sort edit history by timestamp (newest first)
  const sortedHistory = [...editHistory].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  // Get the latest entry (most recent)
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
      const editNum = summaryMatch[2];
      // Find the original edit entry to get its timestamp
      const originalEdit = editHistory.find(
        (e) => e.edit_id === parseInt(editNum, 10),
      );
      if (originalEdit) {
        const { date, time } = formatDateTime(originalEdit.timestamp);
        return `Restored from ${date} ${time}`;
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
    <DropdownMenu>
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
        className="max-h-96 w-80 overflow-y-auto"
      >
        {sortedHistory.map((entry) => {
          const { date, time } = formatDateTime(entry.timestamp);
          // The latest entry is always the first one (most recent timestamp)
          const isLatest = entry.edit_id === latestEntry?.edit_id;
          const isCurrent = isCurrentContent(entry);
          const isSelected = selectedEditId === entry.edit_id || isCurrent;
          const isRestoredEntry = isRestored(entry);
          // Show restored info text for all restored entries (including latest)
          const showRestoredInfo = isRestoredEntry;

          // Determine background color class
          let bgClass = '';
          if (isSelected && isLatest) {
            bgClass = 'bg-gray-500';
          } else if (isSelected) {
            bgClass = 'bg-gray-500';
          }

          return (
            <div
              key={entry.edit_id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectEdit(entry)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleSelectEdit(entry);
                }
              }}
              className={`cursor-pointer rounded-md border-b px-3 py-2 transition-colors last:border-b-0 hover:bg-card-button ${bgClass}`}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{date}</span>
                    {isLatest && (
                      <span className="rounded bg-red-500 px-2 py-0.5 text-xs font-medium text-text-paragraph">
                        Latest
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col text-xs text-gray-600">
                    <span>{time}</span>
                  </div>
                  {showRestoredInfo && (
                    <div className="text-xs text-gray-600">
                      {getRestoredFromInfo(entry)}
                    </div>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering the parent onClick
                    handleRestore(entry.edit_id);
                  }}
                  className="h-6 border-none text-xs shadow-none hover:shadow-md hover:shadow-blue-200 focus:outline-none focus:ring-0"
                >
                  Restore
                </Button>
              </div>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default WorknoteHistoryVersion;
