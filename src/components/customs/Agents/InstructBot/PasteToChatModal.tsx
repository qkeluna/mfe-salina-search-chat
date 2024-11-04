/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import { ChatBubbleIcon } from '@/assets/icons';
import Plus from '@/assets/icons/Plus';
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
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { markDownElements } from '@/hooks/useMarkDown';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import SearchBar2 from '../../Searchbar/Searchbar2';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';

interface Props {
  content: string;
  disabled?: boolean;
}

const PasteToChatModal = ({ content, disabled }: Props) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAgentQuery } = useChatStore(['setAgentQuery']);

  const titleQuery = searchParams.get('ai-query'); // Get the 'ai-query' parameter from the search parameters.

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const { getInfiniteChatrooms, createChatRoom } = bebotChatroomService();

  const {
    mutateAsync: createChatroomMutation,
    isLoading: isCreateChatroomLoading,
  } = useMutation(createChatRoom);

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

  const chatRoomMemo = useMemo(() => {
    // Memoize the chatroom data to avoid unnecessary re-renders.
    if (chatRoomData) {
      return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [chatRoomData]);

  // Function to add notes to a chatroom
  const handleAddToChatroom = (chatroomId: string) => {
    try {
      setAgentQuery({ query: content, aiSearch: true });
      navigate(`${MAIN_ROUTES.CHAT}?rid=${chatroomId}`);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    }
  };

  // Function to create a chatroom and handle errors.
  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({
        is_ai_search: true,
      });

      handleAddToChatroom(response.chat_room_id); // Add notes to the created room after creating it.
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]); // Fetch the next page of chatrooms when the bottom element is in view.

  return (
    <DropdownMenu>
      <TooltipWrapper side="bottom" content="Paste in chat">
        <DropdownMenuTrigger asChild>
          <Button
            id="chat-with-notes-button-modal"
            variant="ghost"
            className="rounded-full py-0 px-2.5 hover:bg-hover-main"
            icon={<ChatBubbleIcon className="size-4 stroke-text-paragraph" />}
            disabled={isCreateChatroomLoading || disabled}
          />
        </DropdownMenuTrigger>
      </TooltipWrapper>

      <DropdownMenuContent
        className="px-0 ml-4 overflow-hidden w-52"
        align="start"
      >
        <DropdownMenuGroup className="space-y-3.5 mb-2">
          <DropdownMenuLabel>
            <SearchBar2 className="relative w-full font-normal" />
          </DropdownMenuLabel>
          <DropdownMenuItem
            id="new-chat-item-chatnotes"
            onClick={() => {
              handleCreateChatroom();
            }}
            className="mx-2 text-xs font-medium bg-gray-200 rounded-md cursor-pointer text-secondary-500"
          >
            {' '}
            <Plus color="black" className="w-4 h-4 mr-2" /> New Chat
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="bg-gray-500" />
        <div className="pt-3 max-h-[260px] min-h-fit scrollbar rounded-md focus:bg-transparent px-2 space-y-3 flex flex-col ">
          {chatRoomMemo?.length === 0 && (
            <p className="pb-2 text-xs text-center text-textPrimary-400">
              Nothing to see here.
            </p>
          )}
          {chatRoomMemo?.map((item) => (
            <div
              className="w-full hover:bg-gray-200 duration-300 rounded-md cursor-pointer px-2 py-0.5"
              key={`room-${item._id}`}
              onClick={() => {
                handleAddToChatroom(item._id);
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
              <Skeleton className="w-full h-8" key="skeleton" />
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PasteToChatModal;
