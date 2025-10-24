/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useParams } from 'react-router-dom';
import SelectedFileModal from '../Projects/SelectedFileModal';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

interface FileObjectsCardProps {
  fileObjects: Array<{
    _id: string;
    file_name: string;
    file_type: string;
    file_size: number;
    status: string;
    progress_bar: number;
    date_created: string;
    date_updated: string;
    uploaded_by: string;
    is_default: boolean;
    worknote_id: string;
  }>;
  className?: string;
}

const SingleAttachmentCard = ({
  fileObjects,
  className,
}: FileObjectsCardProps) => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const queryClient = useQueryClient();
  const { noteId } = useParams();
  const { updateFilesNote, getNotes } = useNotes();
  const { setSelectedNote } = useNotesStore();
  const { mutateAsync: updateNoteFilesMutation } = useMutation(updateFilesNote);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  const handleFileClick = (fileObj: any) => {
    // Transform the file object to match the expected structure for SelectedFileModal
    const selectedItem = {
      ...fileObj,
      itemType: 'file' as const,
    };

    setModalConfig({
      modalOpen: true,
      modalChildren: <SelectedFileModal selectedItem={selectedItem} />,
      modalClass: 'w-[min(90%,43rem)] p-0 overflow-hidden',
    });
  };

  const handleDeleteFile = async (id: string) => {
    if (!id) return;

    try {
      setDeletingFileId(id);
      const payload = {
        id: noteId,
        action: 'remove',
        file_ids: [id],
      } as { id: string; action: string; file_ids: string[] };

      await updateNoteFilesMutation(payload);

      queryClient.invalidateQueries('all_notes');
      queryClient.invalidateQueries('folder_notes');

      if (noteId) {
        const updateNoteData = await getNotes({ _id: noteId });
        if (updateNoteData?.data && updateNoteData.data.length > 0) {
          setSelectedNote(updateNoteData.data[0]);
        }
      }
      toast({
        variant: 'success',
        title: toastLang.success,
        description: `Successfully deleted the note`,
        duration: 3000,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setDeletingFileId(null);
    }
  };

  const getFileLabel = (fileObj: any) => {
    if (fileObj.worknote_id != null) {
      return 'Worknote';
    }
    if (fileObj.file_type === 'pdf') {
      return 'Document';
    }
    return fileObj.file_type;
  };

  if (!fileObjects || fileObjects.length === 0) {
    return null;
  }

  return (
    <div className={cn('space-y-3', className)}>
      {fileObjects.map((fileObj, index) => (
        <CardHoverWrapper
          key={fileObj._id}
          className="group/file-card max-h-[100px] max-w-[450px] cursor-pointer overflow-hidden rounded-lg"
          onClick={() => handleFileClick(fileObj)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="hover:shadow-shadowSubtle flex w-full items-center rounded-lg bg-single-file p-4 transition-all duration-200"
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex min-w-0 flex-1 items-start justify-between gap-1">
                {/* File Icon and Info */}
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h4
                      className="text-text-primary truncate font-semibold"
                      title={fileObj.file_name}
                    >
                      {fileObj.file_name}
                    </h4>

                    <div className="text-text-secondary mt-1 flex items-center gap-2 text-sm">
                      <span className="text-sm">Click to open</span>
                      <span>•</span>
                      <span
                        className={
                          fileObj.worknote_id != null ||
                          fileObj.file_type === 'pdf'
                            ? ''
                            : 'uppercase'
                        }
                      >
                        {getFileLabel(fileObj)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  id={`trash-project-button-${fileObj._id}`}
                  variant="ghost"
                  className="flex size-4 items-end justify-end p-0 hover:bg-stroke-main"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(fileObj._id);
                  }}
                  loaderColor="text-icon-main"
                  disabled={deletingFileId === fileObj._id}
                >
                  <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                </Button>
              </TooltipWrapper>
            </div>
          </motion.div>
        </CardHoverWrapper>
      ))}
    </div>
  );
};

export default SingleAttachmentCard;
