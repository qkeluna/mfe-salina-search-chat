/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Progress } from '@/components/ui/progress';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AnimatePresence, motion } from 'framer-motion';
import { InfoIcon, PlusIcon } from 'lucide-react';
import Heading from '../Typography/Heading';
import { TooltipWrapper } from '../Wrappers';
import ProjectInstructionsModal from './ProjectInstructionsModal';

const ProjectKnowledge = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const progressBar = 3;

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return 'bg-[#32D291]';
    if (progress > 40 && progress <= 99) return 'bg-[#3090FB]';
    if (progress <= 40) return 'bg-[#0066FF]';
    return 'bg-[#0066FF]'; // Default color
  };

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        className="flex flex-col space-y-4 p-4 min-w-0 w-full min-[965px]:mb-0 order-first min-[965px]:order-last"
        initial={{ opacity: 0, x: '100%' }}
        animate={{ opacity: 1, x: '0%' }}
        exit={{ opacity: 0, x: '100%' }}
        transition={{
          duration: 0.45,
          type: 'spring',
          ease: 'easeOut',
          delay: 0,
        }}
      >
        <div className="flex items-center justify-between">
          <Heading
            level={4}
            className="font-semibold text-base text-text-paragraph"
          >
            Project Knowledge
          </Heading>

          <Button
            id="create-project-button-projects"
            variant="default"
            className="py-1 px-2 rounded-lg text-white font-medium text-sm hover:text-white"
            icon={<PlusIcon width={16} height={16} className="text-white" />}
            onClick={() => {}}
          >
            Add Files
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              id="set-instructions-button-projects"
              variant="outline"
              className="py-1 px-2 rounded-lg bg-input-and-foreground-main text-text-paragraph font-medium text-sm hover:bg-input-and-foreground-main/60 hover:text-text-paragraph"
              onClick={() =>
                setModalConfig({
                  modalOpen: true,
                  modalChildren: <ProjectInstructionsModal />,
                  modalClass: 'w-[min(90%,39.2rem)] p-0 overflow',
                })
              }
            >
              Set project instructions
            </Button>

            <TooltipWrapper content="Set project instructions" side="bottom">
              <InfoIcon width={16} height={16} className="text-icon-main" />
            </TooltipWrapper>
          </div>

          <span className="text-text-paragraph text-xxs">Optional</span>
        </div>

        <div className="flex flex-col gap-2">
          <Progress
            value={progressBar || 0}
            className="relative w-full h-2"
            indicatorColor={getProgressBarColor(progressBar || 0)}
          />
          <span className="text-text-paragraph text-xxs">
            {progressBar}% of project capacity used
          </span>
        </div>

        {/* TODO: Add project files here */}
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-4 p-4 cursor-pointer bg-input-and-foreground-main rounded-lg border border-stroke-main transition-all duration-300 hover:bg-background-main hover:shadow-lg"
            >
              <div className="flex flex-col gap-1">
                <p className="text-text-paragraph text-xs font-medium">
                  Project Title Here
                </p>
                <span className="text-placeholder-dark text-xxs">XX Lines</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-text-paragraph text-xxs">PDF</span>

                <TooltipWrapper side="bottom" content="Delete">
                  <Button
                    id="trash-project-button"
                    variant="ghost"
                    className="size-4 p-0 flex items-center justify-center hover:bg-stroke-main"
                    onClick={() => {}}
                  >
                    <Icon.Trash className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                  </Button>
                </TooltipWrapper>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProjectKnowledge;
