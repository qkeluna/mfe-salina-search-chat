import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useFolderService } from '@/dataServices/bebot/folder';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUpdateFolderRequestPayload } from '@/lib/typings/IBebotFolder';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useParams } from 'react-router-dom';

const DeleteModal = () => {
  const queryClient = useQueryClient();
  const {
    openDeleteDialog,
    isBulkDelete,
    selectedChatrooms,
    selectedChatId,
    refetch,
    setOpenDeleteDialog,
    setSelectedChatrooms,
    setIsBulkDelete,
    setSelectedChatId,
  } = useChatDashboardStore();
  const {
    isDeleteProjectModalOpen,
    setIsDeleteProjectModalOpen,
    selectedProject,
    setSelectedProject,
  } = useProjectStore([
    'isDeleteProjectModalOpen',
    'setIsDeleteProjectModalOpen',
    'selectedProject',
    'setSelectedProject',
  ]);
  const { folder, setFolder } = useFolderStore();

  const { deleteChatRoom } = bebotChatroomService();
  const {
    mutateAsync: deleteChatroomMutation,
    isLoading: isDeleteChatroomLoading,
  } = useMutation(deleteChatRoom);

  const { updateFolder } = useFolderService();
  const {
    mutateAsync: updateFolderMutation,
    isLoading: isUpdateFolderLoading,
  } = useMutation(updateFolder);

  const { deleteProject } = projectHistoryService();
  const {
    mutateAsync: deleteProjectMutation,
    isLoading: isDeleteProjectLoading,
  } = useMutation(deleteProject);

  const { theme } = useTheme();

  const deleteButtonRef = useRef<HTMLButtonElement | null>(null); // Ref for delete button

  const { collection } = useParams();
  const collectionId = collection as string;

  // Handle delete chat room
  const handleDeleteChatRoom = () => {
    const chatRoomIds = selectedChatrooms.join(',');
    deleteChatroomMutation(
      { chat_room_ids: chatRoomIds },
      {
        onSuccess: (response) => {
          if (refetch) {
            refetch();
            queryClient.invalidateQueries({
              queryKey: ['infinite_folders'],
            });
          }
          setSelectedChatrooms([]);
          setIsBulkDelete(false);
          setOpenDeleteDialog(false);
          toast({
            variant: 'success',
            title: toastLang.success,
            description: response.message || 'Chatroom has been deleted',
          });
        },
        onError: (error: any) => {
          setOpenDeleteDialog(false);
          console.error(error);
        },
      },
    );
  };

  const handleUpdateFolder = (payload: IUpdateFolderRequestPayload) => {
    updateFolderMutation(payload, {
      onSuccess: async () => {
        await Promise.allSettled([
          [
            'infiniteChatrooms_inside_folder',
            'infinite_folders',
            'infinite_chatrooms',
          ].forEach((queryKey) => {
            queryClient.invalidateQueries({
              queryKey,
            });
          }),
        ]);

        setSelectedChatId([]);
        setFolder({
          isOpenModal: false,
          method: undefined,
          folderId: undefined,
        });
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Chat has been removed from collection',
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

  const handleDeleteProject = () => {
    if (!selectedProject) return;

    deleteProjectMutation(
      { project_id: selectedProject.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries('infinite_projects');
          setIsDeleteProjectModalOpen(false);
          setSelectedProject(null);
          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Project has been deleted',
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
      },
    );
  };

  const renderText = () => {
    if (openDeleteDialog) {
      return {
        title: 'Delete Chat',
        description:
          'This action cannot be undone. This will permanently delete this conversation from our servers.',
      };
    }

    if (folder?.isOpenModal) {
      return {
        title: `Remove from ${folder?.folderName}`,
        description:
          'This action will remove the selected file from the folder.',
      };
    }

    if (isDeleteProjectModalOpen) {
      return {
        title: `Delete Project ${selectedProject?.name}`,
        description:
          'This action cannot be undone. This will permanently delete this project from our servers.',
      };
    }

    return {
      title: '',
      description: '',
    };
  };

  // Focus delete button when delete dialog is open
  useEffect(() => {
    setTimeout(() => {
      if (deleteButtonRef.current) {
        deleteButtonRef.current.focus();
      }
    }, 0);
  }, [openDeleteDialog, folder?.isOpenModal, isDeleteProjectModalOpen]);

  return (
    <AlertDialog
      open={openDeleteDialog || folder?.isOpenModal || isDeleteProjectModalOpen}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-text-paragraph">
            {renderText().title}
          </AlertDialogTitle>
          <AlertDialogDescription
            className={cn(
              'text-text-paragraph',
              theme !== 'light' && 'text-text-paragraph',
            )}
          >
            {renderText().description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            id="cancel-alert-button-chathome"
            variant="outline"
            disabled={
              isDeleteChatroomLoading ||
              isUpdateFolderLoading ||
              isDeleteProjectLoading
            }
            className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
            onClick={() => {
              if (folder?.isOpenModal) {
                setFolder({
                  isOpenModal: false,
                  method: undefined,
                  folderId: undefined,
                });
                return;
              }

              if (isDeleteProjectModalOpen) {
                setIsDeleteProjectModalOpen(false);
                setSelectedProject(null);
                return;
              }

              if (!isBulkDelete) {
                setSelectedChatrooms([]);
              }
              setOpenDeleteDialog(false);
            }}
          >
            Cancel
          </Button>
          <Button
            id="continue-delete-button-chathome"
            ref={deleteButtonRef}
            disabled={
              isDeleteChatroomLoading ||
              isUpdateFolderLoading ||
              isDeleteProjectLoading
            }
            loading={
              isDeleteChatroomLoading ||
              isUpdateFolderLoading ||
              isDeleteProjectLoading
            }
            variant="default"
            onClick={() => {
              if (folder?.isOpenModal) {
                const updateFolderPayload: IUpdateFolderRequestPayload = {
                  folder_id: collectionId,
                  chat_room_ids: selectedChatId,
                  method: 'remove',
                  folder_type: 'chat_room',
                };

                handleUpdateFolder(updateFolderPayload);

                return;
              }

              if (selectedChatrooms.length && openDeleteDialog) {
                handleDeleteChatRoom();
              }

              if (selectedProject && isDeleteProjectModalOpen) {
                handleDeleteProject();
              }
            }}
            className="border-none"
          >
            Continue
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteModal;
