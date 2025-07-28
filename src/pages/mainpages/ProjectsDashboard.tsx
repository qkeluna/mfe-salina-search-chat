import Icon from '@/assets/icons/Icon';
import DeleteModal from '@/components/customs/ChatDashboard/DeleteModal';
import SortData from '@/components/customs/DropdownSort/SortData';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import CreateProjectModal from '@/components/customs/Projects/CreateProjectModal';
import ProjectCard from '@/components/customs/Projects/ProjectCard';
import Searchbar from '@/components/customs/Searchbar/Searchbar';
import MyChatsSkeleton from '@/components/customs/Skeletons/MyChatsSkeleton';
import Button from '@/components/ui/button';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { SortProjects } from '@/lib/constants';
import { ProjectSort } from '@/lib/typings/IProject';
import { useProjectStore } from '@/zustand/stores/projectsStore';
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
              selectTriggerClassName="font-normal min-w-0 bg-input-field text-text-paragraph border-stroke-main"
              setSort={setSort}
              sortItems={SortProjects}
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
        <ResponsiveMasonry
          className="w-full"
          columnsCountBreakPoints={{
            350: 1,
            750: 2,
            1080: 3,
          }}
        >
          <Masonry gutter="1rem" className="mt-6">
            {Array.from({
              length: 20,
            }).map((_, idx) => {
              return (
                <div
                  key={`projects-skeleton-key-${Math.random() + idx} `}
                  className="w-full"
                  style={{
                    height: `${Math.floor(Math.random() * 6) + 8}rem`,
                  }}
                >
                  <MyChatsSkeleton delay={idx * 100} />
                </div>
              );
            })}
          </Masonry>
        </ResponsiveMasonry>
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
              projects.map((item) => (
                <div
                  className="w-full"
                  key={`project-card-key-${item.id}`}
                  style={{ verticalAlign: 'bottom' }}
                >
                  <ProjectCard project={item} />
                </div>
              ))}

            {isFetchingNextPage &&
              Array.from({
                length: 5,
              }).map((_, idx) => {
                return (
                  <div
                    key={`projects-skeleton-key-next-page-${
                      Math.random() + idx
                    } `}
                    className="w-full"
                    style={{
                      height: `${Math.floor(Math.random() * 6) + 5}rem`,
                    }}
                  >
                    <MyChatsSkeleton delay={idx * 100} />
                  </div>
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
            <EmptyDashboard />
          </div>
        )}

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </>
  );
};

export default ProjectsDashboard;
