/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useEffect, useState } from 'react';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import Heading from '../Typography/Heading';
import FromComputer from './FromComputer';

interface Props {
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  maxFilesCanUpload?: number;
  uploadFrom?: 'chat' | 'project' | 'myFiles';
}

const UploadVideo = ({
  canUploadDocuments,
  canUploadVideos,
  maxFilesCanUpload,
  uploadFrom,
}: Props) => {
  const { resetState: resetUploadStore } = useUploadStore();
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );

  useEffect(() => {
    resetUploadStore();
  }, []);

  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="text-center font-bold mb-2 text-[#000]">
          {modalLang.uploadFiles.heading}
        </Heading>
        <div className="mt-4 mb-6">
          <p className="text-sm text-[#697586CC] font-normal !m-0">
            {modalLang.uploadFiles.subHeading}
          </p>
        </div>
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {activeMode !== 'link' && (
        <FromComputer
          maxFilesCanUpload={maxFilesCanUpload}
          canUploadDocuments={canUploadDocuments}
          canUploadVideos={canUploadVideos}
          setActiveMode={setActiveMode}
          uploadFrom={uploadFrom}
        />
      )}
    </div>
  );
};

export default UploadVideo;
