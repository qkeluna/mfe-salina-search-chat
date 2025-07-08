import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Input from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useEffect, useState, type ChangeEvent } from 'react';
import { useMutation, useQueryClient } from 'react-query';

const CreateProjectModal = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { createProject, updateProject } = projectHistoryService();

  const {
    isCreateProjectModalOpen,
    setIsCreateProjectModalOpen,
    selectedProject,
    setSelectedProject,
  } = useProjectStore([
    'isCreateProjectModalOpen',
    'setIsCreateProjectModalOpen',
    'selectedProject',
    'setSelectedProject',
  ]);

  const { mutate: createProjectMutation, isLoading: isCreatingProject } =
    useMutation(createProject);

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProject);

  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');

  const handleDisplayText = () => {
    if (selectedProject) {
      return {
        title: 'Edit Project',
        buttonText: 'Save',
      };
    }

    return {
      title: 'Create a project',
      buttonText: 'Create Project',
    };
  };

  const resetState = () => {
    setProjectName('');
    setProjectDescription('');
    setSelectedProject(null);
    setIsCreateProjectModalOpen(false);
  };

  const handleCreateProject = async () => {
    const params = {
      name: projectName,
      description: projectDescription,
      files: [],
      chat_room_ids: [],
    };

    createProjectMutation(params, {
      onSuccess: () => {
        queryClient.invalidateQueries('infinite_projects');
        resetState();
      },
      onError: (error: any) => {
        console.log(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
          duration: 3000,
        });
      },
    });
  };

  const handleEditProject = () => {
    if (!selectedProject) return;

    updateProjectMutation(
      {
        id: selectedProject.id,
        name: projectName,
        description: projectDescription,
      },
      {
        onSuccess: async () => {
          queryClient.invalidateQueries('infinite_projects');
          resetState();

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Project has been updated',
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
      },
    );
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setProjectName(e.target.value);
  };

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setProjectDescription(e.target.value);
  };

  useEffect(() => {
    if (isCreateProjectModalOpen && selectedProject) {
      setProjectName(selectedProject.name);
      setProjectDescription(selectedProject.description);
    }
  }, [selectedProject]);

  return (
    <Dialog
      open={isCreateProjectModalOpen}
      onOpenChange={() => {
        resetState();
      }}
    >
      <DialogContent className="border-stroke-card w-[60rem] p-6 max-w-[40rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-text-paragraph">
            {handleDisplayText().title}
          </DialogTitle>
        </DialogHeader>

        <div role="form" aria-label="Create project form">
          <div className="space-y-1">
            <label
              htmlFor="project-name-input"
              className="text-sm text-text-paragraph block font-medium"
            >
              What are you working on?
            </label>
            <Input
              id="project-name-input"
              name="project-name"
              placeholder="Name of your project"
              value={projectName}
              onChange={handleNameChange}
              disabled={isCreatingProject}
              className="bg-input-and-foreground-main focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2"
              aria-required="true"
            />
          </div>
          <div className="mt-4 space-y-2">
            <label
              htmlFor="project-description-input"
              className="text-sm text-text-paragraph block font-medium"
            >
              What are you trying to achieve?
            </label>
            <Textarea
              id="project-description-input"
              name="project-description"
              placeholder="Describe your project, goals, subject, etc..."
              value={projectDescription}
              onChange={handleDescriptionChange}
              disabled={isCreatingProject}
              className="min-h-[100px] bg-input-and-foreground-main focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2 resize-none scrollbar"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetState();
            }}
            className="bg-input-and-foreground-main border-stroke-main hover:bg-hover-main"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={() => {
              if (selectedProject) {
                handleEditProject();
              } else {
                handleCreateProject();
              }
            }}
            loading={isCreatingProject || isUpdateProjectLoading}
            disabled={
              !projectName.trim() ||
              isCreatingProject ||
              isUpdateProjectLoading ||
              (projectName.trim() === selectedProject?.name.trim() &&
                projectDescription.trim() === selectedProject?.description)
            }
            className="bg-[#E53535] text-white hover:bg-[#E53535]/90 disabled:bg-[#E53535]/50"
          >
            {handleDisplayText().buttonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectModal;
