import { IconProps } from '@/lib/typings/IconProps';
import { Icon } from '@iconify/react';

export const AnimatedLoader = ({ className, height, width }: IconProps) => {
  return (
    <Icon
      icon="svg-spinners:ring-resize"
      height={height}
      width={width}
      className={className}
    />
  );
};
