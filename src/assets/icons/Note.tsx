/* eslint-disable no-bitwise */
import { cn } from '@/lib/utils';

const Note = ({ className }: { className?: string }) => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      className={cn('aspect-square w-[1rem]', className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.16669 18.3337L7.93466 16.3721C7.07653 15.0057 6.64745 14.3226 5.96713 14.1997C4.85962 13.9997 3.71497 14.7541 2.91669 15.4245"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M2.91669 7.5V13.3566C2.91669 14.3589 2.91669 14.8601 3.1656 15.2628C3.41452 15.6656 3.86278 15.8898 4.75931 16.338L8.0462 17.9814C8.74685 18.3317 8.7536 18.3333 9.53694 18.3333H12.0834C14.4404 18.3333 15.6189 18.3333 16.3511 17.6011C17.0834 16.8688 17.0834 15.6903 17.0834 13.3333V7.5C17.0834 5.14297 17.0834 3.96447 16.3511 3.23223C15.6189 2.5 14.4404 2.5 12.0834 2.5H7.91669C5.55966 2.5 4.38115 2.5 3.64892 3.23223C2.91669 3.96447 2.91669 5.14297 2.91669 7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10 7.5H6.66669M13.3334 11.6667H6.66669"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1666 1.66699V3.33366M9.99998 1.66699V3.33366M5.83331 1.66699V3.33366"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Note;
