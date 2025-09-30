import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import useMoveTime from '@/hooks/useMoveTime';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { ContentItem, useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SearchContent from '../Searchbar/SearchContent';
import UploadVideo from '../UploadVideo/UploadVideo';
import { TooltipWrapper } from '../Wrappers';

interface Props {
  selectedSearchSource: ContentItem | undefined;
  fileList: File[];
  disableMessageBar: boolean;
  chatroomIdFromParams?: string | null;
  refetchChatroom?: () => void;
}

const SourceButtonGroup = ({
  selectedSearchSource,
  fileList,
  chatroomIdFromParams,
  refetchChatroom,
  disableMessageBar,
}: Props) => {
  // Stores
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();
  const {
    uploadFileModalOpen,
    setUploadFileModalOpen,
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
  } = useChatStore([
    'uploadFileModalOpen',
    'uploadVideoModalOpen',
    'setUploadFileModalOpen',
    'setUploadVideoModalOpen',
  ]);
  const {
    // showAgentSidebar,
    // setShowAgentSidebar,
    // toggleActiveIcon,
    setShare,
    share,
  } = useMainStore([
    // 'showAgentSidebar',
    // 'setShowAgentSidebar',
    // 'toggleActiveIcon',
    'setShare',
    'share',
  ]);

  // Hooks
  const { handleVideoControls } = useMoveTime();

  const { pathname } = useLocation();
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);

  // Services and Mutations
  const { shareChat } = chatHistoryService();
  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);

  // Handle sharing of messages
  const handleShareChat = (payload: IShareChatRequestPayload) => {
    if (!chatroomIdFromParams || chatroomIdFromParams === '') {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: 'Chatroom ID is required to share conversation',
      });
      return;
    }

    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({
          ...share,
          shareLink: response.data.share_id,
          shareModalOpen: true,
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

  return (
    <div
      id="source-button-group-chat"
      className="flex flex-shrink-0 items-center"
    >
      {/* Search Source Button */}
      <Popover>
        <TooltipWrapper side="top" content="Sources">
          <PopoverTrigger asChild>
            <Button
              id="source-button-chat"
              icon={
                selectedSearchSource ? (
                  <span>{selectedSearchSource.icon}</span>
                ) : (
                  <Icon.SalinaBot className="h-4 w-4" />
                )
              }
              size="sm"
              variant="ghost"
              className="h-8 w-8 flex-shrink-0 rounded-lg p-0 text-text-paragraph hover:bg-hover-button-chat"
            />
          </PopoverTrigger>
        </TooltipWrapper>
        <PopoverContent className="w-auto p-4" align="start">
          <SearchContent />
        </PopoverContent>
      </Popover>

      {/* Agent Selection Button - Temporarily hidden - uncomment to restore */}
      {/* {!isInProjectRoute && (
        <TooltipWrapper side="top" content="Select Agent">
          <Button
            data-testid="add-agents-button-chatroom"
            id="add-agents-button-chatroom"
            variant="ghost"
            icon={<Icon.Astronaut className="aspect-square" />}
            className="flex h-full items-center gap-1 rounded-lg p-2 text-xs font-medium text-text-paragraph hover:bg-hover-button-chat hover:text-text-paragraph"
            disabled={disableMessageBar}
            onClick={() => {
              toggleActiveIcon({
                value: 'agents',
                pathname,
              });
              setShowAgentSidebar(!showAgentSidebar);
            }}
          />
        </TooltipWrapper>
      )} */}

      {/* File Attachment Button */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className="ml-auto"
          disabled={fileList.length > 3 || disableMessageBar}
        >
          <TooltipWrapper side="top" content="Select Attachment">
            <Button
              id="attachments-button-chat"
              variant="ghost"
              icon={<Icon.Plus className="size-[18px] text-text-paragraph" />}
              size="sm"
              className="flex-shrink-0 rounded-lg px-[6px] text-text-paragraph hover:bg-hover-button-chat focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent"
              disabled={fileList.length > 3 || disableMessageBar}
            />
          </TooltipWrapper>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          id="attachments-dropdown-menu-chat"
          align="start"
          className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
        >
          <DropdownMenuGroup>
            <DropdownMenuItem
              data-testid="my-files-button-chatroom"
              id="my-files-button-chatroom"
              onClick={() => {
                setAddMyFilesModalOpen(true);
                handleVideoControls({ playVideo: false });
              }}
              disabled={fileList.length > 3}
              className={cn(
                'cursor-pointer gap-2',
                isInProjectRoute && 'hidden',
              )}
            >
              <Icon.Folder2 className="size-5" />
              {homeLang.searchBar.myFilesLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="add-file-button-chat"
              onClick={() => {
                setUploadFileModalOpen(true);
              }}
              disabled={fileList.length > 3}
              className="cursor-pointer gap-2 hover:bg-hover-button-chat"
            >
              <Icon.File width={20} height={20} color="#050505" />
              {homeLang.searchBar.fileLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="upload-video-button-chat"
              onClick={() => {
                setUploadVideoModalOpen(true);
              }}
              className="cursor-pointer gap-2 hover:bg-hover-button-chat"
            >
              <Icon.Playlist width={20} height={20} color="#050505" />
              {homeLang.searchBar.videoLabel}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* More Options Button */}
      {!isInProjectRoute && (
        <TooltipWrapper side="top" content="Share Conversation">
          <Button
            data-testid="share-conversation-toggle-chatroom"
            id="share-conversation-toggle-chatroom"
            onClick={() => {
              handleShareChat({
                chat_room_id: chatroomIdFromParams || '',
              });
            }}
            variant="ghost"
            disabled={disableMessageBar}
            className="flex h-full items-center gap-1 rounded-lg p-2 text-xs font-medium text-text-paragraph hover:bg-hover-button-chat hover:text-text-paragraph"
            icon={
              isShareLoading ? (
                <AnimatedLoader
                  className="!me-0 flex-shrink-0 text-text-paragraph"
                  height={15}
                  width={15}
                />
              ) : (
                <Icon.Share className="aspect-square size-[18px]" />
              )
            }
          />
        </TooltipWrapper>
      )}

      {/* My Files Modal */}
      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl border-stroke-card px-0 pb-0">
          <AddMyFilesModal refetch={refetchChatroom} />
        </DialogContent>
      </Dialog>

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="w-full max-w-[570px] border-stroke-card p-2 text-text-paragraph focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent">
          <UploadVideo
            canUploadDocuments
            uploadFrom={isInProjectRoute ? 'project' : 'chat'}
          />
        </DialogContent>
      </Dialog>

      {/* Video Attachment Modal */}
      <Dialog
        open={uploadVideoModalOpen}
        onOpenChange={(open) => setUploadVideoModalOpen(open)}
      >
        <DialogContent className="w-full max-w-[570px] border-stroke-card p-2 text-text-paragraph focus-visible:border-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent">
          <UploadVideo
            canUploadVideos
            uploadFrom={isInProjectRoute ? 'project' : 'chat'}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SourceButtonGroup;
