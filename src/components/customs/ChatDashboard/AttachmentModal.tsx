// import { Video, ClockOutlined, ThreeVerticalDots } from '@/assets/icons';
import { Input } from '@/components/ui';
import { IFiles } from '@/lib/typings/IFile';
import { useState } from 'react';
import _ from 'lodash';
import SingleAttachment from './SingleAttachment';

type Props = {
  attachments?: IFiles[];
};

const AttachmentModal = ({ attachments }: Props) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = () => {
    const result = attachments?.filter((attachment) =>
      attachment.file_name
        ?.toLocaleLowerCase()
        ?.includes(searchQuery.toLocaleLowerCase()),
    );

    return result;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    setSearchQuery(value);
  };

  const debounceHandler = _.debounce(handleInputChange, 500);

  return (
    <div className="p-2">
      <p className="font-semibold text-[1.3rem]">Attachments</p>
      <div className="mr-3">
        <Input
          id="attachments-input-attachmentmodal"
          className="mb-3"
          onChange={debounceHandler}
          placeholder="Search Atttachments"
        />
      </div>

      {attachments?.length === 0 && (
        <div className="flex justify-center items-center h-[4rem]">
          <p>No Attachment Available</p>
        </div>
      )}

      {attachments?.length !== 0 && (
        <div className="space-y-2 scrollbar max-h-[20rem] pr-3">
          {filteredData()?.map((attachment) => {
            return <SingleAttachment {...attachment} />;
          })}

          {/* <div className="border-stroke-card border rounded-md flex gap-1 w-full bg-red-500/0 px-2 py-1">
            <Video className="aspect-square w-[2.5rem] text-[#5000FF]" />
            <div className="w-full">
              <p className="text-[1rem] font-semibold">Welcome Video.mp4</p>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1">
                  <ClockOutlined width={12} height={12} color="black" />
                  <span className="text-[.8rem]">1d ago</span>
                </p>
                <Button
                  className="h-fit p-0"
                  variant="ghost"
                  icon={<ThreeVerticalDots className="w-[1rem] -rotate-90" />}
                />
              </div>
            </div>
          </div>
          <div className="border-stroke-card border rounded-md flex gap-1 w-full bg-red-500/0 px-2 py-1">
            <Video className="aspect-square w-[2.5rem] text-[#5000FF]" />
            <div className="w-full">
              <p className="text-[1rem] font-semibold">Welcome Video.mp4</p>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1">
                  <ClockOutlined width={12} height={12} color="black" />
                  <span className="text-[.8rem]">1d ago</span>
                </p>
                <Button
                  className="h-fit p-0"
                  variant="ghost"
                  icon={<ThreeVerticalDots className="w-[1rem] -rotate-90" />}
                />
              </div>
            </div>
          </div>
          <div className="border-stroke-card border rounded-md flex gap-1 w-full bg-red-500/0 px-2 py-1">
            <Video className="aspect-square w-[2.5rem] text-[#5000FF]" />
            <div className="w-full">
              <p className="text-[1rem] font-semibold">Welcome Video.mp4</p>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1">
                  <ClockOutlined width={12} height={12} color="black" />
                  <span className="text-[.8rem]">1d ago</span>
                </p>
                <Button
                  className="h-fit p-0"
                  variant="ghost"
                  icon={<ThreeVerticalDots className="w-[1rem] -rotate-90" />}
                />
              </div>
            </div>
          </div>
          <div className="border-stroke-card border rounded-md flex gap-1 w-full bg-red-500/0 px-2 py-1">
            <Video className="aspect-square w-[2.5rem] text-[#5000FF]" />
            <div className="w-full">
              <p className="text-[1rem] font-semibold">Welcome Video.mp4</p>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1">
                  <ClockOutlined width={12} height={12} color="black" />
                  <span className="text-[.8rem]">1d ago</span>
                </p>
                <Button
                  className="h-fit p-0"
                  variant="ghost"
                  icon={<ThreeVerticalDots className="w-[1rem] -rotate-90" />}
                />
              </div>
            </div>
          </div> */}
        </div>
      )}
    </div>
  );
};

export default AttachmentModal;
