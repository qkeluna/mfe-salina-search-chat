/* eslint-disable @typescript-eslint/no-unused-vars */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  icon?: JSX.Element;
  sortChildren?: JSX.Element;
  innerChildClass?: string;
  name?: string;
  buttonClassName?: string;
  buttonChildClass?: string;
  iconClassName?: string;
  disabled?: boolean;
  disableTooltip?: boolean;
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
  disableTooltip = true,
}: Props) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="isolate" disabled={disabled}>
        <TooltipWrapper
          side="bottom"
          content="Sort"
          disableTooltip={disableTooltip}
        >
          <Button
            id="dropdown-sort"
            innerChildClass={innerChildClass}
            childClass={buttonChildClass}
            disabled={disabled}
            className={cn(
              'border-none bg-white font-normal text-black',
              buttonClassName,
            )}
            variant={variant || 'outline'}
            icon={
              icon || (
                <Icon.SortIcon
                  className={cn(
                    'h-[16px] w-[16px] flex-shrink-0 text-inherit',
                    iconClassName,
                  )}
                />
              )
            }
          >
            {name}
          </Button>
        </TooltipWrapper>
      </DropdownMenuTrigger>
      {sortChildren}
    </DropdownMenu>
  );
};

export default DropdownSort;
