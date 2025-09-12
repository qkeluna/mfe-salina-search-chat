import { useTheme } from '@/providers/ThemeProvider';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

type Props = {
  label?: ReactNode;
  children?: ReactNode;
};

export const Divider = ({ label, children }: Props) => {
  const { theme } = useTheme();

  return (
    <div className="inline-flex h-7 w-full items-center justify-center gap-4 py-6 md:py-1">
      <div
        className={cn(
          'h-[0px] shrink grow basis-0 border border-slate-300',
          theme !== 'light' && 'border-stroke-card',
        )}
      />
      <div
        className={cn(
          'text-xs font-normal leading-tight text-slate-400',
          theme !== 'light' && 'text-text-paragraph',
        )}
      >
        {label || children}
      </div>
      <div
        className={cn(
          'h-[0px] shrink grow basis-0 border border-slate-300',
          theme !== 'light' && 'border-stroke-card',
        )}
      />
    </div>
  );
};
