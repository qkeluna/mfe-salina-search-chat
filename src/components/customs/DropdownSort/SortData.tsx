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
  setSort: React.Dispatch<React.SetStateAction<string>>;
  sortItems: SortItems[];
  selectTriggerClassName?: string;
  isNotAvailable?: boolean;
}

const SortData = ({
  setSort,
  sortItems,
  selectTriggerClassName,
  isNotAvailable,
}:
Props) => {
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
        icon={<Icon.SortIcon className="h-4 w-4 mr-1" />}
        className={cn(
          'w-min m-0 gap-1 py-2 px-3 text-sm justify-start focus:ring-0 focus:outline-0 hover:bg-hover-main duration-300 font-normal',
          selectTriggerClassName,
        )}
        hasChevron={false}
      >
        <SelectValue className="font-normal" placeholder="Sort" />
      </SelectTrigger>
      <SelectContent align="end">
        {sortItems.map((sort) => {
          return (
            <SelectItem
              key={`${sort.value}`}
              value={sort.value}
              id={`${sort.value}-button`}
            >
              {sort.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

export default SortData;
