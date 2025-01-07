/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { cn } from '@/lib/utils';
import FolderMenus from './FolderMenus';
import DropdownSort from '../DropdownSort/DropdownSort';

const SingleFolder = ({
  folder_name,
  _id,
  folderType,
  folder_type,
}: IFolder) => {
  const [, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { setFolder } = useFolderStore();
  const { setNotes } = useNotesStore();
  const { addMyFilesModalOpen } = useMyFilesStore();

  const handleViewFolder = () => {
    setFolder({ folderName: '' });
    if (folder_type === 'notes' || folderType === 'notes') {
      navigate(`${pathname}/folders/${_id}`);
      setNotes([]);
      return;
    }
    navigate(`${pathname}/${_id}`);
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between py-1 pl-4 duration-300 rounded-md cursor-pointer bg-single-folder hover:bg-hover-dropdown',
        addMyFilesModalOpen && 'py-2.5',
      )}
      onClick={() => {
        if (addMyFilesModalOpen) {
          setSearchParams(
            (prev) => {
              prev.set('fid', _id);
              return prev;
            },
            { replace: true },
          );
        } else {
          handleViewFolder();
        }
      }}
    >
      <p
        className="truncate cursor-pointer text-text-paragraph"
        title={folder_name}
      >
        {folder_name}
      </p>
      <DropdownSort
        icon={
          <Icon.ThreeVerticalDots className="w-[1rem] text-text-paragraph" />
        }
        sortChildren={
          <FolderMenus
            folderType={folder_type}
            folderName={folder_name}
            folderId={_id}
          />
        }
        buttonClassName={cn(
          'border-none shadow-none focus-visible:ring-slate-950/0 ml-auto bg-transparent hover:bg-transparent',
          addMyFilesModalOpen && 'hidden',
        )}
      />
    </div>
  );
};

export default SingleFolder;
