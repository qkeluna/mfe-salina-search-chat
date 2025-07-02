import { ReactNode, createElement } from 'react';

interface Typography extends React.HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
  level?: number;
  className?: string;
  font?: string;
}

const getLevelClasses = (level: number) => {
  switch (level) {
    case 2:
      return 'text-3xl lg:text-5xl';
    case 3:
      return 'text-2xl lg:text-3xl';
    case 4:
      return 'text-2xl';
    case 5:
      return 'text-xl';
    case 6:
      return 'text-base';
    case 7:
      return 'text-sm';
    case 1:
    default:
      return 'text-5xl lg:text-6xl';
  }
};

const Heading = ({
  children,
  level = 1,
  className,
  font = 'font-quicksand',
  ...props
}: Typography) => {
  const headingTag = `h${level}`;
  const classes = getLevelClasses(level);

  return createElement(
    headingTag,
    {
      className: `${classes} text-text-paragraph ${className} ${font}`,
      ...props,
    },
    children,
  );
};

export default Heading;
