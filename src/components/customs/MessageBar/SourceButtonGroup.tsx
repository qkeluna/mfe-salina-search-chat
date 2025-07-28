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
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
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
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { ContentItem, useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { Share1Icon } from '@radix-ui/react-icons';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import UploadFile from '../Chat/UploadFile';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SearchContent from '../Searchbar/SearchContent';
import UploadVideo from '../UploadVideo/UploadVideo';
import { Flex, TooltipWrapper } from '../Wrappers';

interface Props {
  selectedSearchSource: ContentItem | undefined;
  fileList: File[];
  disableMessageBar: boolean;
  chatroomIdFromParams?: string | null;
  refetchChatroom?: () => void;
  handleFileAttachment?: (uploadType?: 'video' | 'file') => void;
}

const SourceButtonGroup = ({
  selectedSearchSource,
  fileList,
  chatroomIdFromParams,
  refetchChatroom,
  disableMessageBar,
  handleFileAttachment,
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
  const { isSuggestReply, setIsSuggestReply } = useChatroomStore();
  const {
    showAgentSidebar,
    setShowAgentSidebar,
    setActiveIcon,
    setShare,
    share,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setActiveIcon',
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

  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);

  // Handle updating chatroom when suggested replies is toggled
  const handleUpdateChatroom = async ({
    chat_room_id,
    isSuggestedReplyOn,
  }: {
    chat_room_id: string;
    isSuggestedReplyOn: boolean;
  }) => {
    updateChatroomMutation({
      chat_room_id,
      suggested_reply: isSuggestedReplyOn,
    });
  };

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
      className="flex items-center flex-shrink-0"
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
              className="text-text-paragraph rounded-lg h-8 w-8 p-0 hover:bg-hover-button-chat flex-shrink-0"
            />
          </PopoverTrigger>
        </TooltipWrapper>
        <PopoverContent className="p-4 w-auto" align="start">
          <SearchContent />
        </PopoverContent>
      </Popover>

      {/* Agent Selection Button */}
      {!isInProjectRoute && (
        <TooltipWrapper side="top" content="Select Agent">
          <Button
            data-testid="add-agents-button-chatroom"
            id="add-agents-button-chatroom"
            variant="ghost"
            icon={<Icon.Astronaut className="aspect-square" />}
            className="text-xs font-medium h-full p-2 flex items-center gap-1 text-text-paragraph rounded-lg hover:bg-hover-button-chat hover:text-text-paragraph"
            disabled={disableMessageBar}
            onClick={() => {
              setShowAgentSidebar(!showAgentSidebar);
              setActiveIcon(showAgentSidebar ? ['agents'] : []);
            }}
          />
        </TooltipWrapper>
      )}

      {/* File Attachment Button */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className="ml-auto"
          disabled={fileList.length > 3 || disableMessageBar}
        >
          <TooltipWrapper side="top" content="Select attachment">
            <Button
              id="attachments-button-chat"
              variant="ghost"
              icon={<Icon.Plus className="text-text-paragraph size-[18px]" />}
              size="sm"
              className="text-text-paragraph rounded-lg px-[6px] hover:bg-hover-button-chat flex-shrink-0 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:outline-none focus:ring-0 focus:outline-none"
              disabled={fileList.length > 3 || disableMessageBar}
            />
          </TooltipWrapper>
        </DropdownMenuTrigger>
        <DropdownMenuContent id="attachments-dropdown-menu-chat" align="start">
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
                'gap-2 cursor-pointer',
                isInProjectRoute && 'hidden',
              )}
            >
              <Icon.Folder2 className="size-5" />
              {homeLang.searchBar.myFilesLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="add-file-button-chat"
              onClick={() => {
                if (isInProjectRoute) {
                  handleFileAttachment?.('file');
                } else {
                  setUploadFileModalOpen(true);
                }
              }}
              disabled={fileList.length > 3}
              className="gap-2 cursor-pointer hover:bg-hover-button-chat"
            >
              <Icon.File width={20} height={20} color="#050505" />
              {homeLang.searchBar.fileLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="upload-video-button-chat"
              onClick={() => {
                if (isInProjectRoute) {
                  handleFileAttachment?.('video');
                } else {
                  setUploadVideoModalOpen(true);
                }
              }}
              className="gap-2 cursor-pointer hover:bg-hover-button-chat"
            >
              <Icon.Playlist width={20} height={20} color="#050505" />
              {homeLang.searchBar.videoLabel}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* More Options Button */}
      {!isInProjectRoute && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger disabled={disableMessageBar}>
            <TooltipWrapper side="top" content="Select Menu">
              <Button
                data-testid="open-menu-button-chatroom"
                id="open-menu-button-chatroom"
                variant="ghost"
                icon={<Icon.ThreeVerticalDots className="w-[1rem] rotate-90" />}
                size="sm"
                className="h-full p-2 text-text-paragraph rounded-md hover:bg-hover-button-chat hover:text-text-paragraph flex-shrink-0"
                disabled={disableMessageBar}
              />
            </TooltipWrapper>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            id="more-options-dropdown-menu-chat"
            align="start"
          >
            <DropdownMenuGroup>
              <DropdownMenuItem
                data-testid="suggested-replies-div-chatroom"
                id="suggested-replies-div-chatroom"
                onClick={(e) => e.preventDefault()}
                className="gap-2"
              >
                <Flex variant="centered" className="gap-2">
                  <Switch
                    id="suggested-replies-toggle-button-chatroom"
                    checked={isSuggestReply}
                    onCheckedChange={(checked) => {
                      setIsSuggestReply(checked);
                      handleUpdateChatroom({
                        chat_room_id: chatroomIdFromParams!,
                        isSuggestedReplyOn: checked,
                      });
                    }}
                    disabled={disableMessageBar}
                  />
                  <span className="text-sm font-medium truncate">
                    Suggested Replies
                  </span>
                </Flex>
              </DropdownMenuItem>

              <DropdownMenuItem
                data-testid="share-conversation-toggle-chatroom"
                id="share-conversation-toggle-chatroom"
                onClick={() => {
                  handleShareChat({
                    chat_room_id: chatroomIdFromParams || '',
                  });
                }}
                disabled={disableMessageBar}
                className="gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  {isShareLoading ? (
                    <AnimatedLoader
                      className="!me-0 flex-shrink-0 text-text-paragraph"
                      height={15}
                      width={15}
                    />
                  ) : (
                    <Share1Icon />
                  )}
                  <p className="truncate">Share Conversation</p>
                </div>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* My Files Modal */}
      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-w-6xl px-0 pb-0 max-h-[90vh] border-stroke-card">
          <AddMyFilesModal refetch={refetchChatroom} />
        </DialogContent>
      </Dialog>

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadFile />
        </DialogContent>
      </Dialog>

      {/* Video Attachment Modal */}
      <Dialog
        open={uploadVideoModalOpen}
        onOpenChange={(open) => setUploadVideoModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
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
