/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import MessageBar from '@/components/customs/Chat/MessageBar';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { markDownElements } from '@/hooks/useMarkDown';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

const ProjectWorkspace = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { id } = useParams();

  const {
    setSelectedProject,
    selectedProject,
    refetchSingleProject,
    setRefetchSingleProject,
  } = useProjectStore([
    'setSelectedProject',
    'selectedProject',
    'refetchSingleProject',
    'setRefetchSingleProject',
  ]);

  const { getProjects, updateProjectRooms } = projectHistoryService();

  const [selectedChatroomId, setSelectedChatroomId] = useState<string | null>(
    null,
  );

  const { data: project } = getProjects({
    payload: {
      project_id: id || '',
    },
    enabled: !!id || refetchSingleProject,
  });

  const {
    mutateAsync: updateProjectMutation,
    isLoading: isUpdateProjectLoading,
  } = useMutation(updateProjectRooms);

  // Remove selected file and update the project
  const handleRemoveChatroom = async (chatroomId: string | undefined) => {
    if (!chatroomId) return;

    if (!selectedProject) return;

    setSelectedChatroomId(chatroomId);

    updateProjectMutation(
      {
        id: selectedProject.id!,
        remove_chat_rooms: [chatroomId],
      },
      {
        onSuccess: async () => {
          setRefetchSingleProject(true);
          queryClient.invalidateQueries('infinite_projects');

          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'File has been removed from the project',
            duration: 3000,
          });
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error.response?.data.message || errorLang.tryAgain,
            duration: 3000,
          });
        },
        onSettled: () => {
          setRefetchSingleProject(false);
          setSelectedChatroomId(null);
        },
      },
    );
  };

  useEffect(() => {
    if (project) {
      setSelectedProject(project.pages[0].data[0] || null);
    }
  }, [project, setSelectedProject]);

  // Sort chatrooms by date_updated (newest first)
  const sortedChatrooms =
    selectedProject?.chat_rooms?.slice().sort((a, b) => {
      if (!a.date_updated || !b.date_updated) return 0;
      return (
        new Date(b.date_updated).getTime() - new Date(a.date_updated).getTime()
      );
    }) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="gap-6 flex flex-col w-full"
    >
      <div className="flex items-center justify-between">
        <Breadcrumb>
          <BreadcrumbList className="flex items-center gap-4">
            <BreadcrumbItem className="flex w-fit">
              <BreadcrumbLink
                className="cursor-pointer text-base text-[#5D5D5D] hover:underline"
                onClick={() => {
                  setSelectedProject(null);
                  navigate(MAIN_ROUTES.PROJECTS.DASHBOARD);
                }}
              >
                My Projects
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <SlashIcon className="text-[#5D5D5D]" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              {selectedProject ? (
                <BreadcrumbLink className="truncate max-w-[20rem] text-base font-semibold cursor-default text-text-paragraph">
                  {selectedProject?.name}
                </BreadcrumbLink>
              ) : (
                <Skeleton className="w-10 h-4 rounded-md" />
              )}
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {selectedProject?.description ? (
        <ReactMarkdown
          className="line-clamp-4 text-text-paragraph"
          children={selectedProject?.description}
          remarkPlugins={[remarkGfm]}
          components={markDownElements({
            customP: 'text-xs leading-[1.8] my-0',
            customA: 'mb-6 text-xs leading-[1.8] underline break-words',
          })}
        />
      ) : (
        <div className="w-full">
          <Skeleton className="w-full h-4 rounded-md" />
        </div>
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

      {/* Chatrooms */}
      {selectedProject && sortedChatrooms.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {sortedChatrooms.map((chatroom, index) => (
            <div
              key={index}
              className={cn(
                'w-full flex flex-col justify-between h-[120px] gap-4 p-4 cursor-pointer bg-card-main rounded-lg border border-stroke-main transition-all duration-300 hover:bg-hover-dropdown hover:shadow-lg group',
                selectedChatroomId === chatroom._id && 'bg-hover-dropdown',
              )}
              onClick={() => {
                navigate(`${MAIN_ROUTES.CHAT}?search=true&rid=${chatroom._id}`);
              }}
            >
              <p className="text-text-paragraph text-xs break-words">
                {chatroom.title}
              </p>

              <div className="flex items-center justify-between gap-1 min-h-4">
                <span className="flex items-center justify-center gap-1 font-medium text-xxs text-placeholder-dark">
                  <Icon.ClockOutlined
                    width={12}
                    height={13}
                    className="text-placeholder-dark"
                  />
                  Last message {formatTimeAgoCompact(chatroom.date_updated)}
                </span>

                <TooltipWrapper side="bottom" content="Delete">
                  <Button
                    id="trash-project-button"
                    variant="ghost"
                    className="size-4 p-0 items-center justify-center hover:bg-input-and-foreground-main hidden group-hover:flex"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveChatroom(chatroom._id);
                    }}
                    disabled={
                      isUpdateProjectLoading &&
                      selectedChatroomId === chatroom._id
                    }
                    loading={
                      isUpdateProjectLoading &&
                      selectedChatroomId === chatroom._id
                    }
                  >
                    <Icon.Trash className="text-placeholder-dark hover:text-icon-main text-base size-full" />
                  </Button>
                </TooltipWrapper>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center w-full">
          <EmptyDashboard type="chat" />
        </div>
      )}
    </motion.div>
  );
};

export default ProjectWorkspace;
