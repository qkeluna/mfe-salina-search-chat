import { cn } from '@/lib/utils';

type Props = {
  className: string;
  strokeColors?: string[];
};

const Audio4 = ({
  className,
  strokeColors = ['#FFF', '#FFF', '#FFF', '#FFF'],
}: Props) => {
  return (
    <svg
      className={cn('w-[2rem] aspect-square', className)}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 2V14"
        stroke={strokeColors[0]}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M6 4.7998C6 6.82407 6 9.17563 6 11.1999"
        stroke={strokeColors[1]}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 2V14"
        stroke={strokeColors[2]}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 4.47949C14 6.67845 14 9.32062 14 11.5196"
        stroke={strokeColors[3]}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default Audio4;
