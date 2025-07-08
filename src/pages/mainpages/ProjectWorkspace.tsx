/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import MessageBar from '@/components/customs/Chat/MessageBar';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import { markDownElements } from '@/hooks/useMarkDown';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useNavigate, useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

const ProjectWorkspace = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const { getProjectById } = useProjectStore(['getProjectById']);

  const project = id ? getProjectById(id) : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="gap-4 flex flex-col w-full"
    >
      <div className="flex items-center justify-between">
        <Breadcrumb>
          <BreadcrumbList className="flex items-center gap-4">
            <BreadcrumbItem className="flex w-fit">
              <BreadcrumbLink
                className="cursor-pointer text-base text-[#5D5D5D] hover:underline"
                onClick={() => navigate(MAIN_ROUTES.PROJECTS.DASHBOARD)}
              >
                My Projects
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <SlashIcon className="text-[#5D5D5D]" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink className="truncate max-w-[20rem] text-base font-semibold cursor-default text-text-paragraph">
                {project?.name}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {project?.description && (
        <ReactMarkdown
          className="line-clamp-4 text-text-paragraph"
          children={project?.description}
          remarkPlugins={[remarkGfm]}
          components={markDownElements({
            customP: 'text-xs leading-[1.8] my-0',
            customA: 'mb-6 text-xs leading-[1.8] underline break-words',
          })}
        />
      )}

      {/* Message bar here */}
      <MessageBar
        id={id || ''}
        handleQuery={() => {}}
        setMessages={() => {}}
        refetch={() => {}}
        refetchChatroom={() => {}}
        fileStatus=""
        fileProgress={0}
        progressLoading={false}
        chatHistoryLength={false}
        isBotTyping={false}
        showPdfViewer={false}
        messages={[]}
        setClientHeight={() => {}}
        disableMessageBar={false}
        hasFiles={false}
        filesData={[]}
        isRequestPending={false}
        isProjectWorkspace
      />

      {/* TODO: add chatrooms here */}
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between h-[120px] gap-4 p-4 cursor-pointer bg-card-main rounded-lg border border-stroke-main transition-all duration-300 hover:bg-hover-dropdown hover:shadow-lg group"
          >
            <p className="text-text-paragraph text-xs font-medium">
              Chatroom Title Here
            </p>

            <div className="flex items-center justify-between gap-1 min-h-4">
              <span className="flex items-center justify-center gap-1 font-medium text-xxs text-placeholder-dark">
                <Icon.ClockOutlined
                  width={12}
                  height={13}
                  className="text-placeholder-dark"
                />
                Last message 1 hr ago
              </span>

              <TooltipWrapper side="bottom" content="Delete">
                <Button
                  id="trash-project-button"
                  variant="ghost"
                  className="size-4 p-0 items-center justify-center hover:bg-input-and-foreground-main hidden group-hover:flex"
                  onClick={() => {}}
                >
                  <Icon.Trash className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                </Button>
              </TooltipWrapper>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default ProjectWorkspace;
