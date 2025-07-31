/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { videoType } from '@/lib/static/videoType';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { DateTime } from 'luxon';
import { useState } from 'react';
import FileCardProgressbar from './FileCardProgressbar';

type FileStatusProps = {
  progress?: number;
  isProgressVisible?: boolean;
};

interface Props {
  file: FileItem;
  activityCard?: boolean;
  fileStatus?: (props: FileStatusProps) => void;
}

const FileCard = ({ file, activityCard, fileStatus }: Props) => {
  const [isProgressVisible, setIsProgressVisible] = useState(false);

  if (activityCard) {
    return (
      <div className="mb-2 flex w-fit flex-col rounded-md bg-background-main px-4 py-2 transition-all duration-200">
        <div className="flex items-center justify-start">
          <div className="w-[1.8rem]">
            {videoType[file.file_type || 'video'] || (
              <Icon.File width={30} height={30} className="text-[#3090FB]" />
            )}
          </div>
          <div className="ml-2 flex flex-col items-start justify-start gap-1 text-text-paragraph">
            <p className="flex w-full text-sm">
              {ellipseText(file.file_name || file.title || '', 50)}
            </p>
            <div className="m-0 flex items-center gap-1 p-0 text-[.7rem] leading-3">
              <span className="uppercase text-placeholder-main">
                {file.file_type && convertMimeToExtension(file.file_type)}
              </span>
              <span className="text-placeholder-main">
                {file.publisher && `• ${file.publisher}`}
              </span>
              <span className="text-placeholder-main">
                {file.file_size && ` • ${bytesToMB(file.file_size)}MB`}
              </span>
            </div>
          </div>
        </div>

        <FileCardProgressbar
          fileId={file.file_id!}
          hideProgressBar
          // callback function to get the state from the child
          status={({
            // status,
            progress,
            isProgressVisible: isProgressVisibleChild,
          }) => {
            if (fileStatus) {
              fileStatus({
                progress,
                isProgressVisible: isProgressVisibleChild,
              });
            }
            setIsProgressVisible(isProgressVisibleChild || false);
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'mb-2 flex w-full flex-col rounded-md border border-solid border-stroke-main bg-background-main px-4 py-2 transition-all duration-200',
        isProgressVisible ? 'min-w-[300px]' : 'min-w-0',
      )}
    >
      <div className="flex items-center justify-start">
        <div
          className={cn('w-[2.5rem]', file.file_type === 'audio' && 'w-[2rem]')}
        >
          {videoType[file.file_type || 'video'] || (
            <Icon.File width={40} height={40} className="text-[#3090FB]" />
          )}
        </div>
        <div className="ml-2 flex flex-col items-start justify-start text-text-paragraph">
          <span className="w-full text-base font-medium">
            {ellipseText(file.file_name || file.title || '', 50)}
          </span>

          <span className="text-xs text-placeholder-main">
            {file.file_type && convertMimeToExtension(file.file_type) && (
              <span className="font-medium uppercase">{file.file_type}</span>
            )}
            {file.publisher && `• ${file.publisher}`}{' '}
            {file.file_size && `• ${bytesToMB(file.file_size)}MB`}
            {file.date_published &&
              DateTime.fromFormat(
                file.date_published,
                'yyyy-MM-dd HH:mm:ss',
              ).toFormat('MMMM dd, yyyy')}
          </span>
        </div>
      </div>
      <FileCardProgressbar
        fileId={file.file_id!}
        status={({
          // status,
          // progress,
          isProgressVisible: isProgressVisibleChild,
        }) => {
          setIsProgressVisible(isProgressVisibleChild || false);
        }}
      />

      {/* {fileProgressMessage !== '' && (
        <span className="mt-1 text-xs text-red-500">{fileProgressMessage}</span>
      )} */}
    </div>
  );
};

export default FileCard;
