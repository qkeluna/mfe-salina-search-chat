/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onClick?: () => void;
}

const SourceCard = ({ children, onClick }: Props) => {
  return (
    <div
      className={`py-2 px-4 bg-background-500 flex flex-col items-start justify-evenly gap-1 rounded-md h-full w-full hover:bg-gray-200 ${
        onClick && 'cursor-pointer'
      }`}
      onClick={onClick || undefined}
    >
      {children}
    </div>
  );
};

export default SourceCard;
