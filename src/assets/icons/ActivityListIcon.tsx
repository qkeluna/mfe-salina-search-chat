import { cn } from '@/lib/utils';

interface Props {
  className?: string;
}

const ActivityListIcon = ({ className }: Props) => {
  return (
    <svg
      className={cn('size-5 aspect-square', className)}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.16406 5H17.4974"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M9.16406 10H17.4974"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M9.16406 15H17.4974"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M2.5 6.15941C2.5 6.15941 3.33333 6.70258 3.75 7.4987C3.75 7.4987 5 4.3737 6.66667 3.33203"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 15.3274C2.5 15.3274 3.33333 15.8706 3.75 16.6667C3.75 16.6667 5 13.5417 6.66667 12.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ActivityListIcon;
