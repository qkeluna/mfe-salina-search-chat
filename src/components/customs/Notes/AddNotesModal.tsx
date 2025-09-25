/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable react/button-has-type */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { useNotes } from '@/dataServices/salina/getNotes';
import { getActiveSortName } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { notesLang } from '@/lib/lang/notesLang';
import { toastLang } from '@/lib/lang/toastLang';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { ArrowUpWideNarrow } from 'lucide-react';
// import { useRef } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import DropdownSort from '../DropdownSort/DropdownSort';
import AllFolders from '../MyFiles/AllFolders';
import Searchbar from '../Searchbar/Searchbar';
import AllNotes from './AllNotes';
import NoteSortComponent from './NoteSortComponent';

const AddNotesModal = () => {
  // const tabs = [
  //   { id: 'notes', label: 'My Notes' },
  //   // { id: 'upload', label: 'Upload' },
  // ];

  const [searchParams] = useSearchParams();
  const activeSort = searchParams.get('sort');
  const folderId = searchParams.get('fid');
  const searchQuery = searchParams.get('query');

  const { noteId } = useParams();
  const { getInfiniteNotes } = useNotes();

  const queryClient = useQueryClient();

  // const [activeTab, setActiveTab] = useState('notes');
  // const [tabWidths, setTabWidths] = useState<number[]>([]);

  // const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { selectedProject, setRefetchSingleProject, setOpenNotesModal } =
    useProjectStore([
      'selectedProject',
      'setRefetchSingleProject',
      'setOpenNotesModal',
    ]);
  const { selectedNotesForProject, setSelectedNotesForProject } =
    useNotesStore();

  const { folder } = useFolderStore();

  const { updateProjectNotes } = projectHistoryService();

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProjectNotes);

  const { data: infiniteNotesData, isLoading } = getInfiniteNotes({
    keyName: 'all_notes',
    payload: {
      sort: activeSort || 'date-updated-desc',
      limit: 12,
      ...(searchQuery && { search: searchQuery }),
      ...(folderId && { folder_id: folderId }),
    },
    isEnabled: !noteId,
  });

  const notes = infiniteNotesData?.pages.flatMap((page) => page.data) ?? [];
  const hasNotes = notes.length > 0;

  // Insert selected files and update the project
  const handleInsertFilesInProject = async () => {
    if (!selectedProject) return;

    const noteIdsToAdd = selectedNotesForProject.map((note) => note._id);

    updateProjectMutation(
      {
        id: selectedProject.id,
        add_notes: noteIdsToAdd,
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          const description =
            noteIdsToAdd.length > 1 ? 'Notes have been' : 'Note has been';

          toast({
            variant: 'success',
            title: toastLang.success,
            description: `${description} added to the project`,
            duration: 3000,
          });
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
            duration: 3000,
          });
        },
        onSettled: () => {
          setRefetchSingleProject(false);
          setSelectedNotesForProject([]);
          setOpenNotesModal(false);
        },
      },
    );
  };

  // const getTabIndex = () => tabs.findIndex((tab) => tab.id === activeTab);

  // useEffect(() => {
  //   // get the width of each tab
  //   const widths = tabRefs.current.map((tab) => tab?.offsetWidth || 0);
  //   setTabWidths(widths);
  // }, [tabs]);

  return (
    <div className="max-h-[85vh] w-full">
      <div className="sticky top-0 z-50 mt-[-24px] space-y-6 rounded bg-header-card pb-3 pt-3 text-text-paragraph">
        {/* Heading */}
        <div className="flex gap-6 px-8">
          <h1 className="text-start text-[24px] font-semibold">
            Select a note
          </h1>
          <Searchbar className="bg-header-search" />
          <div className="flex">
            <DropdownSort
              buttonClassName="w-fit border-stroke-card shadow-none focus-visible:ring-slate-950/0 bg-header-button hover:bg-hover-main text-text-paragraph hover:text-text-paragraph"
              buttonChildClass="justify-start"
              iconClassName="w-6 h-6"
              icon={<ArrowUpWideNarrow className="size-5 text-icon-main" />}
              sortChildren={<NoteSortComponent />}
              name={
                getActiveSortName({
                  menuItems: notesLang.sort,
                  paramsValue: activeSort!,
                }).label || 'Sort'
              }
              disabled={!hasNotes || isLoading}
            />
          </div>
          {/* Close Button */}
          <div className="ml-auto mr-[-20px]">
            <Button
              variant="ghost"
              size="sm"
              className="flex h-8 w-8 items-center justify-center p-0 hover:bg-transparent hover:text-text-paragraph"
              onClick={() => setOpenNotesModal(false)}
            >
              <Icon.Close className="h-4 w-4" />
            </Button>
          </div>
          <br />
        </div>

        {/* Tabs */}
        {/* <div className="relative border-b border-stroke-card px-8">
          <div className="flex gap-8 pt-2">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                className={`cursor-pointer px-2 pb-2 text-sm ${
                  activeTab === tab.id ? 'text-primary-500' : ''
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {tabWidths.length > 0 && (
            <motion.div
              className="absolute bottom-0 left-4 mx-4 h-0.5 bg-primary-500"
              initial={{ width: tabWidths[getTabIndex()], x: 0 }}
              animate={{
                width: tabWidths[getTabIndex()],
                x: tabWidths
                  .slice(0, getTabIndex())
                  .reduce((a, b) => a + b + 32, 0), // Add gap-8 (32px) to the calculation
              }}
              transition={{ duration: 0.3 }}
            />
          )}
        </div> */}
      </div>

      {/* Folders */}
      <div className="scrollbar mt-4 h-[55vh] overflow-scroll overflow-x-hidden px-8">
        {folder && folder.hasFolders && (
          <p className="mb-4 font-medium text-text-paragraph">Folders</p>
        )}

        {!folderId && <AllFolders folderType="notes" isModal />}

        <div className="my-4 h-full w-full gap-4">
          <p className="mb-4 font-medium text-text-paragraph">Notes</p>
          <AllNotes isInModal folderId={folderId || undefined} />
        </div>
      </div>

      {selectedNotesForProject.length > 0 && (
        <div className="fixed bottom-0 flex w-full justify-between bg-header-card px-8 py-4 text-text-paragraph">
          <div className="flex items-center gap-2 font-semibold">
            <button onClick={() => setSelectedNotesForProject([])}>
              <Icon.Close className="size-4" />
            </button>
            <p>
              {selectedNotesForProject.length}{' '}
              {selectedNotesForProject.length === 1 ? 'note' : 'notes'} selected
            </p>
          </div>
          <div className="flex gap-4">
            <Button
              size="sm"
              variant="outline"
              className="border-none bg-card-button text-sm text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
              onClick={() => setSelectedNotesForProject([])}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={isUpdateProjectLoading}
              className="text-sm"
              onClick={() => {
                handleInsertFilesInProject();
              }}
            >
              Insert
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
export default AddNotesModal;
