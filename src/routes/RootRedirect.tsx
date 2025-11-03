import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Navigate, useSearchParams } from 'react-router-dom';

const RootRedirect = () => {
  const [searchParams] = useSearchParams();
  const rid = searchParams.get('rid');
  const fileId = searchParams.get('fileId');
  const worknoteId = searchParams.get('worknoteId');

  if (rid && fileId) {
    let baseUrl = '';

    if (worknoteId) {
      baseUrl = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?rid=${rid}&fileId=${fileId}&worknoteId=${worknoteId}`;
    } else {
      baseUrl = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?rid=${rid}&fileId=${fileId}`;
    }

    return <Navigate to={baseUrl} />;
  }

  if (fileId && !rid) {
    let baseUrl = '';

    if (worknoteId) {
      baseUrl = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${fileId}&worknoteId=${worknoteId}`;
    } else {
      baseUrl = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${fileId}`;
    }

    return <Navigate to={baseUrl} />;
  }

  if (rid) {
    return <Navigate to={`${MAIN_ROUTES.CHAT_HOMEPAGE}/chat?rid=${rid}`} />;
  }

  return <Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />;
};

export default RootRedirect;
