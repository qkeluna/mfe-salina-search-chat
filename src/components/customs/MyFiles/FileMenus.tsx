/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-underscore-dangle */
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { videoFiles } from '@/lib/static/myFiles/fileType';
import { IFiles } from '@/lib/typings/IFile';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoveToFolderModal from './MoveToFolderModal';
import UpdateFileModal from './UpdateFileModal';
import ViewChatsModal from './ViewChatsModal';

// type FileMenusProps = {
//   fileName: string;
//   fileId: string;
//   fileType: string;
//   processId: string;
// };

const FileMenus = (props: IFiles) => {
  const { pathname, search } = useLocation();
  const isInMyFiles = pathname.includes('/files');

  const {
    // chat_rooms: chatRooms,
    file_type: fileType,
    _id: fileId,
    transcription_id: processId,
    file_name: fileName,
    is_default: isDefaultFiles,
    foldered_by_user,
  } = props;

  const { setSingleFile } = useFileStore();
  const { resetFolder, setFolder } = useFolderStore();
  const { setModalConfig, closeModal } = useMainStore([
    'setModalConfig',
    'closeModal',
  ]);
  const { folderIdPath } = useParams();
  const navigate = useNavigate();

  const { setCurrentRoomId } = useChatroomStore();
  const { setCurrentFileId } = useFileStore();

  const { setVideoLink } = transcribeStore(['setVideoLink']);

  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  const createChatRoomFn = async ({
    process_id,
    file_id,
  }: {
    process_id?: string;
    file_id?: string;
  }) => {
    let payload: any;

    if (process_id) {
      payload = {
        transcription_id: process_id,
      };
    } else {
      payload = {
        file_id,
      };
    }

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.chat_room_id;

      setCurrentRoomId(roomId);
      setCurrentFileId(fileId!);
      navigate(`${MAIN_ROUTES.CHAT}?rid=${roomId}&file=${file_id}`);
      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <DropdownMenuContent
      className={cn('w-auto')}
      onCloseAutoFocus={(e) => e.preventDefault()}
    >
      {!isInMyFiles && (
        <DropdownMenuItem
          id="new-chat-button-filemenu"
          key="new-chat"
          textValue="new-chat"
          //   'bg-[#f1f5f9]' active color
          className={`cursor-pointer `}
          onClick={(e) => {
            setVideoLink('');
            e.stopPropagation();
            closeModal();
            if (!videoFiles.includes(fileType!)) {
              createChatRoomFn({ file_id: fileId! });
              return;
            }

            createChatRoomFn({ process_id: processId!, file_id: fileId! });
            // navigate(
            //   `/${MAIN_ROUTES.VIDEO}/${MAIN_ROUTES.CHAT_WITH_VIDEO}?processId=${processId}&fileId=${fileId}&type=${fileType}`,
            //   {
            //     replace: true,
            //     state: { message: 'createNewChatroom', fileType: fileType! },
            //   },
            // );
          }}
        >
          New Chat
        </DropdownMenuItem>
      )}

      {!isInMyFiles && (
        <DropdownMenuItem
          id="view-chat-button-filemenu"
          key="view-chat"
          textValue="view-chat"
          //   'bg-[#f1f5f9]' active color
          className={`cursor-pointer `}
          onClick={(e) => {
            setVideoLink('');
            e.stopPropagation();
            closeModal();
            setSingleFile({ fileId });
            setModalConfig({
              modalOpen: true,
              modalChildren: (
                <ViewChatsModal
                  processId={processId!}
                  fileId={fileId!}
                  fileType={fileType!}
                />
              ),
              modalClass: 'w-[40rem] pt-4 px-6 pb-8',
            });
          }}
        >
          View Chats
        </DropdownMenuItem>
      )}

      {videoFiles.includes(fileType!) && !isInMyFiles && (
        <DropdownMenuItem
          id="view-transcript-button-filemenu"
          key="view-transcript"
          textValue="view-transcript"
          //   'bg-[#f1f5f9]' active color
          className={`cursor-pointer `}
          onClick={(e) => {
            e.stopPropagation();
            closeModal();
            setTimeout(() => {
              navigate(
                `${MAIN_ROUTES.TRANSCRIPTION}?processId=${processId}&fileId=${fileId}`,
                {
                  replace: true,
                  state: {
                    prevPath: `${pathname}${search}`,
                    prevPathName: pathname,
                  },
                }
              );
            }, 0);
          }}
        >
          View Transcript
        </DropdownMenuItem>
      )}

      {!isInMyFiles && (
        <DropdownMenuItem
          id="move-to-folder-button-filemenu"
          key="move-to-folder"
          textValue="move-to-folder"
          //   'bg-[#f1f5f9]' active color
          className={`cursor-pointer `}
          onClick={(e) => {
            e.stopPropagation();
            setSingleFile({ fileId });
            setModalConfig({
              modalOpen: true,
              modalChildren: (
                <MoveToFolderModal
                  fromFolder={foldered_by_user?.[0]?.folder_id!}
                  folderIdPath={folderIdPath}
                />
              ),
              modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8',
            });
          }}
        >
          Move to folder
        </DropdownMenuItem>
      )}

      {folderIdPath && (
        <DropdownMenuItem
          id="remove-from-folder-button-filemenu"
          key="remove-from-folder"
          textValue="remove-from-folder"
          //   'bg-[#f1f5f9]' active color
          className={`cursor-pointer `}
          onClick={(e) => {
            e.stopPropagation();
            resetFolder();
            setSingleFile({
              fileId,
              fileName,
            });

            setFolder({ isOpenModal: true, method: 'remove' });
          }}
        >
          Remove from folder
        </DropdownMenuItem>
      )}

      <DropdownMenuGroup>
        {!isDefaultFiles && (
          <DropdownMenuItem
            id="rename-file-button-filemenu"
            key="rename-file"
            textValue="rename-file"
            //   'bg-[#f1f5f9]' active color
            className={`cursor-pointer `}
            onClick={(e) => {
              e.stopPropagation();
              setSingleFile({ fileName, fileId });
              setModalConfig({
                modalOpen: true,
                modalChildren: <UpdateFileModal folderIdPath={folderIdPath} />,
                modalClass: 'w-[40rem] pt-4 px-6 pb-8',
              });
            }}
          >
            Rename
          </DropdownMenuItem>
        )}

        {!isDefaultFiles && isInMyFiles && (
          <DropdownMenuItem
            id="delete-folder-button-filemenu"
            key="delete-folder"
            textValue="delete-folder"
            //   'bg-[#f1f5f9]' active color
            className={`cursor-pointer `}
            onClick={(e) => {
              e.stopPropagation();
              resetFolder();
              setSingleFile({
                isOpenModal: true,
                fileId,
                fileName,
                method: 'delete',
              });
            }}
          >
            Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
};

export default FileMenus;
