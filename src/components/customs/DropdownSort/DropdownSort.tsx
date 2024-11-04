/* eslint-disable @typescript-eslint/no-unused-vars */
import SortIcon from '@/assets/icons/SortIcon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Props {
  icon?: JSX.Element;
  sortChildren?: JSX.Element;
  innerChildClass?: string;
  name?: string;
  buttonClassName?: string;
  buttonChildClass?: string;
  iconClassName?: string;
  disabled?: boolean;
  variant?:
    | 'outline'
    | 'ghost'
    | 'link'
    | 'default'
    | 'destructive'
    | 'secondary';
}

const DropdownSort = ({
  icon,
  sortChildren,
  name,
  buttonClassName,
  disabled,
  buttonChildClass,
  innerChildClass,
  iconClassName,
  variant,
}: Props) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="isolate" asChild>
        <Button
          id="dropdown-sort"
          innerChildClass={innerChildClass}
          childClass={buttonChildClass}
          disabled={disabled}
          className={cn('bg-white text-black font-normal', buttonClassName)}
          variant={variant || 'outline'}
          icon={
            icon || (
              <SortIcon
                className={cn(
                  'w-[16px] h-[16px] flex-shrink-0 text-inherit',
                  iconClassName
                )}
              />
            )
          }
        >
          {name}
        </Button>
      </DropdownMenuTrigger>
      {sortChildren}
    </DropdownMenu>
  );
};

export default DropdownSort;
