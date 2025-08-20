/**
 * ChatwithNotesModal component provides a user interface for interacting with notes
 * through a chat-like interface. It includes functionalities for creating new chatrooms,
 * adding notes to chatrooms, and displaying existing chatrooms.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {boolean} props.isButtonDisabled - Determines if the chat button should be disabled.
 * @param {string} props.theme - The current theme of the application.
 * @param {boolean} props.isInDocument - Indicates if the component is used within a document.
 * @param {boolean} props.IsInChat - Indicates if the component is used within a chat.
 * @param {Array} props.chatRoomMemo - An array of chatroom objects.
 * @param {boolean} props.hasNextPage - Indicates if there are more chatrooms to load.
 * @param {Function} props.handleCreateChatroom - Function to handle the creation of a new chatroom.
 * @param {Function} props.handleAddNotesToChatroom - Function to handle adding notes to a chatroom.
 * @param {Ref} props.bottomRef - A reference to the bottom of the chatroom list for infinite scrolling.
 */
/* eslint-disable react/jsx-no-undef */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { markDownElements } from '@/hooks/useMarkDown';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import SearchBar from '../Searchbar/Searchbar2';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';

interface ChatwithNotesModalProps {
  notedIdProp?: string;
}

const ChatwithNotesModal = ({ notedIdProp }: ChatwithNotesModalProps) => {
  const [searchParams] = useSearchParams();
  const { noteId } = useParams();
  const { setActiveIcon } = useMainStore(['setActiveIcon']);
  const { theme } = useTheme();

  const { pathname } = useLocation();
  const IsInChat = pathname.includes('chat');
  const isInDocument = pathname.includes('document');

  const titleQuery = searchParams.get('ai-query'); // Get the 'ai-query' parameter from the search parameters.

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const navigate = useNavigate();

  const { getInfiniteChatrooms, createChatRoom, addNotesToChatroom } =
    bebotChatroomService();
  const { selectedNote, currentNote } = useNotesStore();
  const [isButtonDisabled, setIsButtonDisabled] = useState<boolean>(false);
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const { mutateAsync: addNotesToChatroomMutation } =
    useMutation(addNotesToChatroom);

  /**
   * Fetch infinite chatrooms with the given payload.
   */
  const {
    data: chatRoomData,
    fetchNextPage,
    hasNextPage,
  } = getInfiniteChatrooms({
    payload: {
      sort: 'date-updated-desc',
      title: titleQuery!,
      limit: 10,
      page: 1,
    },
    enabled: true,
  }); // Fetch infinite chatrooms with the given payload.

  /**
   * Memoize the chatroom data to avoid unnecessary re-renders.
   */
  const chatRoomMemo = useMemo(() => {
    // Memoize the chatroom data to avoid unnecessary re-renders.
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  /**
   * Function to add notes to a chatroom.
   */
  const handleAddNotesToChatroom = async (chatroomId: string) => {
    if (selectedNote?.content.trim() === '') {
      toast({
        title: 'Error',
        description: 'Please provide a content',
        variant: 'destructive',
      });
      return;
    }

    try {
      await addNotesToChatroomMutation({
        chat_room_id: chatroomId,
        note_ids: [noteId || notedIdProp!],
      });
      setActiveIcon(['files']);
      navigate(`${MAIN_ROUTES.CHAT}?rid=${chatroomId}&sidebar=true`);
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * Function to create a chatroom and handle errors.
   */
  const handleCreateChatroom = async () => {
    if (selectedNote?.content.trim() === '') {
      toast({
        title: 'Error',
        description: 'Please provide a content',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await createChatroomMutation({
        is_ai_search: true,
      });

      handleAddNotesToChatroom(response.data); // Add notes to the created room after creating it.
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    }
  };

  const getTextFromHtml = (htmlString: string) => {
    return htmlString.replace(/<\/?[^>]+(>|$)/g, '').trim();
  };

  /**
   * Fetch the next page of chatrooms when the bottom element is in view.
   */
  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]); // Fetch the next page of chatrooms when the bottom element is in view.

  useEffect(() => {
    const content = currentNote || '';
    const textContent = getTextFromHtml(content);

    if (textContent.length < 500) {
      setIsButtonDisabled(true);
    } else {
      setIsButtonDisabled(false);
    }
  }, [currentNote]);

  return (
    <DropdownMenu>
      <HoverCard>
        <HoverCardTrigger>
          <DropdownMenuTrigger asChild>
            <Button
              id="chat-with-notes-button-modal"
              variant="secondary"
              size="sm"
              className={cn(
                'border-none bg-[#333333] px-2 py-1.5',
                theme !== 'light' &&
                  'border-stroke-card bg-background-main hover:bg-hover-card',
                theme !== 'light' &&
                  (isInDocument || IsInChat) &&
                  'bg-home-card',
              )}
              icon={<Icon.Plus color="white" className="size-4" />}
              disabled={isButtonDisabled}
            >
              <p>Chat with Note</p>
            </Button>
          </DropdownMenuTrigger>
        </HoverCardTrigger>
        {isButtonDisabled && (
          <HoverCardContent
            className="w-[180px] translate-x-7 px-2 py-1"
            side="bottom"
          >
            <p>Your note must be greater than 500 characters.</p>
          </HoverCardContent>
        )}
      </HoverCard>
      <DropdownMenuContent
        className="ml-4 w-52 overflow-hidden px-0"
        align="start"
      >
        <DropdownMenuGroup className="mb-2 space-y-3.5">
          <DropdownMenuLabel>
            <SearchBar className="relative w-full font-normal" />
          </DropdownMenuLabel>
          <HoverCard>
            <HoverCardTrigger>
              <DropdownMenuItem
                id="new-chat-item-chatnotes"
                disabled
                onClick={() => {
                  handleCreateChatroom();
                }}
                className="mx-2 cursor-pointer rounded-md bg-home-card text-xs font-medium text-text-paragraph"
              >
                {' '}
                <Icon.Plus className="mr-2 h-4 w-4" /> New Chat
              </DropdownMenuItem>
            </HoverCardTrigger>
            <HoverCardContent
              className="-mt-[20px] w-fit px-2 py-1"
              align="center"
            >
              <p>Coming soon!.</p>
            </HoverCardContent>
          </HoverCard>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="bg-gray-500" />
        <div className="scrollbar flex max-h-[260px] flex-col space-y-3 rounded-md px-2 pt-3 focus:bg-transparent">
          {chatRoomMemo?.length === 0 && (
            <p className="pb-2 text-center text-xs text-textPrimary-400">
              Nothing to see here.
            </p>
          )}
          {chatRoomMemo?.map((item) => (
            <div
              className="w-full cursor-pointer rounded-md px-2 py-0.5 duration-300 hover:bg-home-card"
              key={`room-${item._id}`}
              onClick={() => {
                handleAddNotesToChatroom(item._id);
              }}
            >
              <p className="text-xs font-semibold">
                {item.title || 'New Chat'}{' '}
              </p>
              <p className="text-xxs">
                <ReactMarkdown
                  className="line-clamp-2"
                  children={item.description || ''}
                  remarkPlugins={[remarkGfm]}
                  components={markDownElements({
                    customP: 'text-[.75rem] m-0 p-0',
                    customA:
                      'mb-6 text-[.9rem] leading-[1.5rem] underline break-words',
                  })}
                />
              </p>
            </div>
          ))}
          {hasNextPage && (
            <div ref={bottomRef} className="h-10 pb-2">
              <SkeletonComponent height={32} width="100%" key="skeleton" />
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ChatwithNotesModal;
