/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { bebotUploadService } from '@/dataServices/bebot/upload';
import useUploadFile from '@/hooks/useUploadFile';
import { FILE_TYPES } from '@/lib/constants';
import { getFileTypeIconForAttachment } from '@/lib/helpers/getFileTypeIcon';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';

interface Props {
  fileType: string;
  fileName: string;
  fileId: string;
  transcriptionId?: string;
}

const FileAttachmentsCard = ({
  fileType,
  fileName,
  fileId,
  transcriptionId,
}: Props) => {
  const { getURL } = bebotUploadService();

  const [isLoading, setIsLoading] = useState(false);

  const { setShowPip, showPip, setResetPlayerState } = videoPlayerStore([
    'setShowPip',
    'showPip',
    'setResetPlayerState',
  ]);
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setActivePdfID,
    setShowActivitySidebar,
    setShowFilesSidebar,
    setActiveIcon,
    showPdfViewer,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setActivePdfID',
    'setShowActivitySidebar',
    'setShowFilesSidebar',
    'setActiveIcon',
    'showPdfViewer',
  ]);
  const { videoDetails, setIsNotesClicked, setActiveNoteId, setShowNotes } =
    transcribeStore([
      'videoDetails',
      'setIsNotesClicked',
      'setActiveNoteId',
      'setShowNotes',
    ]);
  const { videoInfo } = useUploadFile();

  const { mutateAsync: getUrlMutation, isLoading: isLoadingApiUrl } =
    useMutation(getURL);

  const [disableClickFile, setDisableClickFile] = useState(false);

  const { pathname } = useLocation();
  const isInDocumentTranslateAI =
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.TRANSLATE}`) ||
    pathname.includes(`document/${MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}`);

  const handleShowPdfViewer = (id: string) => {
    if (showPdfViewer) {
      setShowPdfViewer(false);
      setActiveIcon([]);
      setShowActivitySidebar(true);
      return;
    }

    const params = {
      file_id: id,
    };

    setDisableClickFile(true);

    getUrlMutation(params, {
      onSuccess: (res: any) => {
        setActivePdfID({ file: res.data[0], page: 1 });
        setShowPdfViewer(true);
        setActiveIcon(['pdf', 'files']);
        setShowNotes(false);
        setShowActivitySidebar(false);
        setDisableClickFile(false);

        if (isInDocumentTranslateAI) {
          setShowDocumentChat(false);
        }
      },
    });
  };

  const handleChangeVideoSource = async (id: string) => {
    setResetPlayerState();
    setIsLoading(true);
    await videoInfo({ processId: id, stopProcess: true });
    setIsLoading(false);
  };

  const handleShowPip = (id: string) => {
    if (showPip && videoDetails?._id === id) {
      setShowPip(false);
    } else {
      handleChangeVideoSource(id!);
    }
  };

  return (
    <div
      onClick={() => {
        if (fileType !== 'note') {
          if (FILE_TYPES.includes(fileType!)) {
            handleShowPdfViewer(fileId);
            setShowPip(false);
          } else {
            handleShowPip(transcriptionId!);
          }
        } else {
          setShowActivitySidebar(false);
          setShowPdfViewer(false);
          setShowFilesSidebar(false);
          setShowNotes(true);
          setIsNotesClicked(true);
          setActiveNoteId(fileId);
        }
      }}
      className={cn(
        'flex gap-1 items-center cursor-pointer hover:bg-background-main/60 bg-background-main px-2 py-1 rounded-lg max-w-[260px] relative border border-stroke-main text-text-paragraph',
        (disableClickFile || isLoadingApiUrl || isLoading) &&
          'pointer-events-none ',
      )}
    >
      <span className="w-5 flex-shrink-0">
        {getFileTypeIconForAttachment(fileType)}
      </span>

      <p className="text-xs truncate">{fileName}</p>
    </div>
  );
};

export default FileAttachmentsCard;
