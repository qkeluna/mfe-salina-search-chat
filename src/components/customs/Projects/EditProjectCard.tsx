import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import Heading from '../Typography/Heading';

interface Props {
  projectId: string;
  projectTitle: any;
}

const EditCard = ({ projectId, projectTitle }: Props) => {
  const queryClient = useQueryClient();
  const { closeModal } = useMainStore(['closeModal']);

  const { updateProject } = projectHistoryService();

  const [name, setName] = useState(projectTitle);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProject);

  const handleEditProject = (project_id: string) => {
    if (name === projectTitle || name.trim() === '') return;

    updateProjectMutation(
      {
        id: project_id,
        name,
      },
      {
        onSuccess: async () => {
          queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Project has been renamed',
          });
          closeModal();
        },
        onError: (error: any) => {
          console.error(error);
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
          });
          closeModal();
        },
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isUpdateProjectLoading) {
      handleEditProject(projectId);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  }, []);

  return (
    <div className="flex flex-col py-4 px-5 gap-3">
      <Heading level={4} className="font-semibold">
        Edit
      </Heading>
      <Input
        id="edit-input-projectcard"
        onKeyDown={handleKeyDown}
        ref={inputRef}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full text-sm"
      />
      <div className="flex items-center justify-end gap-2 mt-2">
        <Button
          id="cancel-edit-button"
          variant="outline"
          size="sm"
          onClick={() => closeModal()}
        >
          Cancel
        </Button>
        <Button
          id="save-edit-button"
          disabled={
            isUpdateProjectLoading ||
            name === projectTitle ||
            name.trim() === ''
          }
          variant="default"
          size="sm"
          onClick={() => handleEditProject(projectId)}
          loading={isUpdateProjectLoading}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default EditCard;
