import { ReactNode, createElement } from 'react';

interface ListProps {
  children: ReactNode;
  type: string;
  className?: string;
}

const getListClasses = (type: string) => {
  switch (type) {
    case 'A':
      return 'list-[upper-alpha]';
    case 'a':
      return 'list-[lower-alpha]';
    case '1':
    default:
      return 'list-decimal';
  }
};

const List = ({ children, type, className }: ListProps) => {
  const classes = getListClasses(type);

  return createElement(
    `ol`,
    {
      className: `${classes} ${className}`,
    },
    children,
  );
};

export default List;
