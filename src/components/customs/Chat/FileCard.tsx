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

interface Props {
  file: FileItem;
}

const FileCard = ({ file }: Props) => {
  const [isProgressVisible, setIsProgressVisible] = useState(false);

  return (
    <div
      className={cn(
        'flex flex-col w-full px-4 py-2 my-2 border border-solid rounded-md bg-background-main border-stroke-main transition-all duration-200',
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
        <div className="flex flex-col items-start justify-start ml-2 text-text-paragraph">
          <span className="w-full text-base font-medium">
            {ellipseText(file.file_name || file.title || '', 40)}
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
          status,
          progress,
          isProgressVisible: isProgressVisibleChild,
        }) => {
          console.log('status', status);
          console.log('progress', progress);
          console.log('isProgressVisible', isProgressVisibleChild);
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
