import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Navigate, useSearchParams } from 'react-router-dom';

const RootRedirect = () => {
  const [searchParams] = useSearchParams();
  const rid = searchParams.get('rid');
  const fileId = searchParams.get('fileId');
  const worknoteId = searchParams.get('worknoteId');

  if (rid && fileId) {
    const baseUrl = `${MAIN_ROUTES.DOCUMENT.CHAT}?rid=${rid}&fileId=${fileId}`;
    const urlWithWorknote = worknoteId
      ? `${baseUrl}&worknoteId=${worknoteId}`
      : baseUrl;
    return <Navigate to={urlWithWorknote} />;
  }

  if (fileId && !rid) {
    const baseUrl = `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${fileId}`;
    const urlWithWorknote = worknoteId
      ? `${baseUrl}&worknoteId=${worknoteId}`
      : baseUrl;
    return <Navigate to={urlWithWorknote} />;
  }

  if (rid) {
    return <Navigate to={`${MAIN_ROUTES.CHAT_HOMEPAGE}/chat?rid=${rid}`} />;
  }

  return <Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />;
};

export default RootRedirect;
