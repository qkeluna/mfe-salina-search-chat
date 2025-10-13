import Button from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { errorLang } from '@/lib/lang/errorLang';
import { projectLang } from '@/lib/lang/projectLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { ChangeEvent, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import Heading from '../Typography/Heading';

const ProjectInstructionsModal = () => {
  const queryClient = useQueryClient();

  const { closeModal } = useMainStore(['closeModal']);
  const { selectedProject, setRefetchSingleProject } = useProjectStore([
    'selectedProject',
    'setRefetchSingleProject',
  ]);

  const { updateProject } = projectHistoryService();

  const [instructions, setInstructions] = useState(
    selectedProject?.project_instructions || '',
  );

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProject);

  const handleInstructionsChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInstructions(e.target.value);
  };

  // Update project instructions and close modal after successful update
  const handleUpdateInstructions = async () => {
    if (!selectedProject) return;

    updateProjectMutation(
      {
        id: selectedProject.id,
        project_instructions: instructions,
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Project instructions have been updated',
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
          closeModal();
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <Heading level={4} className="font-semibold">
        Set project instructions
      </Heading>

      <p className="text-sm text-text-paragraph">
        {projectLang.INSTRUCTION.DESCRIPTION}
      </p>

      <Textarea
        id="project-instructions-input"
        placeholder={projectLang.INSTRUCTION.PLACEHOLDER}
        className="scrollbar h-[240px] w-full resize-none text-sm placeholder:text-placeholder-dark"
        maxLength={1000}
        value={instructions}
        onChange={handleInstructionsChange}
      />

      <div className="mt-2 flex items-center justify-end gap-2">
        <Button
          id="cancel-edit-button"
          variant="outline"
          size="sm"
          className="border-none bg-card-button text-sm font-medium hover:bg-hover-collection-card hover:text-text-paragraph"
          disabled={isUpdateProjectLoading}
          onClick={() => closeModal()}
        >
          Cancel
        </Button>
        <Button
          id="save-edit-button"
          variant="default"
          size="sm"
          className="text-sm font-medium"
          onClick={handleUpdateInstructions}
          disabled={isUpdateProjectLoading}
          loading={isUpdateProjectLoading}
        >
          Save Instructions
        </Button>
      </div>
    </div>
  );
};

export default ProjectInstructionsModal;
