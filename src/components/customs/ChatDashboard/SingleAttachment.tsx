/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { IFiles } from '@/lib/typings/IFile';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { videoType } from '@/lib/static/videoType';
import DropdownSort from '../DropdownSort/DropdownSort';
import FileMenus from '../MyFiles/FileMenus';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';

const SingleAttachment = (props: IFiles) => {
  const { file_name, date_updated, file_type } = props;
  return (
    <CardHoverWrapper className="flex w-full gap-2 rounded-md border border-stroke-card bg-red-500/0 px-2 py-2 hover:bg-hover-main">
      <div
        className={cn(
          'flex w-[2.5rem] flex-shrink-0 items-center justify-center bg-red-500/0',
          file_type === 'youtube' && 'w-[2.5rem]',
          file_type === 'audio' && 'w-[2.3rem]',
          file_type === 'pdf' && 'w-[2rem]',
        )}
      >
        {videoType[file_type || 'video'] || (
          <Icon.File width={40} height={40} className="text-[#3090FB]" />
        )}
      </div>
      <div className="w-[89%] bg-red-500/0">
        <p
          title={file_name}
          className="w-[92%] truncate text-[1rem] font-semibold"
        >
          {file_name}
        </p>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1">
            <Icon.ClockOutlined width={12} height={12} color="black" />
            <span className="text-[.8rem]">
              {formatTimeAgoCompact(date_updated!)}
            </span>
          </p>

          <DropdownSort
            // disabled={refetch}
            icon={
              <Icon.ThreeVerticalDots
                className={cn('w-[1rem] rotate-90 text-text-paragraph')}
              />
            }
            sortChildren={<FileMenus {...props} />}
            buttonClassName="border-none h-fit shadow-none focus-visible:ring-slate-950/0 bg-transparent hover:bg-transparent ml-auto p-0"
          />
        </div>
      </div>
    </CardHoverWrapper>
  );
};

export default SingleAttachment;
