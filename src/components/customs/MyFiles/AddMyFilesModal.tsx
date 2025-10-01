/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable react/button-has-type */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { getActiveSortName } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { myFilesLang } from '@/lib/lang/myFilesLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateChatThreadFileRequestPayload } from '@/lib/typings/IAgentChatThread';
import { IUpdateChatRoomRequestPayload } from '@/lib/typings/IBebotChatroom';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { CaretDownIcon } from '@radix-ui/react-icons';
// import { useRef } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import DropdownSort from '../DropdownSort/DropdownSort';
import Searchbar from '../Searchbar/Searchbar';
import FileTypeSort from './FileTypeSort';
import FilesDashboard from './FilesDashboard';
import FilesSortComponent from './FilesSortComponent';
import FolderView from './FolderView';

interface Props {
  refetch?: () => void;
  isInAgents?: boolean;
}

const AddMyFilesModal = ({ refetch, isInAgents }: Props) => {
  // const tabs = [
  //   { id: 'files', label: 'My Files' },
  //   // { id: 'upload', label: 'Upload' },
  // ];

  const { pathname } = useLocation();
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeSort = searchParams.get('sort');
  const activeType = searchParams.get('type');
  const chatRoomId = searchParams.get('rid');
  const folderId = searchParams.get('fid');

  const queryClient = useQueryClient();

  // const [activeTab, setActiveTab] = useState('files');

  // const [tabWidths, setTabWidths] = useState<number[]>([]);

  // const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { selectedFiles, setSelectedFiles, setAddMyFilesModalOpen } =
    useMyFilesStore();
  const { setShowFilesSidebar, setShowActivitySidebar, setActiveIcon } =
    useMainStore([
      'setShowFilesSidebar',
      'setShowActivitySidebar',
      'setActiveIcon',
    ]);
  const { refetch: refetchFiles } = useChatDashboardStore();
  const { singleFile } = useFileStore();
  const { folder } = useFolderStore();
  const { chatBotFile } = useChatBotResponseStore();
  const { selectedProject, setRefetchSingleProject } = useProjectStore([
    'selectedProject',
    'setRefetchSingleProject',
  ]);

  const { updateChatRoom } = bebotChatroomService();
  const { updateChatThreadFile } = chatThreadService();
  const { updateProjectFiles } = projectHistoryService();

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProjectFiles);

  const { mutateAsync: updateChatroomMutation, isLoading: isLoadingChatroom } =
    useMutation(updateChatRoom);
  const {
    mutateAsync: updateChatThreadFileMutation,
    isLoading: isLoadingChatThreadFile,
  } = useMutation(updateChatThreadFile);

  // Insert selected files and update the chat room
  const handleInsertFiles = async (payload: IUpdateChatRoomRequestPayload) => {
    updateChatroomMutation(payload, {
      onSuccess: () => {
        setSelectedFiles([]);
        setShowFilesSidebar(true);
        setActiveIcon(['files']);
        setShowActivitySidebar(false);
        setAddMyFilesModalOpen(false);
        if (refetch) {
          refetch();
        }
        refetchFiles();

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Files inserted successfully',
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
    });
  };

  // Insert selected files and update the project
  const handleInsertFilesInProject = async () => {
    if (!selectedProject) return;

    updateProjectMutation(
      {
        id: selectedProject.id!,
        add_files: selectedFiles,
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          const description =
            selectedFiles.length > 1 ? 'Files have been' : 'File has been';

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
          setSelectedFiles([]);
          setAddMyFilesModalOpen(false);
        },
      },
    );
  };

  // Insert selected files and update the chat thread
  const handleInsertInChatThread = async (
    payload: IUpdateChatThreadFileRequestPayload,
  ) => {
    updateChatThreadFileMutation(payload, {
      onSuccess: () => {
        setSelectedFiles([]);
        setAddMyFilesModalOpen(false);
        queryClient.invalidateQueries({
          queryKey: ['chat_thread_files'],
        });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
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
        {/* HEADINGS */}
        <div className="flex gap-6 px-8">
          <h1 className="text-start text-[20px] font-semibold">
            Select a file
          </h1>
          {/* Files Dropdowns */}
          <div className="flex gap-2">
            <div>
              <Searchbar className="bg-header-search" />
            </div>
            <div>
              <DropdownSort
                buttonClassName="shadow-none focus-visible:ring-slate-950/0 bg-header-button hover:bg-header-button/75 text-text-paragraph hover:text-text-paragraph"
                buttonChildClass="flex-row-reverse gap-1"
                icon={<CaretDownIcon className="ml-auto h-4 w-4 opacity-50" />}
                name={
                  getActiveSortName({
                    menuItems: myFilesLang.fileTypes,
                    paramsValue: activeType!,
                  }).label || 'File Type'
                }
                sortChildren={<FileTypeSort location="my-files" />}
              />
            </div>

            <div>
              <DropdownSort
                icon={
                  <Icon.SortIcon className="mr-auto h-[16px] w-[16px] flex-shrink-0" />
                }
                innerChildClass="mr-auto block"
                disabled={!singleFile.hasFiles}
                buttonClassName="ml-auto w-[6rem] border-stroke-card shadow-none focus-visible:ring-slate-950/0 bg-header-button hover:bg-header-button/75 text-text-paragraph hover:text-text-paragraph"
                name={
                  getActiveSortName({
                    menuItems: myFilesLang.menuItem,
                    paramsValue: activeSort!,
                  }).label || 'Sort'
                }
                sortChildren={<FilesSortComponent />}
              />
            </div>
          </div>

          {/* Close Button */}
          <div className="ml-auto mr-[-20px]">
            <Button
              variant="ghost"
              size="sm"
              className="flex h-8 w-8 items-center justify-center p-0 hover:bg-transparent hover:text-text-paragraph"
              onClick={() => setAddMyFilesModalOpen(false)}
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
        {folderId ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                icon={<Icon.Back className="h-4 w-4" />} // <ArrowDownHalfTriangle className="w-[1.3rem] rotate-90" />
                id="my-files-modal-back-button"
                className=""
                size="sm"
                onClick={() => {
                  setSearchParams(
                    (prevParams) => {
                      prevParams.delete('fid');
                      return prevParams;
                    },
                    { replace: true },
                  );
                }}
              />
              <p className="max-w-[20rem] cursor-default truncate bg-red-500/0 text-lg font-semibold">
                {folder.folderName}
              </p>
            </div>

            <FolderView />
          </div>
        ) : (
          <>
            {folder && folder.hasFolders && (
              <p className="mb-4 font-semibold text-text-paragraph">Folders</p>
            )}
            <FilesDashboard isModal />
          </>
        )}
      </div>

      {selectedFiles.length > 0 && (
        <div className="fixed bottom-0 flex w-full justify-between rounded border-t border-stroke-card bg-header-card px-8 py-4 text-text-paragraph">
          <div className="flex items-center gap-2 font-semibold">
            <button onClick={() => setSelectedFiles([])}>
              <Icon.Close className="size-4" />
            </button>
            <p>
              {selectedFiles.length}{' '}
              {selectedFiles.length === 1 ? 'file' : 'files'} selected
            </p>
          </div>
          <div className="flex gap-4">
            <Button
              size="sm"
              variant="outline"
              className="bg-card-button text-sm text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
              onClick={() => setSelectedFiles([])}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="text-sm"
              disabled={
                isLoadingChatroom ||
                isLoadingChatThreadFile ||
                isUpdateProjectLoading
              }
              onClick={() => {
                // This code handles inserting selected files into either a chat thread or a chat room
                if (isInAgents) {
                  // If we're in an agent chat, insert files into the chat thread
                  handleInsertInChatThread({
                    chat_thread_id: chatBotFile.chatThreadId!, // The ID of the current chat thread
                    file_id: selectedFiles, // Array of selected file IDs
                  });
                } else if (isInProjectRoute && selectedProject) {
                  handleInsertFilesInProject();
                } else {
                  // Otherwise, insert files into the regular chat room
                  handleInsertFiles({
                    chat_room_id: chatRoomId!, // The ID of the current chat room
                    file_id: selectedFiles, // Array of selected file IDs
                  });
                }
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
export default AddMyFilesModal;
