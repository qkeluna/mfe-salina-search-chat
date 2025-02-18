import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useEffect } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';

const RootRedirect = () => {
  const [searchParams] = useSearchParams();
  const rid = searchParams.get('rid');
  const fileId = searchParams.get('fileId');

  useEffect(() => {
    // Redirects to home page if the current room ID is modified
    if (rid) {
      const storedRid = sessionStorage.getItem('currentRoomId');

      if (!storedRid) {
        sessionStorage.setItem('currentRoomId', rid);
      } else if (rid !== storedRid) {
        sessionStorage.removeItem('currentRoomId');
        window.location.href = '/home';
      }
    }

    // Redirects to home page if the current file ID is modified
    if (fileId) {
      const storedFileId = sessionStorage.getItem('currentFileId');

      if (!storedFileId) {
        sessionStorage.setItem('currentFileId', fileId);
      } else if (fileId !== storedFileId) {
        sessionStorage.removeItem('currentFileId');
        window.location.href = '/home';
      }
    }
  }, [rid, fileId]);

  if (rid && fileId) {
    return (
      <Navigate
        to={`${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?rid=${rid}&fileId=${fileId}`}
      />
    );
  }

  if (fileId && !rid) {
    return (
      <Navigate
        to={`${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${fileId}`}
      />
    );
  }

  if (rid) {
    return <Navigate to={`${MAIN_ROUTES.CHAT_HOMEPAGE}/chat?rid=${rid}`} />;
  }

  return <Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />;
};

export default RootRedirect;
