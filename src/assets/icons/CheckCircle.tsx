import { cn } from '@/lib/utils';

const CheckCircle = ({
  className,
  checkColor,
  strokeColor,
  fillColor,
}: {
  className: string;
  checkColor?: string;
  strokeColor?: string;
  fillColor?: boolean;
}) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.3307 10.0013C18.3307 5.39893 14.5997 1.66797 9.9974 1.66797C5.39502 1.66797 1.66406 5.39893 1.66406 10.0013C1.66406 14.6036 5.39502 18.3346 9.9974 18.3346C14.5997 18.3346 18.3307 14.6036 18.3307 10.0013Z"
        fill={fillColor ? 'currentColor' : undefined}
        stroke={strokeColor || 'currentColor'}
        strokeWidth="1.2"
      />
      <path
        d="M6.66406 10.4167L8.7474 12.5L13.3307 7.5"
        stroke={checkColor || 'white'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default CheckCircle;
