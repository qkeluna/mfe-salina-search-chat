import { cn } from '@/lib/utils';

type Props = {
  className?: string;
};

const PictureInPictureExit = ({ className }: Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M11.5 20H10C6.22876 20 4.34315 20 3.17157 18.8284C2 17.6569 2 15.7712 2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C21.947 6.29018 21.9976 8.05974 21.9999 11.5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 14H15.5C14.6716 14 14 14.6716 14 15.5V18.5C14 19.3284 14.6716 20 15.5 20H20.5C21.3284 20 22 19.3284 22 18.5V15.5C22 14.6716 21.3284 14 20.5 14Z"
        stroke="white"
        strokeWidth="1.5"
      />
      <path
        d="M6.00397 11.5009V9.00091C5.95647 8.4265 6.40053 7.97708 7.00397 8.00091H9.50397M11.004 13.0009L7.00397 9.00091"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default PictureInPictureExit;
