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
    <div className="xs:px-10 w-full min-w-0 px-4 py-4 pb-6 sm:px-6">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading
          level={3}
          className="!lg:text-2xl mb-2 text-center !text-2xl font-semibold leading-[1.4]"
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
