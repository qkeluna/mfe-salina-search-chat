import Icon from '@/assets/icons/Icon';
import ShuffleLoadAnimation from '@/components/customs/AnimatedLoader/ShuffleLoadAnimation';
import DeleteModal from '@/components/customs/ChatDashboard/DeleteModal';
import SortData from '@/components/customs/DropdownSort/SortData';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import EmptySearch from '@/components/customs/EmptySearch/EmptySearch';
import CreateProjectModal from '@/components/customs/Projects/CreateProjectModal';
import ProjectCard from '@/components/customs/Projects/ProjectCard';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import ChatDashboardSkeleton from '@/components/customs/Skeletons/ChatDashboardSkeleton';
import CardHoverWrapper from '@/components/customs/Wrappers/CardHoverWrapper';
import Button from '@/components/ui/button';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { slideUpDelay } from '@/lib/animations';
import { SortProjects } from '@/lib/constants';
import { ProjectSort } from '@/lib/typings/IProject';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useSearchParams } from 'react-router-dom';

const ProjectsDashboard = () => {
  const { setIsCreateProjectModalOpen } = useProjectStore([
    'setIsCreateProjectModalOpen',
  ]);
  const { getProjects } = projectHistoryService();

  const [searchParams] = useSearchParams();
  const projectName = searchParams.get('query');

  const [sort, setSort] = useState<ProjectSort>('date-updated-desc');

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const {
    data: projectsData,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = getProjects({
    payload: { sort, per_page: 12, page: 1, project_name: projectName! },
  });

  const projects = projectsData?.pages.flatMap((page) => page.data) || [];

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  return (
    <>
      <div className="flex w-full items-start justify-between gap-2">
        <div className="flex w-full justify-between max-[615px]:flex-wrap max-[615px]:gap-3">
          <div className="mt-4 flex w-full gap-2">
            <Searchbar className="max-[600px]:w-full" />
            <SortData
              selectTriggerClassName="font-normal min-w-0 bg-card-button text-text-paragraph border-none hover:bg-hover-collection-card"
              setSort={setSort}
              sortItems={SortProjects}
              currentSort={sort}
            />
          </div>
          <div className="flex items-center justify-end">
            <Button
              id="create-project-button-projects"
              variant="default"
              className="px-4 py-1 text-white hover:text-white"
              icon={<Icon.FolderLibrary className="size-4 text-white" />}
              onClick={() => {
                setIsCreateProjectModalOpen(true);
              }}
            >
              New Project
            </Button>
          </div>
        </div>
      </div>

      {isLoading || (isRefetching && !isFetchingNextPage) ? (
        <div className="flex h-[calc(100vh-200px)] w-full items-center justify-center">
          <ShuffleLoadAnimation loadingText="projects" />
        </div>
      ) : (
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 2,
            1080: 3,
          }}
        >
          <Masonry gutter="1rem" className="mt-6">
            {projects.length > 0 &&
              projects.map((item, idx) => (
                <CardHoverWrapper
                  className="w-full"
                  key={`project-card-key-${item.id}`}
                  style={{ verticalAlign: 'bottom' }}
                >
                  <motion.div {...slideUpDelay(idx)}>
                    <ProjectCard project={item} />
                  </motion.div>
                </CardHoverWrapper>
              ))}

            {isFetchingNextPage &&
              Array.from({
                length: 5,
              }).map((_, idx) => {
                return (
                  <ChatDashboardSkeleton
                    key={`projects-skeleton-key-next-page-${Math.random() + idx} `}
                    count={3}
                    isProject
                    duration={Math.floor(Math.random() * 5) + 1}
                  />
                );
              })}
          </Masonry>
        </ResponsiveMasonry>
      )}

      <CreateProjectModal />
      <DeleteModal />

      {!isLoading &&
        !isRefetching &&
        !isFetchingNextPage &&
        projects.length === 0 && (
          <div className="flex w-full items-center justify-center p-2">
            {projectName ? (
              <EmptySearch
                title="No projects found"
                description={`We couldn't find any projects matching your search.
Try searching by project name, or clear your search to see all projects.`}
                icon="project"
              />
            ) : (
              <EmptyDashboard />
            )}
          </div>
        )}

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </>
  );
};

export default ProjectsDashboard;
