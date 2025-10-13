/* eslint-disable array-callback-return */
import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useFileServices } from '@/dataServices/bebot/getFiles';
import {
  useAddWorknoteToFiles,
  useSelectedWorknote,
} from '@/hooks/useWorknote';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useEffect, useState } from 'react';

interface WorkNoteAddToNoteProps {
  onAdd?: () => void;
  disabled?: boolean;
  worknoteId: string;
  currentVersionNumber: number;
}

const WorkNoteAddToNote = ({
  onAdd,
  disabled = false,
  worknoteId,
  currentVersionNumber,
}: WorkNoteAddToNoteProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  const currentRoomId = useChatroomStore((state) => state.currentRoomId);

  const chatRoomId = currentRoomId;

  const { mutateAsync: addWorknoteToFiles, isLoading } =
    useAddWorknoteToFiles();
  const { worknoteData } = useSelectedWorknote();

  const { getFiles } = useFileServices();
  const [isWorknoteInFiles, setIsWorknoteInFiles] = useState(false);
  const [isVersionInFiles, setIsVersionInFiles] = useState(false);

  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  const fetchFiles = async () => {
    try {
      const filesData = await getFiles({
        page: 1,
        limit: 10,
      });
      return filesData;
    } catch (error) {
      console.error('Error fetching files:', error);
      return [];
    }
  };

  const getVersionNumber = (filename: string) => {
    const match = filename.match(/_v(\d+)/);
    return match ? match[1] : null;
  };

  const loadFiles = async () => {
    try {
      setIsLoadingFiles(true);
      const filesData = await fetchFiles();
      if (
        !filesData ||
        !('data' in filesData) ||
        !Array.isArray(filesData.data)
      )
        return;

      const worknoteInFiles = filesData.data.filter(
        (file: { worknote_id?: string | null }) =>
          file.worknote_id === worknoteId,
      );
      // length > 0 then it is in files
      const newValue = worknoteInFiles.length > 0;
      setIsWorknoteInFiles(newValue);

      // check if current worknote version is existing in files
      const hasMatchingVersion = worknoteInFiles.some((file) => {
        const version = Number(getVersionNumber(file.file_name));
        return version === currentVersionNumber;
      });
      setIsVersionInFiles(hasMatchingVersion);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [worknoteId, currentVersionNumber]);

  const handleButtonClick = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleConfirmAdd = async () => {
    try {
      if (!worknoteId) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No worknote selected',
        });
        return;
      }

      if (!chatRoomId) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No chat room selected',
        });
        return;
      }

      await addWorknoteToFiles({
        worknote_id: worknoteId,
        format: 'pdf', // Default format, could be made configurable
        version_number: currentVersionNumber,
        chat_room_id: chatRoomId,
      });

      toast({
        variant: 'success',
        title: 'Success',
        description: 'Worknote has been added to files',
      });

      // refresh to update UI
      await loadFiles();

      // Call the original onAdd callback if provided
      onAdd?.();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error adding worknote to files:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to add worknote to files',
      });
    }
  };
  const disableButtonFiles = isWorknoteInFiles && isVersionInFiles;

  return (
    <>
      <TooltipWrapper
        content="Add to Files"
        side="top"
        tooltipContentProps={{ sideOffset: 5 }}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={handleButtonClick}
          className="flex h-8 w-[36px] items-center justify-center bg-[rgb(var(--color-button-secondary))] p-0 hover:bg-[rgb(var(--color-button-secondary-hover))]"
          disabled={disabled || disableButtonFiles || isLoadingFiles}
        >
          <Icon.Plus className="h-4 w-4 text-white" />
        </Button>
      </TooltipWrapper>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[40rem] max-w-[40rem] border-none p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-text-paragraph">
              Add this Worknote to Files
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-sm text-text-paragraph">
              Title: {worknoteData?.title ?? 'Untitled'} [Version{' '}
              {currentVersionNumber ?? '1'}] <br />
              This will be stored as a reusable file and accessible across all
              modules.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleModalClose}
                className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
              >
                Cancel
              </Button>
              <Button
                loading={isLoading}
                variant="default"
                onClick={handleConfirmAdd}
                className="text-white hover:text-white"
                disabled={isLoading}
              >
                Add to Files
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WorkNoteAddToNote;
