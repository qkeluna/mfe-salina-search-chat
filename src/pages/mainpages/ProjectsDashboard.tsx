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
import { IProject } from '@/lib/typings/IProject';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useEffect, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { useSearchParams } from 'react-router-dom';

const ProjectsDashboard = () => {
  const { setIsCreateProjectModalOpen, projects } = useProjectStore([
    'setIsCreateProjectModalOpen',
    'projects',
  ]);
  const { getProjects } = projectHistoryService();

  const [searchParams] = useSearchParams();
  const queryValue = searchParams.get('query');

  const { ref: bottomRef, inView: bottomInView } = useInView({
    threshold: 0,
  });

  const [sort, setSort] = useState('date-created-desc');

  const {
    isLoading,
    isRefetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = getProjects({
    payload: {
      page: 1,
      per_page: 10,
    },
    queryKeyName: 'infinite_projects',
  });

  // TODO: remove if BE will return sorted projects
  const sortProjects = (projectsData: IProject[], sortBy: string) => {
    const sortedArray = [...projectsData];

    switch (sortBy) {
      case 'project-name-asc':
        return sortedArray.sort((a, b) => a.name.localeCompare(b.name));

      case 'project-name-desc':
        return sortedArray.sort((a, b) => b.name.localeCompare(a.name));

      case 'date-created-desc':
        return sortedArray.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );

      case 'date-created-asc':
        return sortedArray.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );

      default:
        return sortedArray.sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
        );
    }
  };

  // temporary filter projects by name and description from query params
  const filterProjects = (projectsData: IProject[], query: string) => {
    if (!query) return projectsData;

    const lowerQuery = query.toLowerCase();
    return projectsData.filter(
      (project) =>
        project.name.toLowerCase().includes(lowerQuery) ||
        project.description.toLowerCase().includes(lowerQuery),
    );
  };

  const sortedProjects = useMemo(() => {
    const filtered = filterProjects(projects, queryValue || '');
    return sortProjects(filtered, sort);
  }, [projects, sort, queryValue]);

  useEffect(() => {
    if (bottomInView && hasNextPage) {
      fetchNextPage();
    }
  }, [bottomInView]);

  return (
    <>
      <div className="flex items-start justify-between w-full gap-2">
        <div className="flex justify-between w-full max-[615px]:flex-wrap max-[615px]:gap-3">
          <div className="w-full flex gap-2">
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
              className="py-1 px-4 text-white hover:text-white"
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
            {sortedProjects.length > 0 &&
              sortedProjects.map((item) => (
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

      {!isLoading && projects.length === 0 && (
        <div className="flex items-center justify-center p-2 w-full">
          <EmptyDashboard />
        </div>
      )}

      {!isRefetching && <div ref={bottomRef} className="h-5" />}
    </>
  );
};

export default ProjectsDashboard;
