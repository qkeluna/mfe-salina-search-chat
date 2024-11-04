import { cn } from '@/lib/utils';

const MultipleChoice = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      viewBox="0 0 16 16"
      fill="none"
    >
      <circle cx="8" cy="8" r="7.5" fill="white" stroke="currentColor" />
      <circle cx="8" cy="8" r="4" fill="currentColor" />
    </svg>
  );
};

export default MultipleChoice;
