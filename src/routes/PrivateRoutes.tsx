import ChatParent from '@/components/customs/ChatWithDocs/ChatParent';
import TranslateDocument from '@/components/customs/ChatWithDocs/TranslateDocument';
import MakeWithAiDashboard from '@/components/customs/MakeWithAi/MakeWithAiDashboard';
import UnderConstruction from '@/components/customs/UnderConstruction/UnderConstruction';
import MainpageLayout from '@/layouts/MainpageLayout';
import {
  Chat,
  ChatDashboard,
  ChatHomepage,
  ShareChat,
} from '@/pages/mainpages';
import ViewCollection from '@/pages/mainpages/ViewCollection';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';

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

  if (rid) {
    return <Navigate to={`${MAIN_ROUTES.CHAT_HOMEPAGE}/chat?rid=${rid}`} />;
  }

  return <Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />;
};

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
            path={MAIN_ROUTES.DOCUMENT.MAKE_WITH_AI}
            element={<MakeWithAiDashboard />}
          />
        </Route>

        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />

        <Route path={MAIN_ROUTES.CREDITS} element={<UnderConstruction />} />
        <Route
          path={MAIN_ROUTES.RELEASE_NOTES}
          element={<UnderConstruction />}
        />

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
