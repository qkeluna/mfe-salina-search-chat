/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

const SingleFolderForModal = ({
  folder_name,
  files,
  agents,
  notes,
  _id,
  selectedFolder,
}: IFolder & { selectedFolder: string }) => {
  const { pathname } = useLocation();
  const myAgents = pathname.includes('/my-agents');
  const myNotes = pathname.includes('notes');
  return (
    <div
      className={cn(
        'rounded-md bg-single-file px-4 py-3 hover:bg-hover-collection-card',
        selectedFolder === _id && 'bg-hover-collection-card opacity-45',
      )}
    >
      <p
        title={folder_name}
        className="truncate bg-red-500/0 text-[1rem] font-semibold"
      >
        {folder_name}
      </p>
      <div className="flex items-center gap-1">
        <Icon.File
          className="font-light"
          height={15}
          width={15}
          color="black"
        />

        <p className="flex gap-1 text-[.85rem]">
          <span>
            {myNotes
              ? notes?.length
              : myAgents
                ? agents?.length
                : files?.length}
          </span>
          {myAgents && (agents?.length > 1 ? 'Agents' : 'Agent')}
          {!myAgents && !myNotes && (files?.length > 1 ? 'Files' : 'File')}
          {myNotes && (notes?.length > 1 ? 'Notes' : 'Note')}
        </p>
      </div>

      <div className="mt-2 flex items-center gap-1">
        <Icon.ClockOutlined width={12} height={12} color="black" />
        <p className="text-[.8rem]">1d ago</p>
      </div>
    </div>
  );
};

export default SingleFolderForModal;
