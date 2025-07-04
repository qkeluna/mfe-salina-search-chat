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
import { Skeleton } from '@/components/ui/skeleton';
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
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import SearchBar from '../Searchbar/Searchbar2';

interface ChatwithNotesModalProps {
  notedIdProp?: string;
}

const ChatwithNotesModal = ({ notedIdProp }: ChatwithNotesModalProps) => {
  const [searchParams] = useSearchParams();
  const { noteId } = useParams();
  const { setShowActivitySidebar } = useMainStore(['setShowActivitySidebar']);
  const { theme } = useTheme();

  const { pathname } = useLocation();
  const IsInChat = pathname.includes('chat');
  const isInDocument = pathname.includes('document');

  const titleQuery = searchParams.get('ai-query'); // Get the 'ai-query' parameter from the search parameters.

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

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
      setShowActivitySidebar(false);
      window.location.href = `${MAIN_ROUTES.CHAT}?rid=${chatroomId}&sidebar=true`;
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
                'px-2 py-1.5 bg-[#333333] border-none',
                theme !== 'light' &&
                  'bg-background-main border-stroke-card hover:bg-hover-card',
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
            className="px-2 py-1 w-[180px] translate-x-7"
            side="bottom"
          >
            <p>Your note must be greater than 500 characters.</p>
          </HoverCardContent>
        )}
      </HoverCard>
      <DropdownMenuContent
        className="w-52 ml-4 px-0 overflow-hidden"
        align="start"
      >
        <DropdownMenuGroup className="space-y-3.5 mb-2">
          <DropdownMenuLabel>
            <SearchBar className="w-full relative font-normal" />
          </DropdownMenuLabel>
          <HoverCard>
            <HoverCardTrigger>
              <DropdownMenuItem
                id="new-chat-item-chatnotes"
                disabled
                onClick={() => {
                  handleCreateChatroom();
                }}
                className="bg-home-card cursor-pointer mx-2 text-xs rounded-md font-medium text-text-paragraph"
              >
                {' '}
                <Icon.Plus className="w-4 h-4 mr-2" /> New Chat
              </DropdownMenuItem>
            </HoverCardTrigger>
            <HoverCardContent
              className="px-2 py-1 w-fit -mt-[20px]"
              align="center"
            >
              <p>Coming soon!.</p>
            </HoverCardContent>
          </HoverCard>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="bg-gray-500" />
        <div className="pt-3 max-h-[260px] min-h-fit scrollbar rounded-md focus:bg-transparent px-2 space-y-3 flex flex-col ">
          {chatRoomMemo?.length === 0 && (
            <p className="text-xs text-textPrimary-400 text-center pb-2">
              Nothing to see here.
            </p>
          )}
          {chatRoomMemo?.map((item) => (
            <div
              className="w-full hover:bg-home-card duration-300 rounded-md cursor-pointer px-2 py-0.5"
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
            <div ref={bottomRef} className="pb-2 h-10">
              <Skeleton className="h-8 w-full" key="skeleton" />
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ChatwithNotesModal;
