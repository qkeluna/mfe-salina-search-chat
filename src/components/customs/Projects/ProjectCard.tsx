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
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { MoreVertical } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import EditProjectCard from './EditProjectCard';

interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  date_updated: string;
}

const ProjectCard = ({
  id,
  title,
  description,
  date_updated,
}: ProjectCardProps) => {
  const navigate = useNavigate();

  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { setIsDeleteProjectModalOpen, setSelectedProjectId } = useProjectStore(
    ['setIsDeleteProjectModalOpen', 'setSelectedProjectId'],
  );

  const relativeCreatedDate = formatTimeAgoCompact(date_updated);

  return (
    <div
      key={id}
      className={cn(
        'p-4 bg-card-main transition-all rounded-md cursor-pointer relative overflow-hidden group text-text-paragraph duration-500 shadow-sm border border-stroke-main hover:bg-single-folder',
      )}
      onClick={() => navigate(`${MAIN_ROUTES.PROJECTS.DASHBOARD}/${id}`)}
    >
      <div className="space-y-1">
        <div className="mb-2">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="font-medium bg-red-500/0 w-full text-sm truncate">
                {title}
              </p>

              <div className="flex items-center justify-end">
                <DropdownMenu>
                  <TooltipWrapper content="More Options">
                    <DropdownMenuTrigger
                      asChild
                      className="cursor-pointer"
                      id="more-options-button-project-card"
                    >
                      <MoreVertical className="h-4 font-normal cursor-pointer text-icon-main" />
                    </DropdownMenuTrigger>
                  </TooltipWrapper>

                  <DropdownMenuContent
                    className="w-auto p-1 bg-background-main rounded-md shadow-sm"
                    align="start"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="edit-button-project-card"
                        key="edit-project-card"
                        textValue="Edit"
                        className="flex items-center gap-1 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();

                          setModalConfig({
                            modalOpen: true,
                            modalChildren: (
                              <EditProjectCard
                                projectId={id}
                                projectTitle={title}
                              />
                            ),
                            modalClass: 'w-[min(90%,30rem)] p-0 overflow',
                          });
                        }}
                      >
                        Edit
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        id="delete-button-project-card"
                        key="delete-project-card"
                        textValue="delete"
                        className="flex items-center gap-1 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProjectId(id);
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
            {description && (
              <ReactMarkdown
                className="line-clamp-4 text-text-paragraph"
                children={description}
                remarkPlugins={[remarkGfm]}
                components={markDownElements({
                  customP: 'text-xs leading-[1.8]',
                  customA: 'mb-6 text-xs leading-[1.8] underline break-words',
                })}
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between w-full">
          <span className="flex items-center justify-center gap-1 font-medium text-xxs text-placeholder-dark">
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
