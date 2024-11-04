import {
  AccountVerify,
  ChangePassword,
  ForgotPassword,
  Login,
  Register,
  Verify,
} from '@/pages/auths';
import OAuth from '@/pages/auths/OAuth';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import { TermsOfService, PrivacyPolicy, ShareChat } from '@/pages/mainpages';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />
        {/* <Route
          path={PUBLIC_ROUTES.AGENTS_MESSAGES}
          element={<ShareMessages />}
        /> */}
        <Route
          path={PUBLIC_ROUTES.PRIVACY_POLICY}
          element={<PrivacyPolicy />}
        />
        <Route
          path={PUBLIC_ROUTES.TERMS_OF_SERVICE}
          element={<TermsOfService />}
        />
        {/* Auth routes */}
        <Route path={AUTH_ROUTES.LOGIN} element={<Login />} />
        <Route path={AUTH_ROUTES.OATH} element={<OAuth />} />
        <Route path={AUTH_ROUTES.REGISTER} element={<Register />} />
        <Route path={AUTH_ROUTES.VERIFY} element={<Verify />} />
        <Route path={AUTH_ROUTES.ACCOUNT_VERIFY} element={<AccountVerify />} />
        <Route path={AUTH_ROUTES.FORGOT} element={<ForgotPassword />} />
        <Route path={AUTH_ROUTES.CHANGE} element={<ChangePassword />} />
        <Route path="/*" element={<Navigate to={AUTH_ROUTES.LOGIN} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
