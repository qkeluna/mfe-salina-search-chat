import { cn } from '@/lib/utils';

type Props = {
  className?: string;
};

const ExpandArrow = ({ className }: Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem] text-black', className)}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.66667 2.58149C6.66667 2.58149 3.36145 2.28495 2.82319 2.82321C2.28492 3.36146 2.58152 6.66667 2.58152 6.66667"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66667 17.4192C6.66667 17.4192 3.36145 17.7157 2.82319 17.1775C2.28492 16.6392 2.58152 13.334 2.58152 13.334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 2.58149C13.3333 2.58149 16.6385 2.28495 17.1768 2.82321C17.715 3.36146 17.4184 6.66667 17.4184 6.66667"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 17.4192C13.3333 17.4192 16.6385 17.7157 17.1768 17.1775C17.715 16.6392 17.4184 13.334 17.4184 13.334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6755 8.33214L16.7187 3.28906"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.33071 11.668L3.03296 16.9832"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.33118 8.33444L3.20483 3.21484"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6497 11.668L17.1067 17.0812"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ExpandArrow;
