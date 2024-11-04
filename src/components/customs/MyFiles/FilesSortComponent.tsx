import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { myFilesLang } from '@/lib/lang/myFilesLang';
import { useSearchParams } from 'react-router-dom';

type FilesSortComponentPrps = {
  refetchFiles?: () => void;
};

const FilesSortComponent = ({ refetchFiles }: FilesSortComponentPrps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSort = searchParams.get('sort') || 'date-created-desc';

  return (
    <DropdownMenuContent className="w-auto">
      <DropdownMenuGroup>
        {myFilesLang.menuItem.map((item) => (
          <DropdownMenuItem
            id={`${item.value}-button-files-sort`}
            key={item.value}
            textValue={item.value}
            className={`cursor-pointer ${
              activeSort === item.value ? 'bg-home-card' : ''
            }`}
            onClick={() => {
              if (refetchFiles) {
                refetchFiles();
              }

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

export default FilesSortComponent;
