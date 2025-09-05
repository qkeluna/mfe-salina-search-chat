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
import ProjectsDashboard from '@/pages/mainpages/ProjectsDashboard';
import ProjectsHomepage from '@/pages/mainpages/ProjectsHomepage';
import ProjectWorkspace from '@/pages/mainpages/ProjectWorkspace';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import RootRedirect from './RootRedirect';
import UploadRedirect from './UploadRedirect';
import ViewCollectionRedirect from './ViewCollectionRedirect';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        <Route path="/" element={<Navigate to={MAIN_ROUTES.CHAT_HOMEPAGE} />} />

        {/* Default Chat Routes */}
        <Route path={MAIN_ROUTES.CHAT} element={<Chat />} />

        <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatHomepage />}>
          <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatDashboard />} />
          <Route path=":collection" element={<ViewCollectionRedirect />} />
        </Route>

        {/* Chat with Document Routes */}
        <Route path={MAIN_ROUTES.DOCUMENT.VIEW} element={<ChatParent />}>
          <Route path={MAIN_ROUTES.DOCUMENT.CHAT} element={<Chat />} />
          <Route
            path={MAIN_ROUTES.DOCUMENT.TRANSLATE}
            element={
              <UploadRedirect>
                <TranslateDocument />
              </UploadRedirect>
            }
          />
          <Route
            path={MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA}
            element={
              <UploadRedirect>
                <MakeWithAiDashboard />
              </UploadRedirect>
            }
          />
        </Route>

        {/* Projects Routes */}
        <Route
          path={MAIN_ROUTES.PROJECTS.DASHBOARD}
          element={<ProjectsHomepage />}
        >
          <Route index element={<ProjectsDashboard />} />
          <Route
            path={MAIN_ROUTES.PROJECTS.WORKSPACE}
            element={<ProjectWorkspace />}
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
