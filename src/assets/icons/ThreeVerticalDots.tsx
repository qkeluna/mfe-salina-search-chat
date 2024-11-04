import { cn } from '@/lib/utils';

type ThreeVerticalDotsProps = {
  className?: string;
};

const ThreeVerticalDots = ({ className }: ThreeVerticalDotsProps) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      stroke="currentColor"
      fill="currentColor"
      strokeWidth="0"
      viewBox="0 0 20 20"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
    </svg>
  );
};

export default ThreeVerticalDots;
