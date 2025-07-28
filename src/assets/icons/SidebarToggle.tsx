import { cn } from '@/lib/utils';

const SidebarToggle = ({ className }: { className?: string }) => {
  return (
    <svg
      className={cn('size-4 text-text-paragraph aspect-square', className)}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1.33301 8C1.33301 5.54058 1.33301 4.31087 1.87555 3.43918C2.07627 3.11668 2.32561 2.83618 2.61228 2.61036C3.38711 2 4.48019 2 6.66634 2H9.33301C11.5191 2 12.6122 2 13.3871 2.61036C13.6737 2.83618 13.9231 3.11668 14.1238 3.43918C14.6663 4.31087 14.6663 5.54058 14.6663 8C14.6663 10.4594 14.6663 11.6891 14.1238 12.5608C13.9231 12.8833 13.6737 13.1638 13.3871 13.3897C12.6122 14 11.5191 14 9.33301 14H6.66634C4.48019 14 3.38711 14 2.61228 13.3897C2.32561 13.1638 2.07627 12.8833 1.87555 12.5608C1.33301 11.6891 1.33301 10.4594 1.33301 8Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.33301 2V14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M3.33301 4.6665H3.99967M3.33301 6.6665H3.99967"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default SidebarToggle;
