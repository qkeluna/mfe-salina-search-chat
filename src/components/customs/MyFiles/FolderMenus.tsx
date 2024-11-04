import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { FolderType } from '@/lib/typings/IBebotFolder';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { FolderStoreProps, useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useLocation, useNavigate } from 'react-router-dom';
import CreateUpdateFolder from './CreateUpdateFolder';

type FileMenusProps = {
  folderName: string;
  folderId: string;
  folderType?: FolderType;
  insideFolder?: boolean;
};

const FolderMenus = ({
  folderName,
  folderId,
  folderType,
  insideFolder,
}: FileMenusProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;
  // const { folderIdPath } = useParams();
  const { setFolder } = useFolderStore();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { setNotes } = useNotesStore();

  return (
    <DropdownMenuContent
      onCloseAutoFocus={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()}
      className="w-auto"
    >
      <DropdownMenuGroup>
        {!insideFolder && (
          <DropdownMenuItem
            id="view-folder-button-foldermenu"
            key="view-folder"
            textValue="view-folder"
            className={`cursor-pointer `}
            onClick={() => {
              setFolder({ folderName: '' });
              if (folderType === 'notes') {
                setNotes([]);
                navigate(
                  `${
                    pathname.split('/').length > 2 ? '/notes' : pathname
                  }/folders/${folderId}`
                );
                return;
              }

              setNotes([]);
              navigate(`${pathname}/${folderId}`);
            }}
          >
            View Folder
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          id="rename-folder-button-foldermenu"
          key="rename-folder"
          textValue="rename-folder"
          className={`cursor-pointer `}
          onClick={() => {
            setFolder({ folderId, method: 'update', folderName });
            setModalConfig({
              modalOpen: true,
              modalChildren: <CreateUpdateFolder folderType={folderType} />,
              modalClass: 'w-[40rem] pt-4 px-6 pb-8',
            });
          }}
        >
          Rename
        </DropdownMenuItem>

        <DropdownMenuItem
          id="delete-folder-button-foldermenu"
          key="delete-folder"
          textValue="delete-folder"
          className={`cursor-pointer `}
          onClick={() => {
            const commonSetFolder: Partial<FolderStoreProps> = {
              isOpenModal: true,
              folderId,
              folderName,
              method: 'delete',
            };

            if (pathname.includes(MAIN_ROUTES.FILES)) {
              setFolder({
                ...commonSetFolder,
                redirect: MAIN_ROUTES.FILES,
              });
            } else if (pathname.includes(MAIN_ROUTES.AGENTS.MY_AGENTS)) {
              setFolder({
                ...commonSetFolder,
                redirect: MAIN_ROUTES.AGENTS.MY_AGENTS,
              });

              return;
            }

            setFolder({
              isOpenModal: true,
              folderId,
              folderName,
              method: 'delete',
            });
            // setModalConfig({
            //   modalOpen: true,
            //   modalChildren: <DeleteModal />,
            //   modalClass: 'w-[40rem] pt-4 px-6 pb-8',
            // });
          }}
        >
          Delete
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="hidden">
            View Chat
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                key="view-chat"
                textValue="view-chat"
                className={`cursor-pointer `}
                // onClick={() => {
                //   console.log('clicked child');
                // }}
              >
                Chat 1
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default FolderMenus;
