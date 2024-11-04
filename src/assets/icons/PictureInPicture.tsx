import { cn } from '@/lib/utils';

type Props = {
  className?: string;
};

const PictureInPicture = ({ className }: Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem] text-black', className)}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.58341 16.6673H8.33341C5.19071 16.6673 3.61937 16.6673 2.64306 15.691C1.66675 14.7147 1.66675 13.1433 1.66675 10.0007C1.66675 6.85795 1.66675 5.28661 2.64306 4.31029C3.61937 3.33398 5.19071 3.33398 8.33341 3.33398H11.6667C14.8094 3.33398 16.3808 3.33398 17.3571 4.31029C18.2892 5.24247 18.3314 6.7171 18.3333 9.58398"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.0834 11.666H12.9167C12.2264 11.666 11.6667 12.2257 11.6667 12.916V15.416C11.6667 16.1063 12.2264 16.666 12.9167 16.666H17.0834C17.7737 16.666 18.3334 16.1063 18.3334 15.416V12.916C18.3334 12.2257 17.7737 11.666 17.0834 11.666Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9.16667 7.91602V9.99935C9.20625 10.478 8.83617 10.8525 8.33333 10.8327H6.25M5 6.66602L8.33333 9.99935"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default PictureInPicture;
