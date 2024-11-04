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
    <div className="w-full h-7 py-6 md:py-1 justify-center items-center gap-4 inline-flex">
      <div
        className={cn(
          'grow shrink basis-0 h-[0px] border border-slate-300',
          theme !== 'light' && 'border-stroke-card'
        )}
      />
      <div
        className={cn(
          'text-slate-400 text-xs font-normal leading-tight',
          theme !== 'light' && 'text-text-paragraph'
        )}
      >
        {label || children}
      </div>
      <div
        className={cn(
          'grow shrink basis-0 h-[0px] border border-slate-300',
          theme !== 'light' && 'border-stroke-card'
        )}
      />
    </div>
  );
};
