import AddNotesModal from '@/components/customs/Notes/AddNotesModal';
import ProjectKnowledge from '@/components/customs/Projects/ProjectKnowledge';
import Heading from '@/components/customs/Typography/Heading';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { Outlet, useLocation, useParams } from 'react-router-dom';

const ProjectsHomepage = () => {
  const location = useLocation();
  const { id } = useParams();

  const { openNotesModal, setOpenNotesModal } = useProjectStore([
    'openNotesModal',
    'setOpenNotesModal',
  ]);

  const isWorkspace = location.pathname.includes('/chats/projects/') && id;

  return (
    <div
      className={cn(
        'grid h-full w-full grid-cols-[1fr] bg-nav-main',
        isWorkspace && 'min-[965px]:grid-cols-[3.5fr_2fr]',
      )}
    >
      <div
        className={cn(
          'scrollbar w-full space-y-[1rem] overflow-y-auto overflow-x-hidden rounded-lg bg-background-main px-6 py-4',
          isWorkspace && 'px-0 py-6',
        )}
      >
        <div className={cn(isWorkspace && 'mx-auto max-w-4xl px-6')}>
          {!isWorkspace && (
            <div className="flex h-[2.5rem] items-center">
              <Heading className="font-semibold text-text-heading" level={4}>
                My Projects
              </Heading>
            </div>
          )}

          <Outlet />
        </div>
      </div>

      {isWorkspace && <ProjectKnowledge />}

      <Dialog
        open={openNotesModal}
        onOpenChange={(open) => {
          setOpenNotesModal(open);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl border-stroke-card px-0 pb-0">
          <AddNotesModal />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectsHomepage;
