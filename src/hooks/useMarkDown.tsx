/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import CustomCode from '@/components/customs/CustomElements/CustomCode';
import { extractTimestampStart } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import '@/styles/CustomTable.css';

import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { toast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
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
  // node?: React.ReactNode;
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
            'whitespace-pre-line break-words text-sm leading-[22px] mt-2 mb-2 text-text-paragraph',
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
    // ul: ({ children, ...props }: ChildrenProps) => {
    //   return (
    //     <ul
    //       className={cn(
    //         'mb-2 list-inside list-disc text-[14px] [&_p]:inline',
    //         customUl,
    //       )}
    //       {...props}
    //     >
    //       {children}
    //     </ul>
    //   );
    // },
    // ol: ({ children, ...props }: ChildrenProps) => {
    //   return (
    //     <ol
    //       className={cn(
    //         'mb-2 ml-4 list-decimal text-[14px] break-words whitespace-pre-line [&_p]:inline',
    //         customeOl,
    //       )}
    //       {...props}
    //     >
    //       {children}
    //     </ol>
    //   );
    // },
    h1: ({ children, ...props }: ChildrenProps) => {
      return (
        <h1
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH1,
          )}
          {...props}
        >
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }: ChildrenProps) => {
      return (
        <h2
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH2,
          )}
          {...props}
        >
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }: ChildrenProps) => {
      return (
        <h3
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH3,
          )}
          {...props}
        >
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
      const { setShowPdfViewer, setActivePdfID, activePdfID } = useMainStore([
        'setShowPdfViewer',
        'setActivePdfID',
        'activePdfID',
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
            file_id: [documentId!],
          };

          if (
            activePdfID &&
            activePdfID.file._id === documentId &&
            activePdfID.page === page
          ) {
            return;
          }

          setShowPdfViewer(true);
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
              className="text-[#27286D] w-fit ml-1.5  flex items-center justify-center hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full"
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
            'mb-2 text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full',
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
        className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    sub: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    code: ({ children, ...props }: ChildrenProps) => (
      <CustomCode
        chatId={id}
        inline={false}
        className={`${
          customCode || 'scrollbar border-none bg-[#e7ebef] custom-code'
        }`}
        {...props}
      >
        {children}
      </CustomCode>
    ),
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

// const useCustomMarkdownComponents = ({ id }: { id: string }) => {
//   const [isClickDisabled, setClickDisabled] = useState(false);
//   const { getURL } = bebotUploadService();
//   const { mutateAsync: getUrlMutation } = useMutation(getURL);

//   const markDownComponents = {
//     h1: ({ children, ...props }: ChildrenProps) => (
//       <h1
//         className="text-4xl font-extrabold tracking-tight lg:text-5xl"
//         {...props}
//       >
//         {children}
//       </h1>
//     ),
//     h2: ({ children, ...props }: ChildrenProps) => (
//       <h2
//         className="pb-2 text-[1.25rem] font-semibold tracking-tight first:mt-0"
//         {...props}
//       >
//         {children}
//       </h2>
//     ),
//     h3: ({ children, ...props }: ChildrenProps) => (
//       <h3 className="text-2xl font-semibold tracking-tight" {...props}>
//         {children}
//       </h3>
//     ),
//     h4: ({ children, ...props }: ChildrenProps) => (
//       <h4 className="text-xl font-semibold tracking-tight" {...props}>
//         {children}
//       </h4>
//     ),
//     ul: ({ children, ...props }: ChildrenProps) => (
//       <ul className="mt-1 mb-2 ml-5 list-disc" {...props}>
//         {children}
//       </ul>
//     ),
//     ol: ({ children, ...props }: ChildrenProps) => (
//       <ol className="mt-1 mb-2 ml-5 list-decimal" {...props}>
//         {children}
//       </ol>
//     ),
//     blockquote: ({ children, ...props }: ChildrenProps) => (
//       <blockquote className="pl-6 mt-6 italic border-l-2" {...props}>
//         {children}
//       </blockquote>
//     ),
//     p: ({ children, ...props }: ChildrenProps) => (
//       <p
//         className="mb-4 whitespace-pre-line break-words text-[0.968rem] leading-7"
//         {...props}
//       >
//         {children}
//       </p>
//     ),
//     a: ({ children, ...props }: ChildrenProps) => {
//       // const href = props?.node?.properties.href?.toString() || '';
//       const { href } = props;
//       const { handleMoveTime } = useMoveTime();

//       if (href?.includes('bebot')) {
//         let page: any;
//         let documentId;
//         // let ChildPage: any;

//         const handleReferenceClick = async (url: any) => {
//           setClickDisabled(true);

//           // setTimeout(() => {}, 500);
//           const decodedUrl = decodeURIComponent(url);
//           const hrefRegex = /href="#(.*?)"/;

//           page = decodedUrl?.match(hrefRegex)?.[1];

//           const docIdRegex = /document_id="(.*?)"/;

//           documentId = decodedUrl?.match(docIdRegex)?.[1];

//           const params = {
//             file_id: [documentId],
//           };

//           // try {
//           //   await getUrlMutation(params);
//           // } catch {
//           //   console.log('error');
//           // }
//           await getUrlMutation(params, {
//             onSuccess: (res: any) => {
//               setActivePdfID({ file: res.data[0], page });
//               setClickDisabled(false);
//               setShowAgentSidebar(false);
//             },
//             onError: () => {
//               // console.log(
//               //   'Users need to be logged in to view PDF Reference',
//               // );
//               toast({
//                 variant: 'destructive',
//                 title: toastLang.error,
//                 description: 'Users need to be logged in to view PDF Reference',
//               });
//             },
//           });

//           await setShowPdfViewer(true);
//         };

//         return (
//           <div className="inline-block">
//             <div
//               className="text-[#27286D] w-fit  flex items-center justify-center hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full"
//               onClick={() => handleReferenceClick(href)}
//               // @ts-ignore
//               disabled={isClickDisabled}
//               {...props}
//             >
//               {children}
//             </div>
//           </div>
//         );
//       }

//       if (href?.includes('salina')) {
//         const a = extractTimestampStart([href]);
//         return (
//           <div
//             className={cn(
//               'mb-2 text-[#27286D] w-fit hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full inline-block',
//             )}
//             onClick={() => {
//               console.log();
//               handleMoveTime(Number(a[0]));
//             }}
//             // target="_blank"
//             {...props}
//           >
//             {/* {Number(a[0])} */}
//             {/* {convertSecondsToMinsAndHrs(Number(a[0]))} */}
//             {children}
//           </div>
//         );
//       }

//       return (
//         <div className="inline-block">
//           <a
//             className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full"
//             target="_blank"
//             {...props}
//           >
//             {children}
//           </a>
//         </div>
//       );
//     },

//     sub: ({ children, ...props }: ChildrenProps) => (
//       <sub
//         className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#27286D] px-1 rounded-full"
//         {...props}
//       >
//         {children}
//       </sub>
//     ),
//     sup: ({ children, ...props }: ChildrenProps) => (
//       <sub
//         className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#27286D] px-1 rounded-full"
//         {...props}
//       >
//         {children}
//       </sub>
//     ),
//     table: ({ node, ...props }: ChildrenProps) => (
//       <table className="overflow-auto custom-table" {...props} />
//     ),
//     th: ({ node, ...props }: ChildrenProps) => (
//       <th className="custom-table min-w-[100px] th" {...props} />
//     ),
//     td: ({ node, ...props }: ChildrenProps) => (
//       <td className="custom-table td min-w-[100px]" {...props} />
//     ),
//     code: ({ children, ...props }: ChildrenProps) => (
//       <CustomCode
//         chatId={id}
//         className="scrollbar border-none bg-[#e7ebef] custom-code"
//         {...props}
//       >
//         {children}
//       </CustomCode>
//     ),
//     pre: ({ children, ...props }: ChildrenProps) => (
//       <pre className="scrollbar" {...props}>
//         {children}
//       </pre>
//     ),
//   };

//   return {
//     markDownComponents,
//   };
// };

// export default useCustomMarkdownComponents;
