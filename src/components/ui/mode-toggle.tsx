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
import { TooltipWrapper } from '../customs/Wrappers';

export const ModeToggle = () => {
  const { setTheme } = useTheme();
  const currentTheme = localStorage.getItem('vite-ui-theme');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <TooltipWrapper side="bottom" content="Appearance">
          <div className="flex flex-col gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative border-none focus-visible:outline-none focus-visible:ring-0 hover:bg-hover-icon"
            >
              <span className="relative flex items-center justify-center">
                <Sun className="absolute h-5 w-5 transition-transform duration-300 text-text-paragraph dark:rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 transition-transform duration-300 text-text-paragraph scale-0 dark:rotate-0 dark:scale-100" />
              </span>
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </TooltipWrapper>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          className={cn(
            'cursor-pointer hover:bg-hover-card',
            currentTheme === 'light' && 'bg-home-card',
          )}
          onClick={() => setTheme('light')}
        >
          Light
        </DropdownMenuItem>
        <DropdownMenuItem
          className={cn(
            'cursor-pointer hover:bg-hover-card',
            currentTheme === 'dark' && 'bg-home-card',
          )}
          onClick={() => setTheme('dark')}
        >
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem
          className={cn(
            'cursor-pointer hover:bg-hover-card',
            currentTheme === 'system' && 'bg-home-card',
          )}
          onClick={() => setTheme('system')}
        >
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
