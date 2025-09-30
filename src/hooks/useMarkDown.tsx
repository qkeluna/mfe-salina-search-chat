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
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useLocation } from 'react-router-dom';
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
  customH5?: any;
  customH6?: any;
  customTable?: any;
  customTh?: any;
  customTd?: any;
  customeOl?: any;
  customCode?: string;
  customPre?: string;
  customUl?: string;
  customStrong?: string;
}

export type ChildrenProps = {
  children?: React.ReactNode;
  node?: any;
  href?: string | undefined;
};

/**
 * Creates markdown elements with customizable styles.
 * Accepts various customization options for different HTML elements.
 *
 * @param {Object} params - The customization parameters.
 * @param {string} [params.id] - An optional identifier.
 * @param {string} [params.customP] - Custom styles for paragraph elements.
 * @param {string} [params.customA] - Custom styles for anchor elements.
 * @param {string} [params.customH1] - Custom styles for H1 elements.
 * @param {string} [params.customeOl] - Custom styles for ordered lists.
 * @param {string} [params.customLi] - Custom styles for list items.
 * @param {string} [params.customH2] - Custom styles for H2 elements.
 * @param {string} [params.customH3] - Custom styles for H3 elements.
 * @param {string} [params.customH4] - Custom styles for H4 elements.
 * @param {string} [params.customH5] - Custom styles for H5 elements.
 * @param {string} [params.customH6] - Custom styles for H6 elements.
 * @param {string} [params.customPre] - Custom styles for preformatted text.
 * @param {string} [params.customCode] - Custom styles for code elements.
 * @param {string} [params.customUl] - Custom styles for unordered lists.
 * @param {string} [params.customTable] - Custom styles for tables.
 * @param {string} [params.customTh] - Custom styles for table header cells.
 * @param {string} [params.customTd] - Custom styles for table data cells.
 * @param {string} [params.customStrong] - Custom styles for strong elements.
 */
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
  customH5,
  customH6,
  customPre,
  customCode,
  customUl,
  customTable,
  customTh,
  customTd,
  customStrong,
}: Props) => {
  const { pathname } = useLocation();
  const isMakeWithAi = pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA);

  return {
    pre: ({ children, ...props }: ChildrenProps) => {
      return (
        <pre
          className={cn('relative text-text-paragraph', customPre)}
          {...props}
        >
          {children}
        </pre>
      );
    },
    p: ({ children, ...props }: ChildrenProps) => {
      return (
        <p
          className={cn(
            'my-2 whitespace-pre-line break-words text-sm leading-[1.8] text-text-paragraph',
            customP,
            isMakeWithAi && 'text-default my-0',
          )}
          {...props}
        >
          {children}
        </p>
      );
    },
    li: ({ children, ...props }: ChildrenProps) => {
      return (
        <li
          className={cn(
            'ml-3 mt-4 whitespace-normal text-[14px] text-text-paragraph',
            customLi,
            isMakeWithAi && 'text-default ml-5 list-disc whitespace-normal',
          )}
          {...props}
        >
          {children}
        </li>
      );
    },
    ul: ({ children, ...props }: ChildrenProps) => (
      <ul
        className={cn(
          'mb-2 ml-5 mt-4 list-disc text-text-paragraph',
          customUl,
          isMakeWithAi && 'text-default ml-5 list-disc whitespace-normal',
        )}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: ChildrenProps) => (
      <ol
        className={cn(
          'ml-5 list-decimal whitespace-normal text-text-paragraph',
          customeOl,
          isMakeWithAi && 'text-default ml-5 list-decimal',
        )}
        {...props}
      >
        {children}
      </ol>
    ),
    h1: ({ children, ...props }: ChildrenProps) => {
      return (
        <h1
          className={cn(
            'text-4xl font-extrabold tracking-tight text-text-paragraph lg:text-5xl',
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
            'text-[1.25rem] font-semibold tracking-tight text-text-paragraph first:mt-0',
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
            'text-xl font-semibold tracking-tight text-text-paragraph',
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
          className={cn(
            'text-lg font-semibold tracking-tight text-text-paragraph',
            customH4,
          )}
          {...props}
        >
          {children}
        </h4>
      );
    },
    h5: ({ children, ...props }: ChildrenProps) => (
      <h5
        className={cn(
          'text-lg font-semibold tracking-tight text-text-paragraph',
          customH5,
        )}
        {...props}
      >
        {children}
      </h5>
    ),
    h6: ({ children, ...props }: ChildrenProps) => (
      <h6
        className={cn(
          'text-base font-semibold tracking-tight text-text-paragraph',
          customH6,
        )}
        {...props}
      >
        {children}
      </h6>
    ),
    a: ({ children, ...props }: ChildrenProps) => {
      const { href } = props;
      const { jumpTime } = useMoveTime();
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
        'setActiveIcon',
      ]);
      const { getURL } = bebotUploadService();

      if (href?.includes('salina') && !href?.includes('bebot')) {
        const timeStart = extractTimestampStart([href]);
        return (
          <div
            className={cn(
              'mb-2 ml-1 inline-block w-fit cursor-pointer rounded-full bg-gray-500 px-1 text-xs font-medium text-[#27286D] hover:bg-primary-500/60 hover:text-white',
            )}
            id="footnote-video"
            onMouseDown={() => {
              setIsVideoPlaying(false);
            }}
            onMouseUp={async () => {
              setTimeout(() => {
                if (showVideo === true) {
                  setShowPip(false);
                } else {
                  setActiveIcon(['pip']);
                  setShowPip(true);
                }
                setIsVideoPlaying(true);

                jumpTime({ time: Number(timeStart[0]), playVideo: true });
              }, 100);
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
              className="ml-1.5 cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-[#DFDFDF]/80"
              onMouseDown={() => {
                setIsVideoPlaying(false);
              }}
              onMouseUp={() => handleReferenceClick(href)}
              // @ts-ignore
              {...props}
            >
              {children}
            </div>
          </div>
        );
      }

      if (href?.includes('salina')) {
        const timeStart = extractTimestampStart([href]);
        return (
          <div
            className={cn(
              'mb-2 ml-1.5 inline-block w-fit cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-hover-icon hover:text-[#1462EC]/60',
            )}
            id="footnote-video"
            onMouseDown={() => {
              setIsVideoPlaying(false);
            }}
            onMouseUp={async () => {
              setTimeout(() => {
                setShowPip(true);
                setShowPdfViewer(false);
                setIsVideoPlaying(true);

                jumpTime({
                  time: Number(timeStart[0]),
                  playVideo: true,
                });
              }, 200);
            }}
            {...props}
          >
            {children}
          </div>
        );
      }

      return (
        <a
          className={cn(
            'ml-1.5 cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-[#DFDFDF]/80',
            customA,
          )}
          target="_blank"
          {...props}
        >
          {children}
        </a>
      );
    },
    strong: ({ children, ...props }: ChildrenProps) => (
      <strong
        className={cn(
          'text-xs !font-semibold',
          customStrong,
          isMakeWithAi && 'text-default !font-semibold',
        )}
        {...props}
      >
        {children}
      </strong>
    ),
    sup: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-hover-icon hover:text-[#1462EC]/60"
        {...props}
      >
        {children}
      </sub>
    ),
    sub: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="cursor-pointer rounded-full bg-[#DFDFDF] px-1 text-xs font-medium text-[#1462EC] hover:bg-hover-icon hover:text-[#1462EC]/60"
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
      const isDocument = node?.data?.meta?.includes('document');

      if (!isDocument) {
        return (
          <CustomCode
            inline={isInline}
            chatId={id}
            className={cn(
              'scrollbar custom-code border-none bg-[#e7ebef]',
              customCode,
            )}
            {...props}
          >
            {children}
          </CustomCode>
        );
      }

      return null;
    },
    blockquote: ({ children, ...props }: ChildrenProps) => (
      <blockquote
        className="text-default mt-6 border-l-2 pl-6 italic"
        {...props}
      >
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
