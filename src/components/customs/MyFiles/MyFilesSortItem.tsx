import {
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { myFilesLang } from '@/lib/lang/myFilesLang';
import { useSearchParams } from 'react-router-dom';

const MyFilesSortItem = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeSort = searchParams.get('type') || 'date-created-desc';

  return (
    <DropdownMenuGroup>
      {myFilesLang.fileTypes.map((item) => (
        <DropdownMenuItem
          id={`${item.value}-button-myfiles-sort`}
          key={item.value}
          textValue={item.value}
          className={`cursor-pointer ${
            activeSort === item.value ? 'bg-hover-main' : ''
          }`}
          onClick={() => {
            // if (activeSort === 'folders') {
            //   console.log('remove query');
            // }

            setSearchParams(
              (prevParams) => {
                prevParams.set('type', item.value);
                return prevParams;
              },
              { replace: true }
            );
          }}
        >
          {item.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
  );
};

export default MyFilesSortItem;
