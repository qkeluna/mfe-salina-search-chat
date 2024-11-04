import { DropdownMenuContent } from '@/components/ui/dropdown-menu';
import MyFilesSortItem from './MyFilesSortItem';
import SidebarFIlesSortItem from './SidebarFilesSortItem';

type Props = {
  location?: string;
  itemNumber?: number;
};

const FileTypeSort = ({ location, itemNumber }: Props) => {
  return (
    <DropdownMenuContent className="w-auto">
      {location === 'files-sidebar' && (
        <SidebarFIlesSortItem itemNumber={itemNumber!} />
      )}
      {location === 'my-files' && <MyFilesSortItem />}
    </DropdownMenuContent>
  );
};

export default FileTypeSort;
