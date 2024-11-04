import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const gridVariants = cva('w-full grid', {
  variants: {
    colsStart: {
      8: 'xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8',
      2: 'grid-cols-2',
    },
  },
  defaultVariants: {
    colsStart: 8,
  },
});

interface GridProps
  extends React.AllHTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gridVariants> {
  colsStart?: 8 | 2;
  className?: string;
}

const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, colsStart, ...props }, ref) => {
    return (
      <div
        className={cn(gridVariants({ colsStart, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Grid.displayName = 'Grid';

export default Grid;
