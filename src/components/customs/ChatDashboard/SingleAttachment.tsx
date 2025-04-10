/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { IFiles } from '@/lib/typings/IFile';
import { cn, getRelativeDate } from '@/lib/utils';
import { videoType } from '@/lib/static/videoType';
import DropdownSort from '../DropdownSort/DropdownSort';
import FileMenus from '../MyFiles/FileMenus';

// type Props = { refetch: boolean } & IFiles;

const SingleAttachment = (props: IFiles) => {
  const { file_name, date_updated, file_type } = props;
  return (
    <div className="border-stroke-card border rounded-md flex gap-2 w-full bg-red-500/0 px-2 py-2 hover:bg-hover-main">
      <div
        className={cn(
          'flex-shrink-0 w-[2.5rem] bg-red-500/0 flex items-center justify-center',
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
          className="text-[1rem] font-semibold truncate w-[92%]"
        >
          {file_name}
        </p>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1">
            <Icon.ClockOutlined width={12} height={12} color="black" />
            <span className="text-[.8rem]">
              {/* {getDateDistanceV1(date_updated!, { h: 8 }, true, true)} */}
              {getRelativeDate(date_updated!)}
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
    </div>
  );
};

export default SingleAttachment;
