/* eslint-disable no-underscore-dangle */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import AgentSelected from '@/components/customs/Chat/AgentSelected';
import BotChat from '@/components/customs/Chat/BotChat';
import SourceCard from '@/components/customs/Chat/SourceCard';
import UserChat from '@/components/customs/Chat/UserChat';
import ErrorPage from '@/components/customs/Errors/ErrorPage';
import PdfViewer from '@/components/customs/PdfViewer/PdfViewer';
import Heading from '@/components/customs/Typography/Heading';
import { Modal } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getInitials } from '@/lib/helpers/getInitials';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { IContinueChatRequestPayload } from '@/lib/typings/IBebotChatHistory';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { scrapedLinkSchema } from '@/schema/bebot';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { shareStore } from '@/zustand/stores/shareStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GrAdd, GrLinkNext } from 'react-icons/gr';
import { useInView } from 'react-intersection-observer';
import { useMutation } from 'react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Login } from '../auths';

const ShareChat = () => {
  const { getSharedChat, continueChat } = chatHistoryService();
  const { user } = useAuthStore();
  const {
    isWaitingContinueChat,
    setIsWaitingContinueChat,
    isNewChatClicked,
    setIsNewChatClicked,
  } = shareStore();

  const [searchParams] = useSearchParams();
  const token = searchParams.get('shareid');

  // const [isHistoryLoaded, setisHistoryLoaded] = useState(false);
  // const [imageModalOpen, setImageModalOpen] = useState(false);
  const [openSourceModal, setOpenSourceModal] = useState(false);
  const [scrapedLinks] = useState<Array<z.infer<typeof scrapedLinkSchema>>>();
  // const [previewImageUrl, setPreviewImageUrl] = useState('');
  // const [isUserVerified, setIsUserVerified] = useState(false);

  const { ref: bottomRef, inView: bottomInview } = useInView({
    threshold: 0,
  });
  const chatRef = useRef<HTMLDivElement>(null);

  // Get shared chat history
  const {
    data: sharedHistory,
    isLoading,
    fetchNextPage,
    hasNextPage,
    error: sharedHistoryError,
  } = getSharedChat({
    payload: { share_id: token!, page: 1 },
    enabled: !!token,
    retry: 1,
  });

  // Memoized chat history
  const chatHistory = useMemo(() => {
    if (sharedHistory) {
      return sharedHistory.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [sharedHistory]);

  const navigate = useNavigate();
  const shareid = searchParams.get('shareid');
  const { setModalConfig, showPdfViewer } = useMainStore([
    'setModalConfig',
    'showPdfViewer',
  ]);

  const { mutateAsync: continueChatMutation, isLoading: isContinueLoading } =
    useMutation(continueChat);

  // Process continue chat
  const processContinueChat = async (payload: IContinueChatRequestPayload) => {
    const isOwner = user._id === chatHistory[0]?.user_id;
    if (isOwner) {
      navigate(`${MAIN_ROUTES.CHAT}?rid=${payload.chat_room_id}`);
    } else {
      const chatroomresponse = await continueChatMutation({
        share_id: payload.share_id,
      });
      navigate(`${MAIN_ROUTES.CHAT}?rid=${chatroomresponse.chat_room_id}`);
    }
  };

  // Handle continue chat
  const handleContinueChat = async (payload: IContinueChatRequestPayload) => {
    try {
      if (!user.is_user_verified) {
        sessionStorage.setItem('continueChatPayload', JSON.stringify(payload)); // Store payload in session storage
        setModalConfig({
          modalOpen: true,
          modalChildren: <Login />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        await processContinueChat(payload);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Infinite scroll
  useEffect(() => {
    if (bottomInview) {
      if (chatRef && chatRef.current && hasNextPage) {
        fetchNextPage();

        setTimeout(() => {
          if (chatRef && chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight - 10;
          }
        }, 0);
      }
    }
  }, [bottomInview, chatRef, fetchNextPage, hasNextPage]);

  // Fetch continue chat payload
  useEffect(() => {
    const fetchContinueChatPayload = async () => {
      const storedPayload = sessionStorage.getItem('continueChatPayload'); // Get stored payload from session storage
      if (storedPayload) {
        try {
          const payload = JSON.parse(storedPayload);
          await processContinueChat({
            share_id: payload.share_id,
            chat_room_id: payload.chat_room_id,
          });
          setIsWaitingContinueChat(false);
          sessionStorage.removeItem('continueChatPayload');
        } catch (error) {
          console.error(error);
        }
      }
    };

    fetchContinueChatPayload();
  }, [user.is_user_verified, !isNewChatClicked]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      const { scrollHeight } = chatRef.current;

      if (isContinueLoading) {
        chatRef.current.scrollTop = scrollHeight;
      }
    }
  }, [chatRef, isContinueLoading]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen -mt-20 flex justify-center items-center bg-white">
        <AnimatedLoader
          className="!me-0 aspect-square text-text-paragraph"
          height={25}
          width={25}
        />
      </div>
    );
  }

  if (isWaitingContinueChat) {
    return (
      <div className="h-screen w-screen -mt-20 flex justify-center items-center bg-white" />
    );
  }

  if (!token || sharedHistoryError || chatHistory.length === 0) {
    return <ErrorPage />;
  }

  return (
    <div className="relative flex justify-center w-full bg-input-and-foreground-main">
      <div
        className={`${user.token ? 'h-[calc(100vh-150px)] px-4' : 'h-[calc(100vh-150px)] px-8 2xl:ml-16 md:px-0'}  w-full rounded-md justify-center flex overflow-x-hidden ${
          showPdfViewer ? '2xl:px-[100px]' : '2xl:px-[400px]'
        } pt-3 scrollbar`}
        ref={chatRef}
      >
        <div className="w-full h-full max-w-[40rem] flex flex-col">
          {chatHistory.length > 0 &&
            chatHistory.map((message, index) => (
              <div ref={index === chatHistory.length - 1 ? bottomRef : null}>
                {message.role === 'user' ? (
                  <div>
                    {isLoading ? (
                      <AnimatedLoader className="text-text-paragraph" />
                    ) : (
                      <UserChat
                        isShare
                        message={message.content}
                        key={message._id}
                        id={message._id}
                        file={
                          message.files && message.files.length > 0
                            ? message.files
                            : undefined
                        }
                        isLoading
                      />
                    )}
                  </div>
                ) : (
                  <BotChat
                    isShare
                    id={message._id}
                    message={message.content.replace(/~/g, '')}
                    key={message._id}
                    suggestedReplies={message.suggested_replies}
                    //   handleQuery={handleQuery}
                    //   setMessages={setMessages}
                    //   handleDeleteChat={handleDeleteChat}
                    //   feedback={message.feedback}
                    //   handleChatFeedback={handleChatFeedback}
                    imageUrl={message.image_url || ''}
                    imageErrorMsg={message.error_message || ''}
                    // setImageModalOpen={setImageModalOpen}
                    // setPreviewImageUrl={setPreviewImageUrl}
                    //   isBotTyping={isBotTyping}
                    scrapedLinks={
                      message.scraped_links && message.scraped_links.length > 0
                        ? message.scraped_links
                        : undefined
                    }
                    // setScrapedLinks={setScrapedLinks}
                    // setOpenSourceModal={setOpenSourceModal}
                  />
                )}
                <div className="w-full">
                  {message.is_agent_selected &&
                    message.agent_name &&
                    message.agent_name.length > 0 && (
                      <div className="w-full mb-4 ml-4 md:ml-0 md:mb-0">
                        <AgentSelected
                          agentName={
                            message.agent_name as Array<string | string[]>
                          }
                        />
                      </div>
                    )}
                </div>
              </div>
            ))}
        </div>
        {isLoading && (
          <div ref={bottomRef}>
            <AnimatedLoader className="text-text-paragraph" />
          </div>
        )}
        {/* {imageModalOpen && (
          <Modal
            open={imageModalOpen}
            className="w-[75vh] h-[75vh] !p-0"
            onClose={() => setImageModalOpen(false)}
            children={
              <Img
                src={previewImageUrl}
                loader={
                  <div className="h-[300px] w-[300px] flex items-center justify-center border border-solid border-gray-500">
                    <Icon icon="svg-spinners:3-dots-fade" />
                  </div>
                }
                unloader={<img src="error.jpg" alt="Error" />}
                height="100%"
                width="100%"
                decode={false}
              />
            }
          />
        )} */}
        {openSourceModal && (
          <Modal
            open={openSourceModal}
            className="w-[35rem] h-fit p-4"
            onClose={() => setOpenSourceModal(false)}
            children={
              <div className="flex flex-col">
                <Heading className="mb-4 font-semibold" level={6}>
                  Sources
                </Heading>
                <div className="grid w-full grid-cols-3 gap-2">
                  {scrapedLinks &&
                    scrapedLinks.map((item, index) => (
                      <Link to={item.links} target="_blank" title={item.title}>
                        <SourceCard>
                          <span className="text-xs leading-normal">
                            {ellipseText(item.title, 25)}
                          </span>
                          <div className="flex items-center justify-start gap-1">
                            <Avatar className="w-4 h-4">
                              <AvatarImage
                                asChild
                                src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                              >
                                <img
                                  src={`https://www.google.com/s2/favicons?sz=128&domain=${item.source}`}
                                  alt=""
                                />
                              </AvatarImage>
                              <AvatarFallback className="flex items-center justify-center w-full bg-white border">
                                {getInitials(item.source)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs leading-normal">
                              {ellipseText(toTitleCase(item.website_name), 8)} -{' '}
                              {index + 3}
                            </span>
                          </div>
                        </SourceCard>
                      </Link>
                    ))}
                </div>
              </div>
            }
          />
        )}
        {!isLoading && (
          <div className="fixed bottom-0 flex justify-center w-screen">
            <div className="flex w-[40rem] justify-between gap-3 p-6">
              <Button
                id="continue-chat-button-sharechat"
                loading={isContinueLoading}
                disabled={isContinueLoading}
                className="block w-full duration-300"
                onClick={() =>
                  handleContinueChat({
                    share_id: shareid as string,
                    chat_room_id: chatHistory[0]?.chat_room_id!,
                  })
                }
              >
                <p className="flex items-center justify-center gap-2">
                  <GrLinkNext />
                  Continue Chat
                </p>
              </Button>
              <Button
                id="new-chat-button-sharechat"
                onClick={() => {
                  if (user.is_user_verified) {
                    navigate(`${MAIN_ROUTES.HOME}`);
                  } else {
                    setModalConfig({
                      modalOpen: true,
                      modalChildren: <Login />,
                      modalClass: 'w-[min(90%,26rem)] overflow',
                    });
                    setIsNewChatClicked(true);
                  }
                }}
                className="bg-white shadow-none border-2 border-[#E2E8F0] text-black w-[8rem] hover:bg-slate-100"
              >
                <p className="flex items-center justify-center gap-2 font-semibold">
                  <GrAdd /> New Chat
                </p>
              </Button>
            </div>
          </div>
        )}
      </div>
      {showPdfViewer && <PdfViewer width="w-1/2" />}
    </div>
  );
};

export default ShareChat;
