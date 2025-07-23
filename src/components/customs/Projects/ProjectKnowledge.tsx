/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { homeLang } from '@/lib/lang/homeLang';
import { projectLang } from '@/lib/lang/projectLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { AnimatePresence, motion } from 'framer-motion';
import { InfoIcon, PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import UploadCard from '../MyFiles/UploadCard';
import UploadCardUI from '../MyFiles/UploadCardUI';
import Heading from '../Typography/Heading';
import UploadVideo from '../UploadVideo/UploadVideo';
import { TooltipWrapper } from '../Wrappers';
import ProjectFiles from './ProjectFiles';
import ProjectInstructionsModal from './ProjectInstructionsModal';

const ProjectKnowledge = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { selectedProject } = useProjectStore(['selectedProject']);
  const { setAddMyFilesModalOpen } = useMyFilesStore();
  const { uploadToApp, uploadFiles } = useUploadStore();
  const { user } = useAuthStore();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredUploadFiles = uploadFiles.filter(
    (file) => file.user_id === user._id && file.status !== 'COMPLETED',
  );

  const getPercentage = (fileSize: number) => {
    const fileSizeInMB = fileSize / (1024 * 1024);
    const percentage = (fileSizeInMB / 500) * 100; // 500MB is max capacity

    return Math.min(percentage, 100);
  };

  const currentCapacity = getPercentage(
    Number(selectedProject?.total_file_size || 0),
  );

  const getProgressBarColor = (): string => {
    if (currentCapacity === 100) return 'bg-[#32D291]';
    if (currentCapacity > 40 && currentCapacity <= 99) return 'bg-[#3090FB]';
    if (currentCapacity <= 40) return 'bg-[#0066FF]';
    return 'bg-[#0066FF]'; // Default color
  };

  useEffect(() => {
    const handleDropdownClick = () => {
      setIsDropdownOpen(true);
    };

    document.addEventListener(
      'trigger-add-files-dropdown',
      handleDropdownClick,
    );

    return () => {
      document.removeEventListener(
        'trigger-add-files-dropdown',
        handleDropdownClick,
      );
    };
  }, []);

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        className="flex flex-col space-y-4 p-6 min-w-0 w-full order-last"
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

          <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                id="add-files-button-projects"
                variant="default"
                className="py-1 px-2 rounded-lg text-white font-medium text-sm hover:text-white focus:outline-none focus:ring-0 focus-visible:ring-transparent"
                disabled={uploadToApp.UploadedFiles.length > 0}
                icon={
                  <PlusIcon width={16} height={16} className="text-white" />
                }
              >
                Add Files
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  data-testid="my-files-button-projects"
                  id="my-files-button-projects"
                  onClick={() => {
                    setAddMyFilesModalOpen(true);
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Icon.Folder2 className="size-5" />
                  {homeLang.searchBar.myFilesLabel}
                </DropdownMenuItem>
                <DropdownMenuItem
                  data-testid="add-file-button-projects"
                  id="add-file-button-projects"
                  onClick={() => {
                    setModalConfig({
                      modalChildren: (
                        <UploadVideo canUploadDocuments uploadFrom="myFiles" />
                      ),
                      modalOpen: true,
                      modalClass: 'w-full max-w-[570px]',
                    });
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Icon.File
                    width={20}
                    height={20}
                    className="text-text-paragraph"
                  />
                  {homeLang.searchBar.fileLabel}
                </DropdownMenuItem>
                <DropdownMenuItem
                  data-testid="upload-video-button-projects"
                  id="upload-video-button-projects"
                  onClick={() => {
                    setModalConfig({
                      modalChildren: (
                        <UploadVideo canUploadVideos uploadFrom="myFiles" />
                      ),
                      modalOpen: true,
                      modalClass: 'w-full max-w-[570px]',
                    });
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Icon.Playlist width={20} height={20} color="#050505" />
                  {homeLang.searchBar.videoLabel}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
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

            <TooltipWrapper
              content={projectLang.INSTRUCTION.TOOLTIP}
              side="bottom"
              parentContentClassname="max-w-[clamp(230px,22vw,650px)]"
            >
              <InfoIcon width={16} height={16} className="text-icon-main" />
            </TooltipWrapper>
          </div>

          <span className="text-text-paragraph text-xxs">Optional</span>
        </div>

        <div className="flex flex-col gap-2">
          <Progress
            value={currentCapacity}
            className="relative w-full h-2"
            indicatorColor={getProgressBarColor()}
          />
          <span className="text-text-paragraph text-xxs">
            {currentCapacity.toFixed(2)}% of project capacity used
          </span>
        </div>

        {/* <UploadFileList /> */}

        {(uploadToApp.UploadedFiles.length !== 0 &&
          uploadToApp.uploadedTo === 'myFiles') ||
        filteredUploadFiles.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {/* Render uploaded documents */}
            {uploadToApp.UploadedFiles.map((item) => {
              return (
                <UploadCard
                  uploadFrom="myFiles"
                  key={item.title}
                  upload={item}
                  selectedProject={selectedProject || undefined}
                  callBackFunc={({ clearUpload }) => {
                    setTimeout(async () => {
                      clearUpload();
                    }, 1000);
                  }}
                />
              );
            })}

            {/* Render uploaded videos or audios */}
            {filteredUploadFiles.map((file) => (
              <UploadCardUI
                key={file.id}
                upload={file}
                // callBackFunc={invalidateFiles}
                uploadFrom="myFiles"
                selectedProject={selectedProject || undefined}
              />
            ))}

            {selectedProject && (
              <ProjectFiles selectedProject={selectedProject} inMasonry />
            )}
          </div>
        ) : (
          selectedProject && <ProjectFiles selectedProject={selectedProject} />
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default ProjectKnowledge;
