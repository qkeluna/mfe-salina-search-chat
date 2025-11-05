/* eslint-disable react/button-has-type */
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { EditHistoryEntry } from '@/dataServices/bebot/worknote';
import { formatDateAndTime } from '@/lib/utils';
import { CheckIcon, ChevronDownIcon, History } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Version {
  version_number: number; // use version_number instead of id
  label: string;
  content: string;
  created_at: string;
  edit_history?: EditHistoryEntry[]; // Add edit history to version
}

interface WorknoteVersionProps {
  versions: Version[];
  currentVersionNumber: number; // version_number of current
  onSelectVersion: (version: Version) => void; // pass full version object
}

const WorknoteVersion = ({
  versions,
  currentVersionNumber,
  onSelectVersion,
}: WorknoteVersionProps) => {
  const [open, setOpen] = useState(false);
  const [selectedVersionNumber, setSelectedVersionNumber] =
    useState(currentVersionNumber);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ✅ Keep local state in sync with prop changes (but don't override user clicks immediately)
  useEffect(() => {
    setSelectedVersionNumber(currentVersionNumber);
  }, [currentVersionNumber]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  if (versions.length < 2) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <TooltipWrapper content="Versions" side="top">
        <Button
          variant="ghost"
          size="sm"
          className="flex h-8 w-full items-center justify-between rounded-md border border-stroke-card px-2.5 text-sm"
          onClick={() => setOpen((prev) => !prev)}
        >
          <div className="flex items-center justify-center">
            <span>
              {(() => {
                const currentVersion = versions.find(
                  (v) => v.version_number === selectedVersionNumber,
                );
                // Show the selected version or fallback to the version number
                return (
                  currentVersion?.label || `Version ${selectedVersionNumber}`
                );
              })()}
            </span>
            <ChevronDownIcon className="ml-1 h-4 w-4 font-black" />
          </div>
        </Button>
      </TooltipWrapper>

      {open && (
        <div className="absolute right-0 z-50 mt-1 max-h-[16.6rem] w-52 space-y-1 overflow-auto rounded-md border bg-background-main p-1 shadow-md">
          {[...versions]
            // ✅ sort by version_number descending (latest first)
            .sort((a, b) => b.version_number - a.version_number)
            .map((v) => {
              const dateAndTime = formatDateAndTime(
                v.created_at,
                undefined,
                false,
                true,
              );

              return (
                <button
                  key={v.version_number}
                  onClick={() => {
                    setSelectedVersionNumber(v.version_number); // ✅ update local state
                    onSelectVersion(v); // ✅ notify parent
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-1 text-left text-sm hover:bg-message-bar-files ${
                    v.version_number === selectedVersionNumber
                      ? 'bg-message-bar-files'
                      : ''
                  }`}
                >
                  <div className="flex w-full flex-col">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span>{v.label}</span>
                        {/* Show edit history indicator if version has edits */}
                        {v.edit_history && v.edit_history.length > 0 && (
                          <div className="text-muted-foreground flex items-center gap-1 text-xs">
                            <History className="h-3 w-3" />
                            <span>{v.edit_history.length}</span>
                          </div>
                        )}
                      </div>
                      {v.version_number === selectedVersionNumber && (
                        <CheckIcon className="h-4 w-4" />
                      )}
                    </div>
                    {dateAndTime && (
                      <div className="text-[10px] text-placeholder-dark">
                        {dateAndTime.date}, {dateAndTime.time}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
};

export default WorknoteVersion;
