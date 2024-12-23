import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import { ShareChat } from '@/pages/mainpages';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />
        <Route path="/*" element={<Navigate to={AUTH_ROUTES.LOGIN} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
