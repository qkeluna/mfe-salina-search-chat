import { ReactNode, createElement } from 'react';

interface Typography {
  children: ReactNode;
  level?: number;
  className?: string;
}

const getLevelClasses = (level: number) => {
  switch (level) {
    case 2:
      return 'text-lg lg:text-xl text-text-paragraph';
    case 3:
      return 'text-md lg:text-lg text-text-paragraph';
    case 4:
      return 'text-sm lg:text-md text-text-paragraph';
    case 5:
      return 'text-xs lg:text-sm text-text-paragraph';
    case 6:
      return 'text-xs text-text-paragraph';
    case 1:
    default:
      return 'text-base text-text-paragraph';
  }
};

const SubHeading = ({ children, level = 1, className }: Typography) => {
  const spanTag = `span`;
  const classes = getLevelClasses(level);

  return createElement(
    spanTag,
    {
      className: `${classes} ${className}`,
    },
    children,
  );
};

export default SubHeading;
