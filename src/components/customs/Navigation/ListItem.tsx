/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

type Props = {
  label: ReactNode;
  onClick: any;
  children?: ReactNode;
  className?: string;
};

const ListItem = ({ label, onClick, children, className }: Props) => {
  return (
    <li
      onClick={() => {
        if (onClick) {
          onClick();
        }
      }}
      className={cn('rounded-md', className)}
    >
      <div>
        <div className="text-sm font-medium leading-none">{label}</div>
        <p className="text-muted-foreground line-clamp-2 text-sm leading-snug">
          {children}
        </p>
      </div>
    </li>
  );
};

export default ListItem;
