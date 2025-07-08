import ProjectKnowledge from '@/components/customs/Projects/ProjectKnowledge';
import Heading from '@/components/customs/Typography/Heading';

import { projectHistoryService } from '@/dataServices/bebot/project';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/zustand/stores/projectsStore';

import { useEffect } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';

const ProjectsLayout = () => {
  const location = useLocation();
  const { id } = useParams();

  const { setProjects } = useProjectStore(['setProjects']);

  const { getProjects } = projectHistoryService();

  const { data: projectsData } = getProjects({
    payload: {
      page: 1,
      per_page: 10,
    },
    enabled: true,
  });

  const isWorkspace = location.pathname.includes('/chats/projects/') && id;

  useEffect(() => {
    if (projectsData) {
      const allProjects = projectsData.pages.flatMap(
        (queryPage) => queryPage.data,
      );
      setProjects(allProjects);
    }
  }, [projectsData, setProjects]);

  return (
    <div
      className={cn(
        'grid grid-cols-[1fr] w-full scrollbar h-[92dvh] overflow-y-auto bg-nav-main',
        isWorkspace && 'min-[965px]:grid-cols-[3.5fr_2fr]',
      )}
    >
      <div className="w-full bg-input-and-foreground-main rounded-lg space-y-[1rem] py-4 px-6">
        {!isWorkspace && (
          <div className="flex items-center h-[2.5rem]">
            <Heading className="font-semibold text-text-heading" level={4}>
              My Projects
            </Heading>
          </div>
        )}

        <Outlet />
      </div>

      {isWorkspace && <ProjectKnowledge />}
    </div>
  );
};

export default ProjectsLayout;
