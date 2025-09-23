/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useChatStore } from '@/zustand/stores/chatStore';
import { motion } from 'framer-motion';
import { useState } from 'react';
import ActivityLoader from '../../AnimatedLoader/ActivityLoader';
import FileCardProgressbar from '../../Chat/FileCardProgressbar';
import ActivityCardProgress from './ActivityCardProgress';
import { ActivityFileCardLoadingLogo } from './ActivityUploadLoadingLogo';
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
  const { theme } = useTheme();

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
      className="w-full"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{
        duration: 0.5,
        type: 'spring',
        ease: 'easeOut',
      }}
    >
      <div
        className={cn(
          'w-full',
          isInChatHistory && 'overflow-hidden rounded-md',
          type === 'sources' && 'border-2 border-stroke-main',
        )}
      >
        {/* isInChatHistory && isRequestPending && isLastMessage */}
        {isInChatHistory && isRequestPending && isLastMessage ? (
          <>
            <div
              className={cn(
                'flex w-full flex-1 items-center gap-1 pt-4',
                file && file.length > 0 && 'gap-2',
              )}
            >
              <div className="w-full">
                <ActivityCardProgress
                  status={activityHeaderTitle}
                  progress={activityProgress}
                  duration={Number(activityDuration) || 0}
                />
              </div>

              {/* file && file.length > 0 */}
              {file && file.length > 0 ? (
                <ActivityFileCardLoadingLogo />
              ) : (
                <ActivityLoader />
              )}
            </div>
            <div
              className={cn(
                'w-full text-text-paragraph',
                type === 'sources' && 'px-4',
              )}
            >
              {children}
            </div>
          </>
        ) : (
          <>
            <div
              className={cn(
                'flex w-full gap-2',
                isFileProgressBarVisible !== null &&
                  isFileProgressBarVisible &&
                  'p-2 pl-4 pr-4',
              )}
            >
              {progressBar === 100 &&
                isFileProgressBarVisible !== null &&
                isFileProgressBarVisible && (
                  <div className="m-2 flex items-center gap-2">
                    <Icon.CheckCircle
                      className="size-6 text-accent-main"
                      fillColor
                    />
                    <p
                      className={cn(
                        'text-sm font-normal text-[#484848]',
                        theme !== 'light' && 'text-[#71717A]',
                      )}
                    >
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
              !file) &&
              (type === 'sources' ? (
                <div className="w-full">
                  <div className="flex items-center gap-2 px-4 py-4">
                    {headerTitle}
                  </div>
                  <div className="w-full px-4 pb-4 text-text-paragraph">
                    {children}
                  </div>
                </div>
              ) : (
                <ActivitySideBarData
                  headerTitle={headerTitle}
                  children={children}
                  isInChatHistory={isInChatHistory}
                  type={type}
                  theme={theme}
                />
              ))}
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
  theme?: string;
}

const ActivitySideBarData = ({
  headerTitle,
  children,
  isInChatHistory,
  type,
  theme,
}: ActivitySideBarDataProps) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue={isInChatHistory ? '' : 'item-1'}
    >
      <AccordionItem
        className={cn(
          'h-fit w-full rounded-md bg-background-main text-text-paragraph',
          type === 'sources' && 'px-4',
        )}
        value="item-1"
      >
        <AccordionTrigger
          className={cn(
            'flex cursor-pointer items-center justify-between py-0',
            type === 'sources' && 'py-4',
          )}
          hasChevron={type === 'sources'}
        >
          {isInChatHistory && type === 'tasks' ? (
            <span className="flex items-center gap-2">
              <Icon.CheckCircle
                className="size-6 text-accent-main/10"
                checkColor="#E05044"
                strokeColor={theme !== 'light' ? '#71717A' : '#EDEDED'}
                fillColor
              />
              <p
                className={cn(
                  'text-sm font-normal text-[#484848]',
                  theme !== 'light' && 'text-[#71717A]',
                )}
              >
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
