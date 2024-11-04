/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useEffect, useState } from 'react';
// import { useLocation } from 'react-router-dom';
// import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import FromComputer from './FromComputer';

interface Props {
  isInHomeCard?: boolean;
  // setMessages?: React.Dispatch<React.SetStateAction<MessageType[]>>;
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  multipleFiles?: boolean;
}

const UploadVideo = ({
  isInHomeCard,
  // setMessages,
  canUploadDocuments,
  multipleFiles,
  canUploadVideos,
}: Props) => {
  // const location = useLocation();
  const { resetState: resetUploadStore } = useUploadStore();
  // const { pathname } = location;
  // const isInMyFiles = isInHomeCard || pathname.includes('/files');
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
        {canUploadVideos && (
          <>
            <SubHeading
              level={3}
              className="text-center mb-2 text-[#697586] font-medium"
            >
              {modalLang.uploadVideo.subHeading}
            </SubHeading>
            <br />
            <div className="mt-3 space-y-[.1rem]">
              <p className="text-[.77rem] text-[#697586CC] font-normal">
                {modalLang.uploadVideo.subSubHeading}
              </p>
            </div>
            <br />
          </>
        )}

        {canUploadDocuments && (
          <div className="mt-4 mb-6">
            <p className="text-sm text-[#697586CC] font-normal !m-0">
              {modalLang.uploadFiles.subHeading}
            </p>
          </div>
        )}
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {activeMode !== 'link' && (
        <FromComputer
          canUploadDocuments={canUploadDocuments}
          canUploadVideos={canUploadVideos}
          setActiveMode={setActiveMode}
          isInHomeCard={isInHomeCard}
          // setMessages={setMessages}
          multipleFiles={multipleFiles}
        />
      )}

      {canUploadVideos && (
        <>
          {/* {activeMode === 'none' && (
            <Flex variant="centered" className="gap-4 my-8">
              <div className="border-t flex-1 border-[#CBD5E1]" />
              <BodyText level={4}>OR</BodyText>
              <div className="border-t flex-1 border-[#CBD5E1]" />
            </Flex>
          )} */}

          {/* INSERT YT LINK */}
          {/* {activeMode !== 'upload' && (
            <FromLink
              setActiveMode={setActiveMode}
              isInHomeCard={isInHomeCard}
              multipleFiles={multipleFiles}
            />
          )} */}
        </>
      )}
    </div>
  );
};

export default UploadVideo;
