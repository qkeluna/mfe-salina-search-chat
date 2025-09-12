import { cn } from '@/lib/utils';

type Props = {
  className: string;
};

const PlayIcon = ({ className }: Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem] text-black', className)}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M25.1849 17.128C24.7135 18.9187 22.4863 20.184 18.0317 22.7148C13.7254 25.1612 11.5723 26.3845 9.83717 25.8928C9.1198 25.6895 8.46618 25.3035 7.93905 24.7716C6.66406 23.4852 6.66406 20.9901 6.66406 16C6.66406 11.0099 6.66406 8.5148 7.93905 7.22843C8.46618 6.6966 9.1198 6.31051 9.83717 6.10723C11.5723 5.61553 13.7254 6.83876 18.0317 9.28524C22.4863 11.816 24.7135 13.0813 25.1849 14.872C25.3794 15.6112 25.3794 16.3888 25.1849 17.128Z"
        fill="currentColor"
      />
    </svg>
  );
};

export default PlayIcon;
