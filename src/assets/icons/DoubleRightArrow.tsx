import { cn } from '@/lib/utils';

type Props = {
  className: string;
};

const DoubleRightArrow = ({ className }: Props) => {
  return (
    <svg
      className={cn('w-[1rem] aspect-square text-black', className)}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16.6641 24C16.6641 24 24.6641 18.1081 24.6641 16C24.6641 13.8917 16.6641 8 16.6641 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.336 24C7.336 24 15.3359 18.1081 15.3359 16C15.3359 13.8917 7.33594 8 7.33594 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default DoubleRightArrow;
