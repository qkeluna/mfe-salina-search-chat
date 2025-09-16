import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const LabelInput = React.forwardRef<HTMLTextAreaElement, InputProps>(
  ({ className, ...props }) => {
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const autoResizeTextarea = () => {
      if (textareaRef.current) {
        const maxHeight = 60;
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(
          textareaRef.current.scrollHeight,
          maxHeight,
        )}px`;
        textareaRef.current.style.overflowY =
          textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';
      }
    };

    React.useEffect(() => {
      autoResizeTextarea();
    }, [props.value]);
    return (
      <textarea
        className={cn(
          'scrollbar flex h-full w-full rounded-md bg-transparent text-sm placeholder:text-slate-500 focus:outline-none',
          className,
        )}
        rows={1}
        ref={textareaRef}
        {...props}
      />
    );
  },
);

LabelInput.displayName = 'LabelInput';

export default LabelInput;
