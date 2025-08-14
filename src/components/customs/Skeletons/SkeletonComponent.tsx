import { cn } from '@/lib/utils';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

type Props = {
  height?: number | string;
  width?: number | string;
  count?: number;
} & React.HTMLAttributes<HTMLDivElement>;

const SkeletonComponent = ({
  className,
  height,
  width,
  count,
  ...props
}: Props) => {
  return (
    <SkeletonThemeProvider>
      <Skeleton
        className={cn('', className)}
        height={height}
        width={width}
        {...props}
      />
    </SkeletonThemeProvider>
  );
};

export { SkeletonComponent };
