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
        <Heading
          level={2}
          className="!lg:text-2xl mb-2 text-center !text-2xl font-semibold leading-[1.4]"
        >
          {modalLang.uploadFiles.heading}
        </Heading>

        <div className="flex flex-col items-center justify-center">
          <p className="text-xs font-normal text-placeholder-dark">
            {modalLang.uploadVideo.subSubHeading1}
          </p>
          <p className="text-xs font-normal text-placeholder-dark">
            {modalLang.uploadVideo.subSubHeading2}
          </p>
        </div>
        <br />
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
