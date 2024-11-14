import { useState } from 'react';
import Heading from '../Typography/Heading';
// import FileInput from './FileInput';
import FromComputer from '../UploadVideo/FromComputer';

// interface Props {
//   refetch: () => void;
// }

const UploadFile = () => {
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );
  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="text-center font-bold mb-2">
          Attach File
        </Heading>

        <br />
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {/* <FileInput refetch={refetch} /> */}

      {activeMode !== 'link' && (
        <FromComputer
          canUploadDocuments
          setActiveMode={setActiveMode}
          uploadFrom="/chat"
          // isInHomeCard={isInHomeCard}
          // setMessages={setMessages}
          // multipleFiles={multipleFiles}
        />
      )}
    </div>
  );
};
export default UploadFile;
