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
      <Heading level={4} className="font-bold mt-8">
        {myAgentsLang.createHeading}
      </Heading>
      <SubHeading level={4}>{myAgentsLang.createSubHeading}</SubHeading>

      <div className="grid grid-cols-2 w-full gap-2 my-10">
        <div
          className="py-4 px-6 bg-background-translated w-full rounded-md h-[136px] flex items-center gap-2 cursor-pointer hover:brightness-95"
          onClick={() => {
            window.location.href = MAIN_ROUTES.AGENTS.INSTRUCT_CHAT;
          }}
        >
          <div className="flex items-start gap-2">
            <div className="rounded-full p-2.5 bg-single-folder flex items-start ">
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
          className="py-4 px-6 bg-background-translated w-full rounded-md h-[136px] flex items-start gap-2 cursor-pointer hover:brightness-95"
          onClick={() => {
            window.location.href = MAIN_ROUTES.AGENTS.CREATE_CHAT;
          }}
        >
          <div className="flex items-center h-full -mt-2.5">
            <div className="rounded-full p-2.5 bg-single-folder ">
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
