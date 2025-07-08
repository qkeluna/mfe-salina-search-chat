import Button from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMainStore } from '@/zustand/stores/mainStore';
import Heading from '../Typography/Heading';

const ProjectInstructionsModal = () => {
  const { closeModal } = useMainStore(['closeModal']);

  return (
    <div className="flex flex-col p-4 gap-3">
      <Heading level={4} className="font-semibold">
        Set project instructions
      </Heading>

      <p className="text-text-paragraph text-xs">
        Provide Claude with relevant instructions and information for chats
        within Salina. This will work alongside user preferences and the
        selected style in a chat.
      </p>

      <Textarea
        id="project-instructions-input"
        placeholder="break down large tasks into smaller manageable task"
        className="w-full h-[240px] text-sm resize-none placeholder:text-placeholder-dark scrollbar"
        maxLength={1000}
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
          variant="default"
          size="sm"
          onClick={() => {}}
        >
          Save Instructions
        </Button>
      </div>
    </div>
  );
};

export default ProjectInstructionsModal;
