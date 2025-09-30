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
    <DropdownMenuContent className="w-auto border-none bg-popup-menu p-2 shadow-inputFieldFocused">
      <DropdownMenuGroup>
        {myFilesLang.menuItem.map((item) => (
          <DropdownMenuItem
            id={`${item.value}-button-files-sort`}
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
