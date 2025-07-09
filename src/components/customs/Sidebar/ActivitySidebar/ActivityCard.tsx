/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import fileGif from '@/assets/gif/file.gif';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import LogoLoader from '@/assets/lottie-files/animation-logo-30x30.json';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import FileCardProgressbar from '../../Chat/FileCardProgressbar';
import LottieReact from '../../AnimatedLoader/LottieReact';
// import LottieReact from '../../AnimatedLoader/LottieReact';

interface Props {
  headerTitle: React.ReactNode;
  children?: React.ReactNode;
  hasSources?: boolean;
  // type?: 'tasks' | 'sources';
  file?: FileItem[];
  isInChatHistory?: boolean;
  isRequestPending?: boolean; // check until streaming is done
  isLastMessage?: boolean; // check if the message is the last message
}

const ActivityCard = ({
  headerTitle,
  children,
  hasSources,
  file,
  isInChatHistory,
  isRequestPending,
  isLastMessage,
}: Props) => {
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
          'w-full ',
          isInChatHistory &&
            'border-2 border-stroke-main rounded-md p-2 overflow-hidden',
        )}
      >
        {/* isInChatHistory && isRequestPending && isLastMessage */}
        {isInChatHistory && isRequestPending && isLastMessage ? (
          <>
            <div className="flex-1 w-full flex gap-2 items-center">
              <div className="w-full">
                {file ? (
                  file.map((fileItem) => (
                    <div key={fileItem.file_id} className="w-full pl-[1rem]">
                      <FileCardProgressbar
                        fileId={fileItem.file_id!}
                        isInChatHistory={isInChatHistory}
                      />
                    </div>
                  ))
                ) : (
                  <div className="w-full pl-4 pr-2">
                    <p className="font-bold text-text-paragraph">
                      Uploading...
                    </p>
                    <Progress indicatorColor="bg-primary-main" value={50} />
                    <p className="text-text-paragraph text-right"> %</p>
                  </div>
                )}
              </div>

              {file && file.length > 0 ? (
                <div className="bg-home-card h-[5rem] w-[5.5rem] overflow-hidden px-[1.2rem] py-[1.2rem] rounded-md">
                  <div className="overflow-hidden h-full w-full">
                    <img
                      src={fileGif}
                      alt="Salina"
                      className="size-full scale-[1.3]"
                    />
                  </div>
                </div>
              ) : (
                // better to make this a seperate component to have its own state
                <div
                  className={cn(
                    'rounded-lg py-[1.5rem] pl-[3.4rem] pr-10 rotate-[var(--rotateVal)] relative',
                    'before:content-[""] before:absolute before:w-[150%] before:h-full  before:top-0 before:left-0 before:rounded-lg before:border-2 before:border-stroke-main before:translate-x-[1%] before:pr-10',
                  )}
                  style={
                    {
                      '--rotateVal': '5deg',
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center gap-2 w-[2rem]">
                    <LottieReact animationData={LogoLoader} />
                  </div>
                </div>
              )}
            </div>
            <div className="w-full text-text-paragraph">{children}</div>
          </>
        ) : (
          <ActivitySideBarData
            headerTitle={headerTitle}
            children={children}
            hasSources={hasSources}
          />
        )}
      </div>
    </motion.div>
  );
};

export default ActivityCard;

interface ActivitySideBarDataProps {
  headerTitle: React.ReactNode;
  children?: React.ReactNode;
  hasSources?: boolean;
}

const ActivitySideBarData = ({
  headerTitle,
  children,
  hasSources,
}: ActivitySideBarDataProps) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue={hasSources ? '' : 'item-1'}
    >
      <AccordionItem
        className="w-full h-fit  bg-background-main rounded-md px-4 text-text-paragraph"
        value="item-1"
      >
        <AccordionTrigger
          className={cn(
            'flex items-center justify-between cursor-pointer',
            // !hasSources &&'pointer-events-none',
          )}
          hasChevron
        >
          {headerTitle}
        </AccordionTrigger>
        <AccordionContent className="w-full">
          {children}
          {/* {type === 'tasks' && !hasSources && !collapse && children} */}
          {/* {type === 'tasks' && hasSources && collapse && children} */}

          {/* {type === 'sources' && !collapse && children} */}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
