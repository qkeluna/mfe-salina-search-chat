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

  // Array of sorting options available for notes
  const notesSortlang = [
    {
      key: 'title-asc',
      textValue: 'Title',
      value: 'title-asc',
      label: 'A-Z',
    },
    {
      key: 'title-desc',
      textValue: 'Title',
      value: 'title-desc',
      label: 'Z-A',
    },
    {
      key: 'date-created-desc',
      textValue: 'Date Created',
      value: 'date-created-desc',
      label: 'Latest',
    },
    {
      key: 'date-created-asc',
      textValue: 'Date Created',
      value: 'date-created-asc',
      label: 'Oldest',
    },
    {
      key: 'date-updated-desc',
      textValue: 'Date Updated',
      value: 'date-updated-desc',
      label: 'Last Updated',
    },
  ];

  return (
    <DropdownMenuContent className="w-auto">
      <DropdownMenuGroup>
        {notesSortlang.map((item) => (
          <DropdownMenuItem
            id={`${item.value}-item-sort-notes`}
            key={item.value}
            textValue={item.value}
            className={`cursor-pointer ${
              activeSort === item.value ? 'bg-hover-main' : ''
            }`}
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
