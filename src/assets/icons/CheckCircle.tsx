import { cn } from '@/lib/utils';

const CheckCircle = ({
  className,
  checkColor,
  fillColor,
}: {
  className: string;
  checkColor?: string;
  fillColor?: boolean;
}) => {
  return (
    // <svg
    //   className={cn('aspect-square w-[1rem]', className)}
    //   strokeWidth="0"
    //   viewBox="0 0 512 512"
    //   xmlns="http://www.w3.org/2000/svg"
    // >
    //   <path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-111 111-47-47c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l64 64c9.4 9.4 24.6 9.4 33.9 0L369 209z" />
    // </svg>

    <svg
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.3307 10.0013C18.3307 5.39893 14.5997 1.66797 9.9974 1.66797C5.39502 1.66797 1.66406 5.39893 1.66406 10.0013C1.66406 14.6036 5.39502 18.3346 9.9974 18.3346C14.5997 18.3346 18.3307 14.6036 18.3307 10.0013Z"
        fill={fillColor ? 'currentColor' : undefined}
        stroke="currentColor"
        strokeWidth="1.5"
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
