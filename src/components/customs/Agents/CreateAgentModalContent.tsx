/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { myAgentsLang } from '@/lib/lang/agentLang';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Compass, PlusCircle } from 'lucide-react';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';

const CreateAgentModalContent = () => {
  return (
    <div className="flex flex-col items-center justify-center">
      <Heading level={4} className="mt-8 font-bold">
        {myAgentsLang.createHeading}
      </Heading>
      <SubHeading level={4}>{myAgentsLang.createSubHeading}</SubHeading>

      <div className="my-10 grid w-full grid-cols-2 gap-2">
        <div
          className="flex h-[136px] w-full cursor-pointer items-center gap-2 rounded-md bg-background-translated px-6 py-4 hover:brightness-95"
          onClick={() => {
            window.location.href = MAIN_ROUTES.AGENTS.INSTRUCT_CHAT;
          }}
        >
          <div className="flex items-start gap-2">
            <div className="flex items-start rounded-full bg-single-folder p-2.5">
              <Compass color="#E05044" />
            </div>
            <div className="flex flex-col items-start justify-start">
              <Heading className="!text-sm font-semibold text-slate-900">
                {myAgentsLang.instructTitle}
              </Heading>
              <SubHeading level={4}>{myAgentsLang.instructDesc}</SubHeading>
            </div>
          </div>
        </div>
        <div
          className="flex h-[136px] w-full cursor-pointer items-start gap-2 rounded-md bg-background-translated px-6 py-4 hover:brightness-95"
          onClick={() => {
            window.location.href = MAIN_ROUTES.AGENTS.CREATE_CHAT;
          }}
        >
          <div className="-mt-2.5 flex h-full items-center">
            <div className="rounded-full bg-single-folder p-2.5">
              <PlusCircle color="#E05044" />
            </div>
          </div>
          <div className="flex flex-col items-start justify-start">
            <Heading className="!text-sm font-semibold text-slate-900">
              {myAgentsLang.chatBotTitle}
            </Heading>
            <SubHeading level={4}>{myAgentsLang.chatBotDesc}</SubHeading>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAgentModalContent;
