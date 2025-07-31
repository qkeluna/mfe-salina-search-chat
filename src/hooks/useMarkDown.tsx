/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import CustomCode from '@/components/customs/CustomElements/CustomCode';
import { extractTimestampStart } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import '@/styles/CustomTable.css';

import { toast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import useMoveTime from './useMoveTime';

interface Props {
  id?: any;
  classCondition?: any;
  customP?: any;
  customA?: any;
  customLi?: any;
  customH1?: any;
  customH2?: any;
  customH3?: any;
  customH4?: any;
  customTable?: any;
  customTh?: any;
  customTd?: any;
  customeOl?: any;
  customCode?: string;
  customPre?: string;
  customUl?: string;
}

export type ChildrenProps = {
  children?: React.ReactNode;
  node?: any;
  href?: string | undefined;
};

export const markDownElements: any = ({
  id,
  customP,
  customA,
  customH1,
  customeOl,
  customLi,
  customH2,
  customH3,
  customH4,
  customPre,
  customCode,
  customUl,
  customTable,
  customTh,
  customTd,
}: Props) => {
  return {
    pre: ({ children, ...props }: ChildrenProps) => {
      return (
        <pre
          className={cn('relative text-text-paragraph', customPre)}
          {...props}
        >
          {/* <CustomPreTag customPre={cn('', customPre)} children={children} /> */}
          {children}
        </pre>
      );
    },
    p: ({ children, ...props }: ChildrenProps) => {
      return (
        <p
          className={cn(
            'whitespace-pre-line break-words text-sm leading-[1.8] my-2 text-text-paragraph',
            customP,
          )}
          {...props}
        >
          {children}
        </p>
        // <p
        //   className={cn(
        //     'mb-2 line whitespace-wrap break-words text-[14px] font-normal leading-relaxed',
        //     customP,
        //   )}
        //   {...props}
        // >
        //   {children}
        // </p>
      );
    },
    li: ({ children, ...props }: ChildrenProps) => {
      return (
        <li
          className={cn(
            'ml-3 text-[14px] whitespace-normal mt-4 text-text-paragraph',
            customLi,
          )}
          {...props}
        >
          {children}
        </li>
      );
    },
    ul: ({ children, ...props }: ChildrenProps) => (
      <ul
        className={cn('list-disc ml-5 mt-4 mb-2 text-text-paragraph', customUl)}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: ChildrenProps) => (
      <ol
        className={cn(
          'list-decimal ml-5 mt-4 mb-2 text-text-paragraph',
          customeOl,
        )}
        {...props}
      >
        {children}
      </ol>
    ),
    h1: ({ children, ...props }: ChildrenProps) => {
      return (
        <h1 className={cn('my-1 text-text-paragraph', customH1)} {...props}>
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }: ChildrenProps) => {
      return (
        <h2 className={cn('my-1 text-text-paragraph', customH2)} {...props}>
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }: ChildrenProps) => {
      return (
        <h3 className={cn('my-1 text-text-paragraph', customH3)} {...props}>
          {children}
        </h3>
      );
    },
    h4: ({ children, ...props }: ChildrenProps) => {
      return (
        <h4
          className={cn('mb-6 leading-[1.5rem] text-text-paragraph', customH4)}
          {...props}
        >
          {children}
        </h4>
      );
    },
    a: ({ children, ...props }: ChildrenProps) => {
      const { href } = props;
      const { handleMoveTime } = useMoveTime();
      const { setIsVideoPlaying, setShowPip, showVideo } = videoPlayerStore([
        'setIsVideoPlaying',
        'setShowPip',
        'showVideo',
      ]);
      const {
        setShowPdfViewer,
        setActivePdfID,
        activePdfID,
        setShowMakeWithAiContent,
        setActiveIcon,
      } = useMainStore([
        'setShowPdfViewer',
        'setActivePdfID',
        'activePdfID',
        'setShowMakeWithAiContent',
        "setActiveIcon"
      ]);
      const { getURL } = bebotUploadService();

      if (href?.includes('salina') && !href?.includes('bebot')) {
        const timeStart = extractTimestampStart([href]);
        return (
          <div
            className={cn(
              'ml-1 mb-2 text-[#27286D] w-fit hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full inline-block',
            )}
            id="footnote-video"
            onMouseDown={() => {
              setIsVideoPlaying(false);
              // setVideoPlayer({
              //   ...videoPlayer,
              //   videoIsPlaying: false,
              // });
            }}
            onMouseUp={async () => {
              // const searchParamsUrl = new URLSearchParams(href);
              // const processIdFormUrl = searchParamsUrl.get('file_id');
              // if (processIdFormUrl !== videoDetails?._id) {
              //   await videoInfo({
              //     processId: processIdFormUrl!,
              //     stopProcess: true,
              //   });
              // }

              setTimeout(() => {
                if (showVideo === true) {
                  setShowPip(false);
                } else {
                  setActiveIcon(['pip']);
                  setShowPip(true);
                }
                setIsVideoPlaying(true);
                // setVideoPlayer({
                //   ...videoPlayer,
                //   videoIsPlaying: true,
                // });

                handleMoveTime({ time: Number(timeStart[0]), isPlaying: true });
              }, 200);
            }}
            {...props}
          >
            {children}
          </div>
        );
      }

      if (href?.includes('bebot')) {
        const handleReferenceClick = async (url: string) => {
          const documentId = new URLSearchParams(new URL(url).search).get(
            'file_id',
          );

          const page = new URLSearchParams(new URL(url).search).get(
            'reference',
          );

          const params = {
            file_id: documentId!,
          };

          if (
            activePdfID &&
            activePdfID.file._id === documentId &&
            activePdfID.page === page
          ) {
            return;
          }

          setShowPdfViewer(true);
          setShowMakeWithAiContent(false);

          try {
            const response = await getURL(params);
            setActivePdfID({ file: response.data[0], page });
          } catch (error) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: 'Users need to be logged in to view PDF Reference',
            });
          }

          setShowPip(false);
          setShowPdfViewer(true);
        };

        return (
          <div className="inline-block" id="footnote-file">
            <div
              className="text-[#1462EC] hover:text-[#1462EC]/60 w-fit ml-1.5  flex items-center justify-center font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full"
              onMouseDown={() => {
                setIsVideoPlaying(false);
                // setVideoPlayer({
                //   ...videoPlayer,
                //   videoIsPlaying: false,
                // });
              }}
              onMouseUp={() => handleReferenceClick(href)}
              // @ts-ignore
              // disabled={isClickDisabled}
              {...props}
            >
              {children}
            </div>
          </div>
        );
      }

      return (
        <a
          className={cn(
            'mb-2 text-[#1462EC] hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full',
            customA,
          )}
          target="_blank"
          {...props}
        >
          {children}
        </a>
      );
    },
    sup: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="text-[#1462EC] hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    sub: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="text-[#1462EC] hover:text-[#1462EC]/60 font-medium text-xs cursor-pointer bg-[#DFDFDF] hover:bg-hover-icon px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    code: ({ node, children, ...props }: ChildrenProps) => {
      const isInline =
        node &&
        node.position &&
        node.position.start.line === node.position.end.line;

      return (
        <CustomCode
          inline={isInline}
          chatId={id}
          className={cn(
            'scrollbar border-none bg-[#e7ebef] custom-code',
            customCode,
          )}
          {...props}
        >
          {children}
        </CustomCode>
      );
    },
    blockquote: ({ children, ...props }: ChildrenProps) => (
      <blockquote className="pl-6 mt-6 italic border-l-2 " {...props}>
        {children}
      </blockquote>
    ),
    table: ({ ...props }) => (
      <table
        className={`${customTable || 'custom-table overflow-auto'}`}
        {...props}
      />
    ),
    th: ({ ...props }) => (
      <th
        className={`${customTh} || 'custom-table th [&>:nth-child(2)]:bg-red-500'`}
        {...props}
      />
    ),
    td: ({ ...props }) => (
      <td
        className={`${customTd || 'custom-table w-full'}`}
        style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}
        {...props}
      />
    ),
  };
};
