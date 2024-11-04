import { cn } from '@/lib/utils';

const Audio3 = ({ className }: { className: string }) => {
  return (
    <svg
      className={cn('w-[1rem] aspect-square', className)}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5.75 20C5.75 13.2825 5.75 9.92373 7.83686 7.83686C9.92373 5.75 13.2825 5.75 20 5.75C26.7175 5.75 30.0763 5.75 32.1632 7.83686C34.25 9.92373 34.25 13.2825 34.25 20C34.25 26.7175 34.25 30.0763 32.1632 32.1632C30.0763 34.25 26.7175 34.25 20 34.25C13.2825 34.25 9.92373 34.25 7.83686 32.1632C5.75 30.0763 5.75 26.7175 5.75 20Z"
        stroke="#32D291"
        strokeWidth="2.5"
      />
      <path
        d="M20 14V26"
        stroke="#32D291"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 17V23"
        stroke="#32D291"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 18.5V21.5"
        stroke="#32D291"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.5 17V23"
        stroke="#32D291"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 18.5V21.5"
        stroke="#32D291"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Audio3;
