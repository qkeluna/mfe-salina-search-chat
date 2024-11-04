import { cn } from '@/lib/utils';

type Props = {
  className?: string;
  volumePercentage?: number;
  muteClassName?: string;
};

const VolumeHigh = ({
  className,
  muteClassName,
  volumePercentage = 100,
}: Props) => {
  return (
    <>
      {volumePercentage !== 0 && (
        <svg
          className={cn('w-[1rem] aspect-square text-black', className)}
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M11.6641 12.3433V7.65408C11.6641 5.03308 11.6641 3.72258 10.893 3.39645C10.1219 3.07031 9.21432 3.99697 7.39933 5.8503C6.45939 6.81007 5.92311 7.02261 4.58577 7.02261C3.41621 7.02261 2.83143 7.02261 2.41136 7.30921C1.53936 7.90416 1.67117 9.06703 1.67117 9.9987C1.67117 10.9304 1.53936 12.0932 2.41136 12.6882C2.83143 12.9748 3.41621 12.9748 4.58577 12.9748C5.92311 12.9748 6.45939 13.1874 7.39933 14.1471C9.21432 16.0004 10.1219 16.9271 10.893 16.6009C11.6641 16.2748 11.6641 14.9643 11.6641 12.3433Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {volumePercentage > 0 && (
            <path
              d="M14.1641 7.5C14.6852 8.18307 14.9974 9.05283 14.9974 10C14.9974 10.9472 14.6852 11.8169 14.1641 12.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {volumePercentage > 70 && (
            <path
              d="M16.6641 5.83203C17.7064 6.97047 18.3307 8.42011 18.3307 9.9987C18.3307 11.5773 17.7064 13.0269 16.6641 14.1654"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}

      {volumePercentage === 0 && (
        <svg
          className={cn('w-[1rem] aspect-square', muteClassName)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14 14.8135V9.18646C14 6.04126 14 4.46866 13.0747 4.0773C12.1494 3.68593 11.0603 4.79793 8.88232 7.02192C7.75439 8.17365 7.11085 8.42869 5.50604 8.42869C4.10257 8.42869 3.40084 8.42869 2.89675 8.77262C1.85035 9.48655 2.00852 10.882 2.00852 12C2.00852 13.118 1.85035 14.5134 2.89675 15.2274C3.40084 15.5713 4.10257 15.5713 5.50604 15.5713C7.11085 15.5713 7.75439 15.8264 8.88232 16.9781C11.0603 19.2021 12.1494 20.3141 13.0747 19.9227C14 19.5313 14 17.9587 14 14.8135Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 10L22 14M18 14L22 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </>
  );
};

export default VolumeHigh;
