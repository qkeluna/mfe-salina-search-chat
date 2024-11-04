import { cn } from '@/lib/utils';

const UploadCircle = ({ className }: { className?: string }) => {
  return (
    <svg
      width="41"
      height="40"
      viewBox="0 0 41 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('', className)}
    >
      <path
        d="M20.4997 36.6654C29.7044 36.6654 37.1663 29.2034 37.1663 19.9987C37.1663 10.794 29.7044 3.33203 20.4997 3.33203C11.2949 3.33203 3.83301 10.794 3.83301 19.9987C3.83301 29.2034 11.2949 36.6654 20.4997 36.6654Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M20.4997 13.332V26.6654M20.4997 13.332C19.3327 13.332 17.1522 16.6559 16.333 17.4987M20.4997 13.332C21.6667 13.332 23.8472 16.6559 24.6663 17.4987"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default UploadCircle;
