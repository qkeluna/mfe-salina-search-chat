/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Attachment, ClockOutlined } from '@/assets/icons';
// import AvatarLoader from '@/assets/lottie-files/lottie-image-loader.json';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { markDownElements } from '@/hooks/useMarkDown';
import { IFiles } from '@/lib/typings/IFile';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
// import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { MoreVertical } from 'lucide-react'; // Bookmark
import { DateTime } from 'luxon';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { cn } from '@/lib/utils';
import {
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import AttachmentModal from './AttachmentModal';
import EditCard from './EditCard';
import MoveToCollectionModal from './MoveToCollectionModal';

interface OutletContext {
  refetchFolder: () => void;
}

type Props = {
  // image: string | null;
  name:
    | string
    | {
        conversation_name: string;
        chatroom_image_url: string;
        main_keywords: Array<string>;
      };
  description: string;
  date_created: string;
  id: string;
  // folderId?: string | null;
  // fileId?: string;
  fromModal?: boolean;
  attachments?: IFiles[];
  isInsideFolder?: boolean;
  refetchChatRooms?: () => void;
};

const ItemCard = ({
  name,
  description,
  date_created,
  id,
  // folderId,
  // fileId,
  fromModal,
  attachments,
  isInsideFolder,
  refetchChatRooms,
}: Props) => {
  const {
    // setMoveModalOpen,
    setSelectedChatId,
    selectedChatId,
    isBulkDelete,
    selectedChatrooms,
    setSelectedChatrooms,
    setOpenDeleteDialog,
  } = useChatDashboardStore();
  const { setShowAgentSidebar, setModalConfig } = useMainStore([
    'setShowAgentSidebar',
    'setModalConfig',
  ]);
  const { setSelectedAgent } = useChatroomStore();
  // const { setCurrentFileId } = useFileStore();
  // const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();

  const { pathname, state } = useLocation();
  const isInChat = pathname.includes('document/chat');
  const isInChatWithDocumentRoute = pathname.includes('/document');
  // const isInTranslate = pathname.includes('document/translate');
  const isInMakeWithAIVideo = pathname.includes('video/makewithai');
  const isInSentence = pathname.includes('video/sentence');

  const context = isInChat ? null : useOutletContext<OutletContext>();
  const refetchFolder = context ? context.refetchFolder : undefined;

  const createdDate = DateTime.fromFormat(
    date_created,
    'yyyy-MM-dd HH:mm:ss'
  ).plus({ hour: 8 });
  const relativeCreatedDate = createdDate.toRelative();

  const isSelectedForBulkDelete = selectedChatrooms.includes(id);

  const handleNavigate = () => {
    if (!isBulkDelete) {
      if (isInChatWithDocumentRoute || isInMakeWithAIVideo || isInSentence) {
        setSearchParams(
          (prev) => {
            prev.set('rid', id);
            return prev;
          },
          {
            replace: true,
            state: { ...state },
          }
        );

        return;
      }

      window.location.href = `${MAIN_ROUTES.CHAT}?rid=${id}`;
      setShowAgentSidebar(false);
      setSelectedAgent(undefined);
    } else if (isSelectedForBulkDelete && isBulkDelete) {
      const filteredArray = selectedChatrooms.filter((item) => item !== id);
      setSelectedChatrooms(filteredArray);
    } else if (!isSelectedForBulkDelete && isBulkDelete) {
      setSelectedChatrooms([...selectedChatrooms, id]);
    }
  };

  // console.log(selectedChatrooms);

  const fromModalSelection = () => {
    if (!selectedChatId.includes(id) && selectedChatId.length === 0) {
      setSelectedChatId([id]);
    } else if (!selectedChatId.includes(id) && selectedChatId.length > 0) {
      setSelectedChatId([...selectedChatId, id]);
    } else {
      const filteredArray = selectedChatId.filter((item) => item !== id);
      setSelectedChatId(filteredArray);
    }
  };

  return (
    <div
      className={cn(
        'hover:shadow-lg duration-500 p-4 shadow-sm border-stroke-card bg-card-main hover:bg-hover-card border transition-all rounded-md cursor-pointer relative overflow-hidden group text-text-paragraph',
        isSelectedForBulkDelete && 'bg-hover-dropdown'
      )}
      onClick={() => {
        if (fromModal) {
          fromModalSelection();
          return;
        }
        handleNavigate();
      }}
      // onClick={() => {
      //   if (isSelectedForBulkDelete && isBulkDelete) {
      //     const filteredArray = selectedChatrooms.filter((item) => item !== id);
      //     setSelectedChatrooms(filteredArray);
      //   } else if (!isSelectedForBulkDelete && isBulkDelete) {
      //     setSelectedChatrooms([...selectedChatrooms, id]);
      //   }
      // }}
    >
      <div className="space-y-1">
        <div className="mb-2">
          <div
            className=""
            // onClick={() => {
            //   if (fromModal) {
            //     fromModalSelection();
            //     return;
            //   }
            //   handleNavigate();
            // }}
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-semibold bg-red-500/0 w-full text-[1.1rem] truncate">
                {typeof name === 'string' ? name : name.conversation_name}
              </p>

              {!fromModal &&
                attachments?.length !== 0 &&
                !isInChatWithDocumentRoute && (
                  <TooltipWrapper content="View Attachments">
                    <Button
                      id="view-attachments-button-item-card"
                      className={cn(
                        'p-[.1rem] h-min bg-red-500/0 rounded-full'
                        // isInChatWithDocumentRoute && 'hidden',
                      )}
                      variant="ghost"
                      icon={<Attachment className="w-[1.5rem]" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <AttachmentModal attachments={attachments} />
                          ),
                          modalClass: 'w-[min(90%,30rem)] overflow',
                        });
                      }}
                    />
                  </TooltipWrapper>
                )}
            </div>
            {description && (
              <ReactMarkdown
                className="line-clamp-4 text-text-paragraph"
                children={description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP: 'text-[.75rem]',
                  customA:
                    'mb-6 text-[.9rem] leading-[1.5rem] underline break-words',
                })}
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between w-full">
          <span className="flex items-center justify-center gap-1 text-xxs">
            <ClockOutlined
              width={12}
              height={12}
              className="text-text-paragraph"
            />
            {relativeCreatedDate}
          </span>

          <div className="flex items-center justify-end">
            {!fromModal && (
              <DropdownMenu>
                <TooltipWrapper content="More Options">
                  <DropdownMenuTrigger
                    asChild
                    className="cursor-pointer"
                    id="more-options-button-item-card"
                  >
                    <MoreVertical className="h-4 font-normal rotate-90 cursor-pointer" />
                  </DropdownMenuTrigger>
                </TooltipWrapper>

                <DropdownMenuContent
                  className="w-auto p-1 bg-background-main rounded-md shadow-sm"
                  align="start"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      id="edit-button-item-card"
                      key="edit-item-card"
                      textValue="Edit"
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();

                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <EditCard
                              cardId={id}
                              cardName={name}
                              // refetch={refetch}
                            />
                          ),
                          modalClass: 'w-[min(90%,30rem)] p-0 overflow',
                        });
                      }}
                    >
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      id="delete-button-item-card"
                      key="delete-item-card"
                      textValue="delete"
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();

                        if (!isBulkDelete && !isSelectedForBulkDelete) {
                          setSelectedChatrooms([id]);
                          setOpenDeleteDialog(true);
                        }

                        setOpenDeleteDialog(true);
                      }}
                    >
                      Delete
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      id="add-to-bookmark-button-item-card"
                      key="add-to-bookmark-collection"
                      textValue="add to collection"
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();

                        setSelectedChatId([id]);
                        // setMoveModalOpen(true);

                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <MoveToCollectionModal
                              isInsideFolder={isInsideFolder}
                              refetchSideFolders={refetchFolder}
                              refetchChatroom={refetchChatRooms}
                            />
                          ),
                          modalClass:
                            'w-[min(90%,40rem)] pt-4 px-6 pb-8 overflow',
                          // onClose: () => {
                          //   // walkthroughDone();
                          //   console.log('done');
                          // },
                        });
                      }}
                    >
                      Add to collection
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      <div className="absolute aspect-square w-[2rem] rotate-45 bg-primary-500 transition-all opacity-0 group-hover:opacity-[1] left-0 top-0 -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
};

export default ItemCard;
