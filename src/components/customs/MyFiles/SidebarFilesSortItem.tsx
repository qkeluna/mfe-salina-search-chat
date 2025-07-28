import {
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { myFilesLang } from '@/lib/lang/myFilesLang';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';

type Props = {
  itemNumber?: number;
};

const SidebarFIlesSortItem = ({ itemNumber }: Props) => {
  const { activeSortFiles, setActiveSortFiles } = useFileStore();

  return (
    <DropdownMenuGroup>
      {myFilesLang.menuItem.map((item) => (
        <DropdownMenuItem
          id={`${item.value}-button-sidebar-sort`}
          key={item.value}
          textValue={item.value}
          className={cn(
            'cursor-pointer',
            activeSortFiles === item.value && 'bg-hover-main',
            itemNumber! <= 1 && item.for === 'date' && 'hidden',
          )}
          onClick={() => {
            setActiveSortFiles(item.value);
          }}
        >
          {item.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
  );
};

export default SidebarFIlesSortItem;
