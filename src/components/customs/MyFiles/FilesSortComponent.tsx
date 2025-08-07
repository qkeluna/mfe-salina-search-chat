import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { myFilesLang } from '@/lib/lang/myFilesLang';
import { cn } from '@/lib/utils';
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
            className={cn(
              'cursor-pointer',
              activeSort === item.value && 'bg-home-card',
            )}
            onClick={() => {
              if (refetchFiles) {
                refetchFiles();
              }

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
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default FilesSortComponent;
