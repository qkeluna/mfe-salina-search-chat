import * as React from 'react';

import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  searchTextOffset?: string;
  iconPosition?: string;
  inputs?: number;
  isAgent?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      icon,
      searchTextOffset,
      iconPosition,
      type,
      maxLength,
      inputs,
      isAgent,
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative bg-red-500/0">
        <input
          type={type}
          className={cn(
            'placeholder:placeholder-main flex h-9 w-full rounded-md bg-transparent px-3 py-1 text-sm shadow-sm transition duration-300 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-placeholder-main focus:bg-message-bar-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-placeholder-main/80 disabled:cursor-not-allowed disabled:opacity-50',
            className,
            icon && searchTextOffset,
            isAgent && 'pr-11',
          )}
          ref={ref}
          maxLength={maxLength}
          {...props}
        />
        {icon && (
          <div
            className={cn(
              'absolute left-2 top-1/2 -translate-y-1/2',
              iconPosition,
            )}
          >
            {icon}
          </div>
        )}
        {isAgent && (
          <div className="absolute bottom-2 right-3 text-xs font-medium text-[#cbcaca]">
            {inputs}/{maxLength}
          </div>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

export default Input;
