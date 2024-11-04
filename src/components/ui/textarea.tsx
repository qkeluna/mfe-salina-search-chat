import * as React from 'react';

import { cn } from '@/lib/utils';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  isAgent?: boolean;
  inputs?: number;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, isAgent, inputs, maxLength, ...props }, ref) => {
    return (
      <div className="relative">
        <textarea
          className={cn(
            'flex min-h-[60px] h-auto w-full rounded-md border transition duration-300 border-stroke-card bg-background-main px-3 py-2 text-sm shadow-sm placeholder:text-textPrimary-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          maxLength={maxLength}
          ref={ref}
          {...props}
        />
        {isAgent && (
          <div className="absolute bottom-1 right-2 text-xs font-medium text-[#cbcaca]">
            {inputs}/{maxLength}
          </div>
        )}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';

export { Textarea };
