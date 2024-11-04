import { ReactNode, createElement } from 'react';

interface Typography {
  children: ReactNode;
  level?: number;
  className?: string;
  font?: string;
}

const getLevelClasses = (level: number) => {
  switch (level) {
    case 2:
      return 'text-md lg:text-lg text-text-paragraph';
    case 3:
      return 'text-sm lg:text-md text-text-paragraph';
    case 4:
      return 'text-xs lg:text-sm text-text-paragraph';
    case 5:
      return 'text-xs text-text-paragraph';
    case 1:
    default:
      return 'text-lg lg:text-xl text-text-paragraph';
  }
};

const BodyText = ({
  children,
  level = 1,
  className,
  font = 'font-quicksand',
}: Typography) => {
  const classes = getLevelClasses(level);

  return createElement(
    'p',
    {
      className: `${classes} ${className} ${font}`,
    },
    children,
  );
};

export default BodyText;
