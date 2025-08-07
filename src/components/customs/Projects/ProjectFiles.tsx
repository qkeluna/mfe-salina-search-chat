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
import { IProject } from '@/lib/typings/IProject';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import { TooltipWrapper } from '../Wrappers';
import SelectedFileModal from './SelectedFileModal';

interface Props {
  selectedProject: IProject;
  inMasonry?: boolean;
}

const ProjectFiles = ({ selectedProject, inMasonry = false }: Props) => {
  const queryClient = useQueryClient();
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const { updateProjectFiles } = projectHistoryService();
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProjectFiles);

  // Remove selected file and update the project
  const handleRemoveFile = async (fileId: string | undefined) => {
    if (!fileId) return;

    if (!selectedProject) return;

    setSelectedFileId(fileId);

    updateProjectMutation(
      {
        id: selectedProject.id!,
        remove_files: [fileId],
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
          setSelectedFileId(null);
        },
      },
    );
  };

  // Sort files by date_updated (newest first)
  const sortedFiles =
    selectedProject?.file_objects?.slice().sort((a, b) => {
      if (!a.date_updated || !b.date_updated) return 0;
      return (
        new Date(b.date_updated).getTime() - new Date(a.date_updated).getTime()
      );
    }) || [];

  // Render individual file cards for Masonry
  if (inMasonry) {
    return selectedProject && sortedFiles.length > 0
      ? sortedFiles.map((file) => (
          <div
            key={`project-file-${file._id}`}
            className={cn(
              'flex cursor-pointer flex-col gap-4 rounded-lg border border-stroke-main bg-input-and-foreground-main p-4 transition-all duration-300 hover:bg-background-main hover:shadow-lg',
              selectedFileId === file._id && 'bg-background-main shadow-lg',
            )}
          >
            <div className="flex flex-col gap-1">
              <p
                className="truncate text-xs font-medium text-text-paragraph"
                title={file.file_name}
              >
                {file.file_name}
              </p>
              <span className="text-xxs text-placeholder-dark">
                {bytesToMB(Number(file.file_size))}MB
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xxs text-text-paragraph">
                {file.file_type?.toUpperCase()}
              </span>

              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  id={`trash-project-button-${file._id}`}
                  variant="ghost"
                  className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile(file._id);
                  }}
                  disabled={
                    isUpdateProjectLoading && selectedFileId === file._id
                  }
                  loading={
                    isUpdateProjectLoading && selectedFileId === file._id
                  }
                >
                  <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                </Button>
              </TooltipWrapper>
            </div>
          </div>
        ))
      : null;
  }

  return selectedProject && sortedFiles.length > 0 ? (
    <div className="grid grid-cols-2 gap-4">
      {sortedFiles.map((file) => (
        <div
          key={`project-file-${file._id}`}
          className={cn(
            'flex h-[100px] cursor-pointer flex-col gap-4 rounded-lg border border-stroke-main bg-input-and-foreground-main p-4 transition-all duration-300 hover:bg-background-main hover:shadow-lg',
            selectedFileId === file._id && 'bg-background-main shadow-lg',
          )}
          onClick={() =>
            setModalConfig({
              modalOpen: true,
              modalChildren: <SelectedFileModal selectedFile={file} />,
              modalClass: 'w-[min(90%,43rem)] p-0 overflow-hidden',
            })
          }
        >
          <div className="flex flex-col gap-1">
            <p
              className="truncate text-xs font-medium text-text-paragraph"
              title={file.file_name}
            >
              {file.file_name}
            </p>
            <span className="text-xxs text-placeholder-dark">
              {bytesToMB(Number(file.file_size))}MB
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xxs text-text-paragraph">
              {file.file_type?.toUpperCase()}
            </span>

            <TooltipWrapper side="bottom" content="Delete">
              <Button
                id={`trash-project-button-${file._id}`}
                variant="ghost"
                className="flex size-4 items-center justify-center p-0 hover:bg-stroke-main"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile(file._id);
                }}
                disabled={isUpdateProjectLoading && selectedFileId === file._id}
                loading={isUpdateProjectLoading && selectedFileId === file._id}
                loaderColor="text-icon-main"
              >
                <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
              </Button>
            </TooltipWrapper>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="flex w-full items-center justify-center">
      <EmptyDashboard type="files" />
    </div>
  );
};

export default ProjectFiles;
