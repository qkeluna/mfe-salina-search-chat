import ChatParent from '@/components/customs/ChatWithDocs/ChatParent';
import TranslateDocument from '@/components/customs/ChatWithDocs/TranslateDocument';
import UnderConstruction from '@/components/customs/UnderConstruction/UnderConstruction';
import MainpageLayout from '@/layouts/MainpageLayout';
import {
  AccountSettings,
  Chat,
  ChatDashboard,
  ChatHomepage,
  // Home,
  PrivacyPolicy,
  ShareChat,
  TermsOfService,
} from '@/pages/mainpages';
import ViewCollection from '@/pages/mainpages/ViewCollection';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import MakeWithAiDashboard from 'transcriptions/MakeWithAiDashboard';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        <Route path="/" element={<Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />} />

        {/* Default Chat Routes */}
        <Route path={MAIN_ROUTES.CHAT} element={<Chat />} />
        <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatHomepage />}>
          <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatDashboard />} />
          <Route path=":collection" element={<ViewCollection />} />
        </Route>

        {/* Chat with Document Routes */}
        <Route path={MAIN_ROUTES.DOCUMENT.VIEW} element={<ChatParent />}>
          <Route path={MAIN_ROUTES.DOCUMENT.CHAT} element={<Chat />} />
          <Route
            path={MAIN_ROUTES.DOCUMENT.TRANSLATE}
            element={<TranslateDocument />}
          />
          <Route
            path={MAIN_ROUTES.MAKE_WITH_AI}
            element={<MakeWithAiDashboard />}
          />
        </Route>

        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />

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
