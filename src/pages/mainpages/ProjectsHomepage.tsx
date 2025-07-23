import ProjectKnowledge from '@/components/customs/Projects/ProjectKnowledge';
import Heading from '@/components/customs/Typography/Heading';
import { cn } from '@/lib/utils';
import { Outlet, useLocation, useParams } from 'react-router-dom';

const ProjectsHomepage = () => {
  const location = useLocation();
  const { id } = useParams();

  const isWorkspace = location.pathname.includes('/chats/projects/') && id;

  return (
    <div
      className={cn(
        'grid grid-cols-[1fr] w-full scrollbar h-full overflow-y-auto overflow-x-hidden bg-nav-main',
        isWorkspace && 'min-[965px]:grid-cols-[3.5fr_2fr]',
      )}
    >
      <div
        className={cn(
          'w-full bg-background-main rounded-lg space-y-[1rem] py-4 px-6',
          isWorkspace && 'py-6 px-16',
        )}
      >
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

export default ProjectsHomepage;
