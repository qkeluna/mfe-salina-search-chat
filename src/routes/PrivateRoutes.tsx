import UnderConstruction from '@/components/customs/UnderConstruction/UnderConstruction';
import MainpageLayout from '@/layouts/MainpageLayout';
import {
  AccountSettings,
  Chat,
  ChatDashboard,
  ChatHomepage,
  PrivacyPolicy,
  TermsOfService,
} from '@/pages/mainpages';
import ViewCollection from '@/pages/mainpages/ViewCollection';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        {/* still need to change path workflow due to main chat path conflict */}
        <Route path="/" element={<ChatHomepage />} />
        <Route
          path="/*"
          element={<Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />}
        />

        <Route path={`${MAIN_ROUTES.CHAT}`} element={<Chat />} />

        <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatHomepage />}>
          <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatDashboard />} />
          <Route path=":collection" element={<ViewCollection />} />
        </Route>

        <Route
          path={MAIN_ROUTES.ACCOUNT_SETTINGS}
          element={<AccountSettings />}
        />
        <Route path={MAIN_ROUTES.CREDITS} element={<UnderConstruction />} />
        <Route
          path={MAIN_ROUTES.RELEASE_NOTES}
          element={<UnderConstruction />}
        />
        <Route
          path={PUBLIC_ROUTES.PRIVACY_POLICY}
          element={<PrivacyPolicy />}
        />
        <Route
          path={PUBLIC_ROUTES.TERMS_OF_SERVICE}
          element={<TermsOfService />}
        />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
