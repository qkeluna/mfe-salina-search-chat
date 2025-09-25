import Icon from '@/assets/icons/Icon';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';

interface WorkNoteAddToNoteProps {
  onAdd?: () => void;
  disabled?: boolean;
}

const WorkNoteAddToNote = ({
  onAdd,
  disabled = false,
}: WorkNoteAddToNoteProps) => {
  return (
    <TooltipWrapper
      content="Add to Files"
      side="top"
      tooltipContentProps={{ sideOffset: 5 }}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={onAdd}
        className="flex h-8 w-[36px] items-center justify-center bg-[rgb(var(--color-button-secondary))] p-0 hover:bg-[rgb(var(--color-button-secondary-hover))]"
        disabled={disabled}
      >
        <Icon.Plus className="h-4 w-4 text-white" />
      </Button>
    </TooltipWrapper>
  );
};

export default WorkNoteAddToNote;
