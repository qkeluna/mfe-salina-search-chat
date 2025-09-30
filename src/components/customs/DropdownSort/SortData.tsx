import Icon from '@/assets/icons/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useLocation, useSearchParams } from 'react-router-dom';

type SortItems = {
  value: string;
  label: string;
};

interface Props {
  setSort: React.Dispatch<React.SetStateAction<any>>;
  sortItems: SortItems[];
  selectTriggerClassName?: string;
  isNotAvailable?: boolean;
  currentSort?: string;
}

const SortData = ({
  setSort,
  sortItems,
  selectTriggerClassName,
  isNotAvailable,
  currentSort,
}: Props) => {
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  return (
    <Select
      onValueChange={(value) => {
        if (pathname.includes('agents')) {
          setSearchParams(
            (prev) => {
              prev.set('sort', value);
              return prev;
            },
            { replace: true },
          );
        }
        setSort(value);
      }}
      disabled={isNotAvailable}
    >
      <SelectTrigger
        id="sort-dropdown-component"
        icon={<Icon.SortIcon className="mr-1 h-4 w-4" />}
        className={cn(
          'm-0 w-min justify-start gap-1 px-3 py-2 text-sm font-normal duration-300 hover:bg-hover-main focus:outline-0 focus:ring-0',
          selectTriggerClassName,
        )}
        hasChevron={false}
      >
        <SelectValue placeholder="Sort" className="font-normal" />
      </SelectTrigger>
      <SelectContent
        align="end"
        className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
      >
        {sortItems.map((sort) => (
          <SelectItem
            key={sort.value}
            value={sort.value}
            id={`${sort.value}-button`}
            className={cn(
              'cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover',
              currentSort === sort.value && 'bg-card-hover',
            )}
          >
            {sort.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SortData;
