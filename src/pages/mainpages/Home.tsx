/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/button-has-type */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import PopularAgents from '@/components/customs/Agents/PopularAgents';
import Onboarding from '@/components/customs/Onboarding/Onboarding';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
// import { useGetUserDetails } from '@/dataServices/salina';
import SampleCard3 from '@/assets/agents.webp';
import SampleCard2 from '@/assets/document.webp';
import SampleCard1 from '@/assets/transcribe.webp';
import HomeCard from '@/components/customs/Home/HomeCard';
import UploadCard from '@/components/customs/MyFiles/UploadCard';
import { Button, Input } from '@/components/ui';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { CONFIG } from '@/config/config';
import getUserDetails from '@/dataServices/salina/getUserDetails';
import useUpload from '@/hooks/useUpload';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useOnboardingStore } from '@/zustand/stores/onboardingStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { DialogTitle } from '@radix-ui/react-dialog';
import sign from 'jwt-encode';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Close } from '@/assets/icons';
import UploadVideo from '@/components/customs/UploadVideo/UploadVideo';
import { cn } from '@/lib/utils';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import HomeSearchBar from '@/components/customs/Searchbar/HomeSearchbar';
import UploadCardModal from '@/components/customs/Transcoder/UploadCardModal';

const Home = () => {
  const navigate = useNavigate();

  const hiddenFileInput = useRef<HTMLInputElement>(null);

  const { setModalConfig, openUploadVideoModal, setOpenUploadVideoModal } =
    useMainStore([
      'setModalConfig',
      'openUploadVideoModal',
      'setOpenUploadVideoModal',
    ]);
  const { setCurrentFileId, currentFileId } = useFileStore();
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { reset } = useAppEvents(['reset']);
  // const { reset } = useAppEvents();

  const { onBoardingValues } = useOnboardingStore();

  const { user, setUser } = useAuthStore();
  const { uploadToApp, clearUploadToApp } = useUploadStore();
  const { handleSelectFile } = useUpload();

  const { data: userDetailsResponse } = getUserDetails().displayUserDetails();

  const userMemo = useMemo(
    () =>
      userDetailsResponse && userDetailsResponse.data
        ? userDetailsResponse.data
        : undefined,
    [userDetailsResponse],
  );

  // const handleClick = () => {
  //   if (hiddenFileInput && hiddenFileInput.current) {
  //     hiddenFileInput.current.click();
  //   }
  // };

  useEffect(() => {
    clearUploadToApp();
  }, []);

  useEffect(() => {
    if (currentFileId && currentRoomId) {
      setCurrentFileId('');
      setCurrentRoomId('');
    }

    if (!user.salina_walkthrough) {
      setModalConfig({
        modalOpen: true,
        modalChildren: <Onboarding />,
        modalClass: 'w-[min(100%,38rem)] p-10 overflow-hidden',
      });
    }
  }, [onBoardingValues]);

  useEffect(() => {
    if (userMemo) {
      setUser(userMemo);
    }
  }, [userMemo]);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full px-4 md:px-0 md:w-[706px] h-full md:h-[719px]">
        <div className="text-left mt-12">
          <Heading className="font-semibold !leading-[48.41px] text-3xl md:text-4xl lg:text-[40px] text">
            Hello {ellipseText(user.username, 20)}
            {user.username.length < 20 && ','}
            <br />
            How can I help you today?
          </Heading>
        </div>

        <div className="my-6 flex flex-col min-[540px]:flex-row items-center justify-center gap-4">
          <HomeCard
            id="first-block"
            img={SampleCard1}
            text="Upload and transcribe a video for me"
            action={() => {
              setModalConfig({
                modalChildren: <UploadCardModal />,

                modalOpen: true,
                onClose: () => reset(),
                modalClass: 'w-full max-w-[570px]',
              });

              // const signedToken = sign(
              //   { access_token: user.token },
              //   CONFIG.ACCESS_SECRET
              // );

              // if (CONFIG.SALINA_TRANSCODER_URL) {
              //   window.location.href = `${CONFIG.SALINA_TRANSCODER_URL}?token=${signedToken}`;
              // }

              // if (window.location.origin.includes('ai-dev.salina.app')) {
              //   window.location.href = `https://ai-dev.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
              // } else if (window.location.origin.includes('localhost')) {
              //   window.location.href = `http://localhost:5173/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
              // } else if (window.location.origin.includes('staging')) {
              //   window.location.href = `https://ai-staging.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
              // } else if (window.location.origin.includes('beta')) {
              //   window.location.href = `https://ai-beta.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
              // }

              // window.location.href = `https://app-staging.salina.app/?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
            }}
          />
          <HomeCard
            id="second-block"
            img={SampleCard2}
            text="Upload and chat with your file"
            action={() => {
              setModalConfig({
                modalChildren: <UploadVideo canUploadDocuments />,
                modalOpen: true,
                onClose: () => reset(),
                modalClass: 'w-full max-w-[570px]',
              });
            }}
          />
          <HomeCard
            id="third-block"
            img={SampleCard3}
            text="Explore and chat with our agents"
            action={() => {
              navigate(`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=top_all_time`);
            }}
          />
        </div>

        {/* Search Bar */}
        <div className=" pb-10">
          <HomeSearchBar />
          {/* Agents */}
          {/* <div className="w-full grid grid-cols-2 gap-4">
            <AgentsComponent
              heading={homeLang.agents.firstHeading}
              subHeading={homeLang.agents.firstSubheading}
              icon={<Compass className="mt-2.5 w-[37px]" />}
              onClick={() =>
                navigate(`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=top_all_time`)
              }
            />
            <AgentsComponent
              heading={homeLang.agents.secondHeading}
              subHeading={homeLang.agents.secondSubHeading}
              icon={<PlusCircleIcon className="mt-2.5 w-[37px]" />}
              // onClick={() => navigate(MAIN_ROUTES.AGENTS.CREATE_CHAT)}
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <CreateAgentModalContent />,
                  modalClass: modalConfigInitial.modalClass,
                })
              }
            />
          </div> */}
        </div>
      </div>
      {/* Popular Agents */}
      <div className="bg-background-home-agents w-full py-6 px-4 md:px-24">
        <div className="flex items-center justify-between w-full my-8 ">
          <Heading className="font-semibold" level={3}>
            Popular Agents
          </Heading>
          <Link to={`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=top_all_time`}>
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </Link>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="top_all_time" />
        </div>

        {/* New Agents */}
        <div className="flex items-center justify-between w-full my-8">
          <Heading className="font-semibold" level={3}>
            New Agents
          </Heading>
          <Link to={`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=rising`}>
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </Link>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="rising" />
        </div>

        {/* Hot Agents */}
        <div className="flex items-center justify-between w-full my-8">
          <Heading className="font-semibold" level={3}>
            Hot Agents
          </Heading>
          <Link to={`${MAIN_ROUTES.AGENTS.DEFAULT}?sort=hot_agents`}>
            <SubHeading className="font-medium cursor-pointer !text-primary-500">
              View All
            </SubHeading>
          </Link>
        </div>

        <div className="md:max-w-[calc(100vw-11vw)] relative">
          <PopularAgents sort="hot_agents" />
        </div>
      </div>

      {/* Video Transcription Modal */}
      <Dialog
        open={openUploadVideoModal} // openUploadVideoModal
        // onOpenChange={(e) => {
        //   console.log(e);
        //   clearUploadToApp();
        //   setOpenUploadVideoModal(false);
        // }}
      >
        <DialogContent
          className="border-stroke-card"
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
          hideCloseButton
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>
              <span className="font-bold text-2xl">Upload Video</span>
            </DialogTitle>
          </DialogHeader>

          <Button
            id="clear-upload-home"
            tabIndex={-1}
            className="absolute right-0"
            variant="ghost"
            icon={<Close className={cn('w-4')} />}
            onClick={() => {
              clearUploadToApp();
              setOpenUploadVideoModal(false);
            }}
          />

          {/* <UploadedFiles isInHomeCard /> */}

          {/* <UploadCard
            callBackFunc={() => setOpenUploadVideoModal(false)}
            key=""
            uploadFrom="homeBlock"
            upload={{
              type: '',
              title: 'https://www.youtube.com/watch?v=PgS19rn1rMc',
              duration: '',
              id: 1282.7354572178572,
              link: 'https://www.youtube.com/watch?v=PgS19rn1rMc',
              to_be_summarized: true,
              processId: '663c1cf2b17dd474bb0c1344',
              currentStatus: 'dlp',
            }}
          /> */}

          {uploadToApp.UploadedFiles &&
            uploadToApp.UploadedFiles.length !== 0 &&
            uploadToApp.UploadedFiles.map((item) => {
              return (
                <UploadCard
                  callBackFunc={() => setOpenUploadVideoModal(false)}
                  key={item.title}
                  upload={item}
                  uploadFrom="homeBlock"
                />
              );
            })}

          {/* <UploadVideo setMessages={setMessages} /> */}

          {/* <UploadFile refetch={refetch} /> */}
        </DialogContent>
      </Dialog>

      <Input
        id="file-input-home"
        type="file"
        multiple={false}
        onChange={(e) => handleSelectFile(e)}
        ref={hiddenFileInput}
        className="hidden"
        accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain"
      />
    </div>
  );
};

export default Home;
