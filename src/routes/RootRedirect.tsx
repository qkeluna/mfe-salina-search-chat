import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useSearchParams, Navigate } from 'react-router-dom';

const RootRedirect = () => {
  const [searchParams] = useSearchParams();
  const rid = searchParams.get('rid');
  const fileId = searchParams.get('fileId');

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
