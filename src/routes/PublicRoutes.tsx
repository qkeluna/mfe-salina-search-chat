import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import { ShareChat } from '@/pages/mainpages';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
