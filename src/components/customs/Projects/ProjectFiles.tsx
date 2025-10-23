/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { IFolderFile } from '@/lib/typings/IBebotFolder';
import { INoteObject, IProject } from '@/lib/typings/IProject';
import { cn, computeDelay } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import BasicContentSkeleton from '../Skeletons/BasicContentSkeleton';
import { TooltipWrapper } from '../Wrappers';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import SelectedFileModal from './SelectedFileModal';

interface Props {
  selectedProject: IProject | undefined;
  inMasonry?: boolean;
}

// Unified item type for both files and notes
type ProjectItem =
  | (IFolderFile & { itemType: 'file' | 'worknote' })
  | (INoteObject & { itemType: 'note' });

const ProjectFiles = ({ selectedProject, inMasonry = false }: Props) => {
  const queryClient = useQueryClient();
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const { updateProjectFiles, updateProjectNotes } = projectHistoryService();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const {
    mutateAsync: updateProjectFilesMutation,
    isLoading: isUpdateFilesLoading,
  } = useMutation(updateProjectFiles);

  const {
    mutateAsync: updateProjectNotesMutation,
    isLoading: isUpdateNotesLoading,
  } = useMutation(updateProjectNotes);

  const isLoading = isUpdateFilesLoading || isUpdateNotesLoading;

  // Remove selected file and update the project
  const handleRemoveFile = async (fileId: string | undefined) => {
    if (!fileId || !selectedProject) return;

    setSelectedItemId(fileId);

    updateProjectFilesMutation(
      {
        id: selectedProject.id!,
        action: 'remove',
        file_ids: [fileId],
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'File has been removed from the project',
            duration: 3000,
          });
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
            duration: 3000,
          });
        },
        onSettled: () => {
          setRefetchSingleProject(false);
          setSelectedItemId(null);
        },
      },
    );
  };

  // Remove selected note and update the project
  const handleRemoveNote = async (noteId: string | undefined) => {
    if (!noteId || !selectedProject) return;

    setSelectedItemId(noteId);

    updateProjectNotesMutation(
      {
        id: selectedProject.id!,
        remove_notes: [noteId],
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Note has been removed from the project',
            duration: 3000,
          });
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
            duration: 3000,
          });
        },
        onSettled: () => {
          setRefetchSingleProject(false);
          setSelectedItemId(null);
        },
      },
    );
  };

  // Combine and sort files and notes by date_updated
  const combinedItems: ProjectItem[] = [
    ...(selectedProject?.file_objects?.map((file) => ({
      ...file,
      itemType: file.worknote_id ? ('worknote' as const) : ('file' as const),
    })) || []),
    ...(selectedProject?.note_objects?.map((note) => ({
      ...note,
      itemType: 'note' as const,
    })) || []),
  ].sort((a, b) => {
    const aDate = a.date_updated || a.date_created;
    const bDate = b.date_updated || b.date_created;
    if (!aDate || !bDate) return 0;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });

  const getFileTypeLabel = (itemType: string, fileType: string) => {
    if (
      !videoFiles.includes(fileType) &&
      itemType !== 'worknote' &&
      itemType !== 'note'
    ) {
      return 'Document';
    }

    if (videoFiles.includes(fileType)) {
      return fileType;
    }

    if (itemType === 'worknote') {
      return 'Worknote';
    }

    if (itemType === 'note') {
      return 'NOTE';
    }

    return '';
  };

  if (
    !selectedProject ||
    (!selectedProject.file_objects && !selectedProject.note_objects)
  )
    return (
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <BasicContentSkeleton
            key={`project-item-skeleton-${index}`}
            height={100}
          />
        ))}
      </div>
    );

  // Render individual cards for Masonry
  if (inMasonry) {
    return combinedItems.length > 0 ? (
      <AnimatePresence>
        {combinedItems.map((item, idx) => {
          const itemLabel =
            item.itemType === 'file' || item.itemType === 'worknote'
              ? (item as IFolderFile).file_type?.toUpperCase()
              : 'NOTE';

          return (
            <motion.div
              layout
              key={`project-item-${item._id}-${item.itemType}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  delay: computeDelay(idx),
                  duration: 0.42,
                  ease: 'easeOut',
                },
              }}
              exit={{ opacity: 0, y: -12 }}
            >
              <CardHoverWrapper
                className={cn(
                  'flex cursor-pointer flex-col gap-4 rounded-lg bg-input-and-foreground-main p-4 hover:bg-background-main',
                  selectedItemId === item._id && 'bg-background-main shadow-lg',
                )}
              >
                <div className="flex flex-col gap-1">
                  <p
                    className="truncate text-xs font-medium text-text-paragraph"
                    title={
                      item.itemType === 'file' || item.itemType === 'worknote'
                        ? (item as IFolderFile).file_name
                        : (item as INoteObject).title
                    }
                  >
                    {item.itemType === 'file' || item.itemType === 'worknote'
                      ? (item as IFolderFile).file_name
                      : (item as INoteObject).title}
                  </p>
                  <span className="text-xxs text-placeholder-dark">
                    {item.itemType === 'file' || item.itemType === 'worknote'
                      ? `${bytesToMB(Number((item as IFolderFile).file_size))}MB`
                      : `${(item as INoteObject).tags.length} tags`}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xxs text-text-paragraph">
                    {itemLabel}
                  </span>

                  <TooltipWrapper side="bottom" content="Delete">
                    <Button
                      id={`trash-project-button-${item._id}`}
                      variant="ghost"
                      className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          item.itemType === 'file' ||
                          item.itemType === 'worknote'
                        ) {
                          handleRemoveFile(item._id);
                        } else {
                          handleRemoveNote(item._id);
                        }
                      }}
                      disabled={isLoading && selectedItemId === item._id}
                      loading={isLoading && selectedItemId === item._id}
                      loaderColor="text-icon-main" // ✅ added for consistency
                    >
                      <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                    </Button>
                  </TooltipWrapper>
                </div>
              </CardHoverWrapper>
            </motion.div>
          );
        })}
      </AnimatePresence>
    ) : null;
  }

  return combinedItems.length > 0 ? (
    <AnimatePresence>
      <motion.div layout className="grid grid-cols-2 gap-4">
        {combinedItems.map((item, idx) => (
          <motion.div
            layout
            key={`project-item-${item._id}-${item.itemType}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                delay: computeDelay(idx),
                duration: 0.42,
                ease: 'easeOut',
              },
            }}
            exit={{ opacity: 0, y: -12 }}
          >
            <CardHoverWrapper
              className={cn(
                'flex h-[100px] cursor-pointer flex-col gap-4 rounded-lg bg-input-and-foreground-main p-4 hover:bg-background-main',
                selectedItemId === item._id && 'bg-background-main shadow-lg',
              )}
              onClick={() => {
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <SelectedFileModal selectedItem={item} />,
                  modalClass: 'w-[min(90%,43rem)] p-0 overflow-hidden',
                });
              }}
            >
              <div className="flex flex-col gap-1">
                <p
                  className="truncate text-xs font-medium text-text-paragraph"
                  title={
                    item.itemType === 'file' || item.itemType === 'worknote'
                      ? (item as IFolderFile).file_name
                      : (item as INoteObject).title
                  }
                >
                  {item.itemType === 'file' || item.itemType === 'worknote'
                    ? (item as IFolderFile).file_name
                    : (item as INoteObject).title || 'Untitled Note'}
                </p>
                <span className="min-h-[15px] text-xxs text-placeholder-dark">
                  {(item.itemType === 'file' || item.itemType === 'worknote') &&
                    `${bytesToMB(Number((item as IFolderFile).file_size))}MB`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xxs capitalize text-text-paragraph">
                  {getFileTypeLabel(
                    item.itemType,
                    (item as IFolderFile).file_type!,
                  )}
                </span>

                <TooltipWrapper side="bottom" content="Delete">
                  <Button
                    id={`trash-project-button-${item._id}`}
                    variant="ghost"
                    className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        item.itemType === 'file' ||
                        item.itemType === 'worknote'
                      ) {
                        handleRemoveFile(item._id);
                      } else {
                        handleRemoveNote(item._id);
                      }
                    }}
                    disabled={isLoading && selectedItemId === item._id}
                    loading={isLoading && selectedItemId === item._id}
                    loaderColor="text-icon-main"
                  >
                    <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                  </Button>
                </TooltipWrapper>
              </div>
            </CardHoverWrapper>
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
  ) : (
    <div className="flex w-full items-center justify-center">
      <EmptyDashboard type="files" />
    </div>
  );
};

export default ProjectFiles;
