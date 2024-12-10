/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
// import { useFolderStore } from '@/zustand/stores/folderStore';
import {
  FoldersSort,
  IUpdateFolderRequestPayload,
} from '@/lib/typings/IBebotFolder';
// import { useSearchParams } from 'react-router-dom';
import { SortFolder } from '@/lib/constants';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useLocation } from 'react-router-dom';
import SortData from '../DropdownSort/SortData';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import CreateUpdateFolder from './CreateUpdateFolder';
import SingleFolderForModal from './SingleFolderForModal';

type MoveToFolderModalProps = {
  folderIdPath?: string;
  fromFolder?: string;
  folderType?: 'agent' | 'notes';
  refetch?: () => void;
};

const MoveToFolderModal = ({
  folderIdPath,
  folderType,
  fromFolder,
  refetch,
}: MoveToFolderModalProps) => {
  const queryClient = useQueryClient();
  const { getInfiniteFolders, updateFolder } = useFolderService();
  const { closeModal, setModalConfig } = useMainStore([
    'closeModal',
    'setModalConfig',
  ]);

  // const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const { singleFile, resetSingleFile } = useFileStore();
  const { agentId } = useAgentListStore(['agentId']);
  // const { folder } = useFolderStore();
  const { selectedNoteToMove } = useNotesStore();
  const { pathname } = useLocation();
  const myAgents = pathname.includes('/my-agents');
  const myNotes = pathname.includes('notes');

  const { mutateAsync: mutateFolder, isLoading: isUpdatingFolder } =
    useMutation(updateFolder);

  const [selectedFolder, setSelectedFolder] = useState('');
  const [filterFolder, setFilterFolder] = useState('');
  const [sort, setSort] = useState('date-created-desc');

  const {
    data: getAllFolders,
    // refetch: refetchFolders,
    isRefetching: isRefechingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
    isLoading: isLoadingFolders,
  } = getInfiniteFolders(
    {
      limit: 10,
      page: 1,
      folder_name: filterFolder,
      sort: sort as FoldersSort, // date-created-desc
      folder_type: folderType!,
    },
    true,
    'myFiles_infiniteFolders_fromModal',
    0,
  );

  const { ref: bottomRef, inView: bottomInview } = useInView({
    threshold: 0,
  });

  const getFolderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      // return data?.sort((a, b) => {
      //   const date1 = new Date(a.date_created!).getTime();
      //   const date2 = new Date(b.date_created!).getTime();

      //   return date2 - date1;
      // });

      return data;
    }
    return [];
  }, [getAllFolders]);

  const handleMoveToFolder = async () => {
    let payload: IUpdateFolderRequestPayload | null = null;

    if (folderIdPath && !agentId && !selectedNoteToMove) {
      payload = {
        method: 'move',
        folder_id: folderIdPath,
        file_ids: [singleFile.fileId],
        new_folder_id: selectedFolder,
        folder_type: 'file',
      };
    }

    if (folderIdPath && agentId) {
      payload = {
        method: 'move',
        folder_id: folderIdPath,
        agents_id: [agentId],
        new_folder_id: selectedFolder,
        folder_type: 'agent',
      };
    }

    if (folderIdPath && selectedNoteToMove) {
      payload = {
        method: 'move',
        folder_id: folderIdPath,
        note_ids: [selectedNoteToMove],
        new_folder_id: selectedFolder,
        folder_type: 'notes',
      };
    }

    if (!folderIdPath && !agentId && !selectedNoteToMove) {
      payload = {
        method: 'add',
        folder_id: selectedFolder,
        file_ids: [singleFile.fileId],
        folder_type: 'file',
      };
    }

    if (!folderIdPath && agentId) {
      payload = {
        method: 'add',
        folder_id: selectedFolder,
        agents_id: [agentId],
        folder_type: 'agent',
      };
    }
    if (!folderIdPath && selectedNoteToMove) {
      payload = {
        method: 'add',
        folder_id: selectedFolder,
        note_ids: [selectedNoteToMove],
        folder_type: 'notes',
      };
    }

    try {
      if (!payload) return;

      await mutateFolder(payload);

      // if (folder.refetch) {
      //   folder.refetch();
      // }

      if (singleFile.refetch) {
        await queryClient.invalidateQueries({
          queryKey: ['single_folder_files'],
          exact: true,
        });

        singleFile.refetch();
      }

      toast({
        variant: 'success',
        title: toastLang.success,
        description: `${
          myAgents ? 'Agent' : myNotes ? 'Note' : 'File'
        } successfuly moved!`,
      });
    } catch (error) {
      console.error(error);
    } finally {
      if (refetch) {
        refetch();
      }
      closeModal();
      resetSingleFile();
    }
  };

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;

      setFilterFolder(value);
    },
    [],
  );

  const debounceHandler = useCallback(_.debounce(handleInputChange, 500), [
    handleInputChange,
  ]);

  useEffect(() => {
    if (hasNextPageFolders && bottomInview && !isRefechingFolders) {
      fetchNextPageFolders();
    }
  }, [bottomInview]);

  // if (isCreatingFolder)
  //   return (
  //     <div className="bg-red-500">
  //       <CreateUpdateFolder />
  //     </div>
  //   );

  return (
    <div>
      <h2 className="text-[1.2rem] font-semibold mb-3">Move to Folder</h2>
      <div className="flex w-full gap-2 bg-red-500/0 pr-1.5">
        <div className="flex-1 w-full">
          <Input
            id="search-input-movefolder"
            onChange={debounceHandler}
            type="text"
            placeholder="Search"
          />
        </div>

        <SortData
          selectTriggerClassName="w-[5.8rem] border-stroke-card"
          setSort={setSort}
          sortItems={SortFolder}
          // refetch={refetchFolders}
        />

        {/* <Select onValueChange={(value: FoldersSort) => setSort(value)}>
          <SelectTrigger className="w-auto m-0 gap-2 p-2 text-xs">
            <SelectValue
              placeholder={
                <div className="flex items-center gap-2">
                  <SortAsc height={14} width={14} /> Sort
                </div>
              }
            />
          </SelectTrigger>
          <SelectContent className="z-[999]">
            <SelectItem value="date-created-desc">Latest</SelectItem>
            <SelectItem value="date-created-asc">Oldest</SelectItem>
          </SelectContent>
        </Select> */}
      </div>

      <div className="scrollbar space-y-[.5rem] mt-5 h-[20rem]  mb-3">
        {isLoadingFolders && (
          <div className="bg-red-500/0 h-[8rem] flex justify-center items-center">
            <AnimatedLoader className="!me-0 text-text-paragraph" />
          </div>
        )}

        {!getFolderData.length && !isLoadingFolders && (
          <div className="bg-red-500/0 h-[15rem] flex justify-center items-center whitespace-pre-wrap">
            <p className="text-center text-slate-500 font-medium">
              {`It looks like you don't have a folder. Start creating a\n new one to organize your chat.`}
            </p>
          </div>
        )}

        {getFolderData?.map((folderItem, index) => {
          return (
            <div
              ref={index === getFolderData.length - 1 ? bottomRef : null}
              key={`single-folder-modal-key-${folderItem._id}`}
              className={cn(
                'cursor-pointer rounded-md',
                selectedFolder === folderItem._id && 'bg-home-card',
                (fromFolder || folderIdPath) === folderItem._id &&
                  'pointer-events-none bg-home-card opacity-50',
              )}
              onClick={() => setSelectedFolder(folderItem._id)}
            >
              <SingleFolderForModal {...folderItem} />
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-end justify-end gap-2">
        {getFolderData.length === 0 && !isLoadingFolders && (
          <Button
            id="create-folder-modal"
            className="mr-auto border-stroke-card"
            variant="outline"
            onClick={() => {
              closeModal();
              setTimeout(() => {
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <CreateUpdateFolder folderType={folderType} />,
                  modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                });
              }, 100);
            }}
          >
            Create new folder
          </Button>
        )}
        <div className="flex justify-end gap-2 mt-5">
          <Button
            id="cancel-move-folder-modal"
            className="border-stroke-card"
            variant="outline"
            onClick={() => closeModal()}
          >
            Cancel
          </Button>
          <Button
            id="move-folder-modal"
            disabled={isUpdatingFolder || !selectedFolder}
            loading={isUpdatingFolder}
            onClick={handleMoveToFolder}
          >
            Move
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MoveToFolderModal;
