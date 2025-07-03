/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import SalinaLogo from '@/assets/New Salina Favicon.svg';
import { getInitials } from '@/lib/helpers/getInitials';
// import LogoLoader from '@/assets/lottie-files/animation-logo-30x30.json';
import FileCardProgressbar from '../../Chat/FileCardProgressbar';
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
    <div className="w-full p-1">
      <div
        className={cn(
          'w-full ',
          isInChatHistory &&
            'border-2 border-stroke-main rounded-md p-2 overflow-hidden',
        )}
      >
        {isInChatHistory && isRequestPending && isLastMessage ? (
          <>
            <div className="flex-1 w-full flex gap-2 items-center">
              <div className="w-full">
                {file?.map((fileItem) => (
                  <div key={fileItem.file_id} className="w-full pl-[1rem]">
                    <FileCardProgressbar
                      fileId={fileItem.file_id!}
                      isInChatHistory={isInChatHistory}
                    />
                  </div>
                ))}
              </div>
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
                <div className="flex items-center gap-2">
                  {/* {isRequestPending && isLastMessage ? (
                  <div className="w-8 aspect-square">
                    <LottieReact animationData={LogoLoader} />
                  </div>
                ) : (
                 
                )} */}

                  {/* <div className="w-[3rem] aspect-square">
                  <LottieReact animationData={LogoLoader} />
                </div> */}

                  <Avatar className="size-[3rem] !border-0 -rotate-[var(--rotateVal)]">
                    <AvatarImage src={SalinaLogo} />

                    <AvatarFallback className="flex items-center justify-center bg-[#E05044] text-white w-full border">
                      {getInitials('Salina')}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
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
    </div>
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
          className={cn('flex items-center justify-between cursor-pointer')}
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
