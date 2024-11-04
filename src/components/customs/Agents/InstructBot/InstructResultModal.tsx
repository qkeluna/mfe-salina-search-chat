/* eslint-disable no-nested-ternary */
// /* eslint-disable react/no-unescaped-entities */
// import React from 'react';
// import ClockIcon from '@/assets/icons/ClockIcon';
// import EditIcon from '@/assets/icons/EditIcon';
// import StarFilledIcon from '@/assets/icons/StarFilledIcon';
// import DeleteIcon from '@/assets/icons/DeleteIcon';
// import { Copy } from '@/assets/icons';
import ClockIcon from '@/assets/icons/ClockIcon';
import CopyWithAi from '@/assets/icons/CopyWithAi';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { markDownElements } from '@/hooks/useMarkDown';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { copyText } from '@/lib/helpers/copyText';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import LazyLoader from '../../AnimatedLoader/LazyLoader';
import Heading from '../../Typography/Heading';
import SubHeading from '../../Typography/SubHeading';
import { Flex } from '../../Wrappers';
import PasteToChatModal from './PasteToChatModal';

const InstructResultModal = () => {
  const parentRef = useRef<HTMLDivElement>(null);
  const { chat, setBuboyResponse, buboyResponse } = useChatStore([
    'chat',
    'setBuboyResponse',
    'buboyResponse',
  ]);
  const scrollToBottom = useScrollToBottom();

  useEffect(() => {
    if (chat.buboyBotIsTyping && parentRef && parentRef.current) {
      setBuboyResponse(chat.buboyChatJoinedTextResponse);
      scrollToBottom(parentRef);
    }
  }, [chat.buboyChatJoinedTextResponse]);

  return (
    <div
      ref={parentRef}
      className=" h-[calc(100vh-275px)] w-full overflow-auto scrollbar"
    >
      {buboyResponse.length > 0 || chat.buboyBotIsTyping ? (
        <Flex className="bg-background-main rounded-md w-auto">
          {buboyResponse.length > 0 ? (
            <div className="rounded-md border border-stroke-card p-2 flex flex-col gap-2 w-full">
              <Flex variant="betweenCentered">
                <Flex variant="startCentered" className="h-full gap-2">
                  <HoverCard openDelay={300}>
                    <HoverCardTrigger asChild className="items-center">
                      <span className="cursor-pointer">
                        <ClockIcon className="w-4 text-icon-main" />
                      </span>
                    </HoverCardTrigger>
                    <HoverCardContent
                      className="flex px-2 py-1 w-fit lg:hidden"
                      align="center"
                    >
                      Just now
                    </HoverCardContent>
                  </HoverCard>

                  <p className="hidden text-sm lg:flex">Just now</p>
                </Flex>
                <Flex variant="endCentered">
                  <PasteToChatModal
                    content={buboyResponse}
                    disabled={chat.buboyBotIsTyping}
                  />
                  <HoverCard openDelay={0}>
                    <HoverCardTrigger asChild>
                      <Button
                        id="copy-button-instruct"
                        onClick={() => copyText(buboyResponse)}
                        variant="ghost"
                        className="rounded-full py-0 px-2.5"
                        icon={<CopyWithAi className="w-4 h-4" />}
                        disabled={chat.buboyBotIsTyping}
                      />
                    </HoverCardTrigger>
                    <HoverCardContent
                      className="px-2 py-1 w-fit"
                      align="center"
                    >
                      Copy
                    </HoverCardContent>
                  </HoverCard>
                </Flex>
              </Flex>
              <div className="text-sm break-words truncate w-full">
                <ReactMarkdown
                  children={buboyResponse}
                  remarkPlugins={[remarkGfm]}
                  components={markDownElements({
                    id: 'buboy',
                  })}
                />
              </div>
            </div>
          ) : (
            <div className="h-[2rem] bg-red-500/0 w-full flex justify-center items-center">
              <LazyLoader />
            </div>
          )}
        </Flex>
      ) : (
        <Flex className="flex-1 bg-background-main p-2 flex-col px-4 rounded-md w-full relative min-h-[200px] justify-center items-center">
          <Heading level={5} className="font-bold">
            No Results yet!
          </Heading>
          <SubHeading level={6} className="text-gray-600 text-center">
            Click on Generate to start generating results
          </SubHeading>
        </Flex>
      )}
    </div>
  );
};

export default InstructResultModal;
