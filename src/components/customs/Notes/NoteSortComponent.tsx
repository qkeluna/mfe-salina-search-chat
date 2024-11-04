import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  // DropdownMenuPortal,
  // DropdownMenuSub,
  // DropdownMenuSubContent,
  // DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { useSearchParams } from 'react-router-dom';

type FilesSortComponentPrps = {
  refetchFiles?: () => void;
};

const NoteSortComponent = ({ refetchFiles }: FilesSortComponentPrps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSort = searchParams.get('sort') || 'date_created-desc';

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
    // {
    //   key: 'date-updated-desc',
    //   textValue: 'Date Updated',
    //   value: 'date-updated-desc',
    //   label: 'Oldest Updated',
    // },
    // {
    //   key: 'date-article-publish_date-desc',
    //   textValue: 'Date Updated',
    //   value: 'date-updated-desc',
    //   label: 'Oldest Article',
    // },
    // {
    //   key: 'date-article-publish_date-asc',
    //   textValue: 'Date Updated',
    //   value: 'date-updated-desc',
    //   label: 'Latest Article',
    // },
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
              activeSort === item.value ? 'bg-[#f1f5f9]' : ''
            }`}
            onClick={() => {
              if (refetchFiles) {
                refetchFiles();
              }

              sessionStorage.setItem('sort-params', JSON.stringify(item.value));

              setSearchParams(
                (prevParams) => {
                  prevParams.set('sort', item.value);
                  return prevParams;
                },
                { replace: true }
              );
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        {/* for submemu */}

        {/* <DropdownMenuSub>
            <DropdownMenuSubTrigger>Top</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                {TOP_SORT_ITEM.map((item) => (
                  <DropdownMenuItem
                    key={item.value}
                    textValue={item.value}
                    className={`cursor-pointer ${
                      activeSort === item.value ? 'bg-[#f1f5f9]' : ''
                    }`}
                    onClick={() => {
                      // setSortLabel(item.label);
                      setSearchParams({ sort: item.value });
                    }}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub> */}
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default NoteSortComponent;
