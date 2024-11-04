import { cn } from '@/lib/utils';

const BackToTopIcon = ({ className }: { className: string }) => {
  return (
    <svg
      className={cn('w-[1rem] aspect-square', className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12.0016 22C17.5244 22 22.0016 17.5228 22.0016 12C22.0016 6.47715 17.5244 2 12.0016 2C6.47874 2 2.00159 6.47715 2.00159 12C2.00159 17.5228 6.47874 22 12.0016 22Z"
        stroke="#01010B"
        strokeWidth="1.5"
      />
      <path
        d="M9 11.0846C9 11.0846 11.2095 8.50001 12 8.5C12.7906 8.49999 15 11.0846 15 11.0846M9 15.5C9 15.5 11.2095 12.9154 12 12.9154C12.7906 12.9154 15 15.5 15 15.5"
        stroke="#01010B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BackToTopIcon;
