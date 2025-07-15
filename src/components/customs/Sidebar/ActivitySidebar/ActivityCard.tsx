/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import fileGif from '@/assets/gif/file.gif';
import Icon from '@/assets/icons/Icon';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { motion } from 'framer-motion';
import { useState } from 'react';
import ActivityLoader from '../../AnimatedLoader/ActivityLoader';
import FileCardProgressbar from '../../Chat/FileCardProgressbar';
// import LottieReact from '../../AnimatedLoader/LottieReact';

interface Props {
  headerTitle: React.ReactNode;
  children?: React.ReactNode;
  type?: 'tasks' | 'sources';
  file?: FileItem[];
  isInChatHistory?: boolean; // check if the activity card is part of the chat
  isRequestPending?: boolean; // check until streaming is done
  isLastMessage?: boolean; // check if the message is the last message
}

const ActivityCard = ({
  headerTitle,
  children,
  file,
  isInChatHistory,
  isRequestPending,
  isLastMessage,
  type,
}: Props) => {
  const { activityHeaderTitle, activityProgress, activityDuration } =
    useChatStore([
      'activityHeaderTitle',
      'activityProgress',
      'activityDuration',
    ]);

  const [progressBar, setProgressBar] = useState<number>(0);
  const [isFileProgressBarVisible, setIsFileProgressBarVisible] = useState<
    null | boolean
  >(file ? true : null);

  return (
    <motion.div
      className="w-full p-1"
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
      <div
        className={cn(
          'w-full',
          isInChatHistory &&
            'border-2 border-stroke-main rounded-md overflow-hidden',
        )}
      >
        {/* isInChatHistory && isRequestPending && isLastMessage */}
        {isInChatHistory && isRequestPending && isLastMessage ? (
          <>
            <div
              className={cn(
                'flex-1 w-full flex gap-6 items-center pt-4',
                file && file.length > 0 && 'pr-4',
              )}
            >
              <div className="w-full">
                {/* {file ? (
                  file.map((fileItem) => (
                    <div key={fileItem.file_id} className="w-full pl-[1rem]">
                      <FileCardProgressbar
                        fileId={fileItem.file_id!}
                        isInChatHistory={isInChatHistory}
                      />
                    </div>
                  ))
                ) : ( */}
                <div className="w-full pl-4 pr-2 flex flex-col gap-3">
                  <p className="font-semibold text-sm text-text-paragraph">
                    {activityHeaderTitle ||
                      'Analyzing Query Intent and Context...'}
                  </p>
                  <Progress
                    indicatorColor="bg-icon-main"
                    value={activityProgress}
                  />
                  <div className="flex items-center justify-between">
                    <span className="flex items-center justify-center gap-1 text-xxs text-[#71717A]">
                      <Icon.ClockOutlined
                        width={12}
                        height={13}
                        className="text-[#71717A]"
                      />
                      {activityDuration}s
                    </span>
                    <p className="text-placeholder-dark text-xs text-right">
                      {activityProgress} %
                    </p>
                  </div>
                </div>
                {/* )} */}
              </div>

              {/* file && file.length > 0 */}
              {file && file.length > 0 ? (
                <ActivityFileCardLoadingLogo />
              ) : (
                <ActivityLoader />
              )}
            </div>
            <div className="w-full text-text-paragraph">{children}</div>
          </>
        ) : (
          <>
            <div
              className={cn(
                'w-full flex gap-2',
                isFileProgressBarVisible !== null &&
                  isFileProgressBarVisible &&
                  'p-2 pr-4 pl-4',
              )}
            >
              {progressBar === 100 &&
                isFileProgressBarVisible !== null &&
                isFileProgressBarVisible && (
                  <div className="flex items-center gap-2 m-2">
                    <Icon.CheckCircle
                      className="text-accent-main size-6"
                      fillColor
                    />
                    <p className="text-icon-main font-semibold text-sm">
                      Document is ready for analysis
                    </p>
                  </div>
                )}

              {file && file.length > 0 && (
                <FileCardProgressbar
                  isInChatHistory
                  fileId={file![0].file_id!}
                  status={({
                    isProgressVisible: isProgressVisibleChild,
                    progress,
                  }) => {
                    setIsFileProgressBarVisible(
                      isProgressVisibleChild || false,
                    );
                    setProgressBar(progress || 0);
                  }}
                />
              )}

              {isFileProgressBarVisible !== null &&
                isFileProgressBarVisible &&
                progressBar !== 100 &&
                file &&
                file.length > 0 && <ActivityFileCardLoadingLogo />}
            </div>

            {((isFileProgressBarVisible !== null &&
              !isFileProgressBarVisible) ||
              !file) && (
              <ActivitySideBarData
                headerTitle={headerTitle}
                children={children}
                isInChatHistory={isInChatHistory}
                type={type}
              />
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};

export default ActivityCard;

interface ActivitySideBarDataProps {
  headerTitle: React.ReactNode;
  children?: React.ReactNode;
  isInChatHistory?: boolean; // check if the activity card is part of the chat
  type?: 'tasks' | 'sources';
}

const ActivitySideBarData = ({
  headerTitle,
  children,
  isInChatHistory,
  type,
}: ActivitySideBarDataProps) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue={isInChatHistory ? '' : 'item-1'}
    >
      <AccordionItem
        className="w-full h-fit bg-background-main rounded-md px-4 text-text-paragraph"
        value="item-1"
      >
        <AccordionTrigger
          className="flex items-center justify-between cursor-pointer"
          hasChevron
        >
          {isInChatHistory && type === 'tasks' ? (
            <span className="flex items-center gap-2">
              <Icon.CheckCircle className="text-accent-main size-6" fillColor />
              <p className="text-icon-main font-semibold text-sm">
                Analysis Complete
              </p>
            </span>
          ) : (
            headerTitle
          )}
        </AccordionTrigger>
        <AccordionContent className="w-full" isInChatHistory={isInChatHistory}>
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

const ActivityFileCardLoadingLogo = () => {
  return (
    <div className="bg-home-card h-[5rem] w-[5.5rem] overflow-hidden px-[1.2rem] py-[1.2rem] rounded-md">
      <div className="overflow-hidden h-full w-full">
        <img src={fileGif} alt="Salina" className="size-full scale-[1.3]" />
      </div>
    </div>
  );
};
