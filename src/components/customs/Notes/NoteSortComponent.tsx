/**
 * NoteSortComponent provides a dropdown menu for sorting notes based on various criteria.
 * It updates the URL search parameters and session storage to reflect the selected sort option.
 *
 * @component
 * @param {FilesSortComponentPrps} props - Component properties.
 * @param {Function} [props.refetchFiles] - Optional function to refetch files when a sort option is selected.
 */
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { notesLang } from '@/lib/lang/notesLang';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

type FilesSortComponentPrps = {
  refetchFiles?: () => void;
};

const NoteSortComponent = ({ refetchFiles }: FilesSortComponentPrps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSort = searchParams.get('sort') || 'date-updated-desc';

  useEffect(() => {
    // Initialize session storage with default sort if not already set
    const currentSort = sessionStorage.getItem('sort-params');
    if (!currentSort) {
      sessionStorage.setItem(
        'sort-params',
        JSON.stringify('date-updated-desc'),
      );
    }
  }, []);

  // Reset to default sort when sort parameter is removed
  useEffect(() => {
    const sortParam = searchParams.get('sort');
    if (!sortParam) {
      sessionStorage.setItem(
        'sort-params',
        JSON.stringify('date-updated-desc'),
      );
      if (refetchFiles) {
        refetchFiles();
      }
    }
  }, [searchParams, refetchFiles]);

  return (
    <DropdownMenuContent className="w-auto border-none bg-popup-menu p-2 shadow-inputFieldFocused">
      <DropdownMenuGroup>
        {notesLang.sort.map((item) => (
          <DropdownMenuItem
            id={`${item.value}-item-sort-notes`}
            key={item.value}
            textValue={item.value}
            className={cn(
              'cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover',
              activeSort === item.value && 'bg-card-hover',
            )}
            onClick={() => {
              if (refetchFiles) {
                refetchFiles();
              }
              // Store the selected sort option in session storage
              sessionStorage.setItem('sort-params', JSON.stringify(item.value));

              // Update the URL search parameters with the selected sort option
              setSearchParams(
                (prevParams) => {
                  prevParams.set('sort', item.value);
                  return prevParams;
                },
                { replace: true },
              );
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        {/* for submemu */}
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default NoteSortComponent;
