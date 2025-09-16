// import { Video, ClockOutlined, ThreeVerticalDots } from '@/assets/icons';
import { Input } from '@/components/ui';
import { IFiles } from '@/lib/typings/IFile';
import _ from 'lodash';
import { useState } from 'react';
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
    <div className="flex flex-col gap-3 p-2">
      <p className="text-[1.3rem] font-semibold">Attachments</p>
      <div className="mr-3">
        <Input
          id="attachments-input-attachmentmodal"
          onChange={debounceHandler}
          placeholder="Search Atttachments"
        />
      </div>

      {attachments?.length === 0 && (
        <div className="flex h-[4rem] items-center justify-center">
          <p>No Attachment Available</p>
        </div>
      )}

      {attachments?.length !== 0 && (
        <div className="scrollbar -ml-2 max-h-[20rem] space-y-2 overflow-y-auto p-1">
          {filteredData()?.map((attachment) => {
            return <SingleAttachment {...attachment} />;
          })}
        </div>
      )}
    </div>
  );
};

export default AttachmentModal;
