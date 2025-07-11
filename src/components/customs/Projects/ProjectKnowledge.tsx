/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { AnimatePresence, motion } from 'framer-motion';
import { InfoIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import Heading from '../Typography/Heading';
import { TooltipWrapper } from '../Wrappers';
import ProjectInstructionsModal from './ProjectInstructionsModal';

const ProjectKnowledge = () => {
  const queryClient = useQueryClient();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { selectedProject, setRefetchSingleProject } = useProjectStore([
    'selectedProject',
    'setRefetchSingleProject',
  ]);
  const { setAddMyFilesModalOpen } = useMyFilesStore();

  const { updateProject } = projectHistoryService();

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProject);

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return 'bg-[#32D291]';
    if (progress > 40 && progress <= 99) return 'bg-[#3090FB]';
    if (progress <= 40) return 'bg-[#0066FF]';
    return 'bg-[#0066FF]'; // Default color
  };

  // Remove selected file and update the project
  const handleRemoveFile = async (fileId: string | undefined) => {
    if (!fileId) return;

    if (!selectedProject) return;

    setSelectedFileId(fileId);

    const files = selectedProject.files.filter((file) => file !== fileId);

    updateProjectMutation(
      {
        id: selectedProject.id!,
        files,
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
          console.error(error);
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

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        className="flex flex-col space-y-4 p-4 min-w-0 w-full order-last"
        initial={{ opacity: 0, x: '100%' }}
        animate={{ opacity: 1, x: '0%' }}
        exit={{ opacity: 0, x: '100%' }}
        transition={{
          duration: 0.45,
          type: 'spring',
          ease: 'easeOut',
          delay: 0,
        }}
      >
        <div className="flex items-center justify-between">
          <Heading
            level={4}
            className="font-semibold text-base text-text-paragraph"
          >
            Project Knowledge
          </Heading>

          <Button
            id="add-files-button-projects"
            variant="default"
            className="py-1 px-2 rounded-lg text-white font-medium text-sm hover:text-white"
            icon={<PlusIcon width={16} height={16} className="text-white" />}
            onClick={() => {
              setAddMyFilesModalOpen(true);
            }}
          >
            Add Files
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              id="set-instructions-button-projects"
              variant="outline"
              className="py-1 px-2 rounded-lg bg-input-and-foreground-main text-text-paragraph font-medium text-sm hover:bg-input-and-foreground-main/60 hover:text-text-paragraph"
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <ProjectInstructionsModal />,
                  modalClass: 'w-[min(90%,39.2rem)] p-0 overflow',
                })
              }
            >
              Set project instructions
            </Button>

            <TooltipWrapper content="Set project instructions" side="bottom">
              <InfoIcon width={16} height={16} className="text-icon-main" />
            </TooltipWrapper>
          </div>

          <span className="text-text-paragraph text-xxs">Optional</span>
        </div>

        <div className="flex flex-col gap-2">
          <Progress
            value={selectedProject?.total_file_size || 0}
            className="relative w-full h-2"
            indicatorColor={getProgressBarColor(
              selectedProject?.total_file_size || 0,
            )}
          />
          <span className="text-text-paragraph text-xxs">
            Total file size:{' '}
            {bytesToMB(Number(selectedProject?.total_file_size))}MB
          </span>
        </div>

        {selectedProject && selectedProject.file_objects?.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {selectedProject.file_objects.map((file) => (
              <div
                key={`project-file-${file._id}`}
                className={cn(
                  'flex flex-col gap-4 p-4 cursor-pointer bg-input-and-foreground-main rounded-lg border border-stroke-main transition-all duration-300 hover:bg-background-main hover:shadow-lg',
                  selectedFileId === file._id && 'bg-background-main shadow-lg',
                )}
              >
                <div className="flex flex-col gap-1">
                  <p className="text-text-paragraph text-xs font-medium">
                    {file.file_name}
                  </p>
                  <span className="text-placeholder-dark text-xxs">
                    {bytesToMB(Number(file.file_size))}MB
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-paragraph text-xxs">
                    {file.file_type?.toUpperCase()}
                  </span>

                  <TooltipWrapper side="bottom" content="Delete">
                    <Button
                      id={`trash-project-button-${file._id}`}
                      variant="ghost"
                      className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                      onClick={() => handleRemoveFile(file._id)}
                      disabled={
                        isUpdateProjectLoading && selectedFileId === file._id
                      }
                      loading={
                        isUpdateProjectLoading && selectedFileId === file._id
                      }
                    >
                      <Icon.Trash className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                    </Button>
                  </TooltipWrapper>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center w-full">
            <EmptyDashboard type="files" />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default ProjectKnowledge;
