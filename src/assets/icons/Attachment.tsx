import { cn } from '@/lib/utils';

type AttachmentProps = { className?: string };

const Attachment = ({ className }: AttachmentProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 24 24"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 15V9a6 6 0 1 1 12 0v8a4 4 0 1 1-8 0V9a2 2 0 1 1 4 0v8"
      />
    </svg>
  );
};

export default Attachment;
