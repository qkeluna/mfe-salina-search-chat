/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import DropdownSort from '../DropdownSort/DropdownSort';
import FolderMenus from './FolderMenus';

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
  const { openNotesModal } = useProjectStore(['openNotesModal']);

  const handleViewFolder = () => {
    setFolder({ folderName: folder_name });

    if (folder_type === 'notes' || folderType === 'notes') {
      setSearchParams(
        (prev) => {
          prev.set('fid', _id);
          return prev;
        },
        { replace: true },
      );
      setNotes([]);
      return;
    }
    navigate(`${pathname}/${_id}`);
  };

  return (
    <div
      className={cn(
        'flex cursor-pointer items-center justify-between rounded-md bg-single-folder py-1 pl-4 duration-300 hover:bg-hover-dropdown',
        (addMyFilesModalOpen || openNotesModal) && 'py-2.5',
      )}
      onClick={() => {
        if (addMyFilesModalOpen || openNotesModal) {
          setFolder({ folderName: folder_name });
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
        className="cursor-pointer truncate text-text-paragraph"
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
          'border-none shadow-none focus-visible:ring-[#71717A]/0 ml-auto bg-transparent hover:bg-transparent',
          (addMyFilesModalOpen || openNotesModal) && 'hidden',
        )}
      />
    </div>
  );
};

export default SingleFolder;
