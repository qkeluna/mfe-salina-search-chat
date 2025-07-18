import { useState } from 'react';
import Heading from '../Typography/Heading';
import FromComputer from '../UploadVideo/FromComputer';

const UploadFile = ({
  isInProjectRoute = false,
}: {
  isInProjectRoute?: boolean;
}) => {
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );
  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading
          level={3}
          className="text-center !text-2xl !lg:text-2xl leading-[1.4] font-semibold mb-2"
        >
          Attach File
        </Heading>

        <br />
      </div>

      {activeMode !== 'link' && (
        <FromComputer
          canUploadDocuments
          setActiveMode={setActiveMode}
          uploadFrom={isInProjectRoute ? 'project' : 'chat'}
        />
      )}
    </div>
  );
};
export default UploadFile;
