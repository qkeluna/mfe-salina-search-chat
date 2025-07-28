/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { markDownElements } from '@/hooks/useMarkDown';
import { IProject } from '@/lib/typings/IProject';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { MoreVertical } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const ProjectCard = ({ project }: { project: IProject }) => {
  const navigate = useNavigate();

  const {
    setIsDeleteProjectModalOpen,
    setSelectedProject,
    setIsCreateProjectModalOpen,
  } = useProjectStore([
    'setIsDeleteProjectModalOpen',
    'setSelectedProject',
    'setIsCreateProjectModalOpen',
  ]);

  const relativeCreatedDate = formatTimeAgoCompact(project.updated_at);

  return (
    <div
      key={project.id}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-md border border-stroke-main bg-card-main p-4 text-text-paragraph shadow-sm transition-all duration-500 hover:bg-single-folder',
      )}
      onClick={() =>
        navigate(`${MAIN_ROUTES.PROJECTS.DASHBOARD}/${project.id}`)
      }
    >
      <div className="space-y-1">
        <div className="mb-2">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="w-full truncate bg-red-500/0 text-sm font-medium">
                {project.name}
              </p>

              <div className="flex items-center justify-end">
                <DropdownMenu>
                  <TooltipWrapper content="More Options">
                    <DropdownMenuTrigger
                      asChild
                      className="cursor-pointer"
                      id="more-options-button-project-card"
                    >
                      <MoreVertical className="h-4 cursor-pointer font-normal text-icon-main" />
                    </DropdownMenuTrigger>
                  </TooltipWrapper>

                  <DropdownMenuContent
                    className="w-auto rounded-md bg-background-main p-1 shadow-sm"
                    align="start"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="edit-button-project-card"
                        key="edit-project-card"
                        textValue="Edit"
                        className="flex cursor-pointer items-center gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                          setIsCreateProjectModalOpen(true);

                          // setModalConfig({
                          //   modalOpen: true,
                          //   modalChildren: (
                          //     <EditProjectCard
                          //       projectId={id}
                          //       projectTitle={title}
                          //     />
                          //   ),
                          //   modalClass: 'w-[min(90%,30rem)] p-0 overflow',
                          // });
                        }}
                      >
                        Edit
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        id="delete-button-project-card"
                        key="delete-project-card"
                        textValue="delete"
                        className="flex cursor-pointer items-center gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                          setIsDeleteProjectModalOpen(true);
                        }}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            {project.description && (
              <ReactMarkdown
                className="line-clamp-4 text-text-paragraph"
                children={project.description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP: 'text-xs leading-[1.8]',
                  customA: 'mb-6 text-xs leading-[1.8] underline break-words',
                })}
              />
            )}
          </div>
        </div>

        <div className="flex w-full items-center justify-between">
          <span className="flex items-center justify-center gap-1 text-xxs font-medium text-placeholder-dark">
            <Icon.ClockOutlined
              width={12}
              height={13}
              className="text-placeholder-dark"
            />
            {relativeCreatedDate}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
