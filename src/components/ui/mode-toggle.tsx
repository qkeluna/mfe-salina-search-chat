import { Moon, Sun } from 'lucide-react';

import Button from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import TooltipWrapper from '../customs/Wrappers/TooltipWrapper';

export const ModeToggleItems = () => {
  const { setTheme } = useTheme();
  const currentTheme = localStorage.getItem('vite-ui-theme');

  return (
    <>
      <DropdownMenuItem
        className={cn(
          'cursor-pointer hover:bg-card-hover',
          currentTheme === 'light' && 'bg-card-hover',
        )}
        onClick={() => setTheme('light')}
      >
        Light
      </DropdownMenuItem>
      <DropdownMenuItem
        className={cn(
          'cursor-pointer hover:bg-card-hover',
          currentTheme === 'dark' && 'bg-card-hover',
        )}
        onClick={() => setTheme('dark')}
      >
        Dark
      </DropdownMenuItem>
      <DropdownMenuItem
        className={cn(
          'cursor-pointer hover:bg-card-hover',
          currentTheme === 'system' && 'bg-card-hover',
        )}
        onClick={() => setTheme('system')}
      >
        System
      </DropdownMenuItem>
    </>
  );
};

export const ModeToggle = ({ disableClick }: { disableClick?: boolean }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center">
        <TooltipWrapper side="bottom" content="Appearance">
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'relative border-none hover:bg-hover-icon focus-visible:outline-none focus-visible:ring-0',
              disableClick && 'pointer-events-none',
            )}
          >
            <span className="relative flex items-center justify-center">
              <Sun className="absolute h-5 w-5 text-text-paragraph transition-transform duration-300 dark:rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 scale-0 text-text-paragraph transition-transform duration-300 dark:rotate-0 dark:scale-100" />
            </span>
            <span className="sr-only">Toggle theme</span>
          </Button>
        </TooltipWrapper>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <ModeToggleItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const ModeToggleIcon = () => {
  return (
    <div className="h-5 w-5">
      <Sun className="absolute h-5 w-5 text-text-paragraph transition-transform duration-300 dark:rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 scale-0 text-text-paragraph transition-transform duration-300 dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </div>
  );
};
