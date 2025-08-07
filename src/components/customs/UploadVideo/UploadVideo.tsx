/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { useEffect, useState } from 'react';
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
    <div className="xs:px-10 w-full min-w-0 px-4 py-4 pb-6 sm:px-6">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="mb-2 text-center font-bold text-[#000]">
          {modalLang.uploadFiles.heading}
        </Heading>
        <div className="mb-6 mt-4">
          <p className="!m-0 text-sm font-normal text-[#697586CC]">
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
