/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
import Icon from '@/assets/icons/Icon';
import EmptyDashboard from '@/components/customs/EmptyDashboard/EmptyDashboard';
import ProjectMessageBar from '@/components/customs/Projects/ProjectMessageBar';
import BasicContentSkeleton from '@/components/customs/Skeletons/BasicContentSkeleton';
import { SkeletonComponent } from '@/components/customs/Skeletons/SkeletonComponent';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import CardHoverWrapper from '@/components/customs/Wrappers/CardHoverWrapper';
import { Button } from '@/components/ui';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import { toast } from '@/components/ui/use-toast';
import { projectHistoryService } from '@/dataServices/bebot/project';
import { markDownElements } from '@/hooks/useMarkDown';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn, computeDelay, formatTimeAgoCompact } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { AnimatePresence, motion } from 'framer-motion';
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

  const { setActiveIcon, setShowPdfViewer } = useMainStore([
    'setActiveIcon',
    'setShowPdfViewer',
  ]);

  const { getProjects, updateProjectRooms } = projectHistoryService();

  const [selectedChatroomId, setSelectedChatroomId] = useState<string | null>(
    null,
  );

  const {
    data: project,
    isLoading: isLoadingProject,
    isFetching: isFetchingProject,
  } = getProjects({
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

          const description =
            selectedProject.chat_rooms.length > 1
              ? 'Chatrooms have been'
              : 'Chatroom has been';

          toast({
            variant: 'success',
            title: toastLang.success,
            description: `${description} removed from the project`,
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
    } else {
      setSelectedProject(null);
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
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.1 }}
      className="flex w-full flex-col gap-6"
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
                All Projects
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <SlashIcon className="text-[#5D5D5D]" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              {selectedProject ? (
                <BreadcrumbLink className="max-w-[20rem] cursor-default truncate text-base font-semibold text-text-paragraph">
                  {selectedProject?.name}
                </BreadcrumbLink>
              ) : (
                <SkeletonComponent height={16} width={40} />
              )}
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {selectedProject?.description.trim() !== '' ? (
        <ReactMarkdown
          className="line-clamp-4 text-text-paragraph"
          children={selectedProject?.description}
          remarkPlugins={[remarkGfm]}
          components={markDownElements({
            customP: 'text-xs leading-[1.8] my-0',
            customA: 'mb-6 text-xs leading-[1.8] underline break-words',
          })}
        />
      ) : selectedProject?.description === '' ? null : (
        <div className="w-full">
          <SkeletonComponent height={16} width="100%" />
        </div>
      )}

      {/* Message bar here */}
      <ProjectMessageBar projectIdToFetch={id || ''} />

      {/* Chatrooms */}
      {selectedProject && sortedChatrooms.length > 0 ? (
        <AnimatePresence>
          <div className="grid grid-cols-2 gap-4">
            {sortedChatrooms.map((chatroom, index) => (
              <motion.div
                layout
                key={`chatroom-${chatroom._id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    delay: computeDelay(index),
                    duration: 0.42,
                    ease: 'easeOut',
                  },
                }}
                exit={{
                  opacity: 0,
                  y: -12,
                  transition: { duration: 0.2, ease: 'easeIn' },
                }}
              >
                <CardHoverWrapper
                  className={cn(
                    'group flex h-[120px] w-full cursor-pointer flex-col justify-between gap-4 rounded-lg bg-card-main p-4 hover:bg-hover-icon',
                    selectedChatroomId === chatroom._id && 'bg-hover-icon',
                  )}
                  onClick={() => {
                    setActiveIcon([]);
                    setShowPdfViewer(false);
                    navigate(
                      `${MAIN_ROUTES.CHAT}?search=true&rid=${chatroom._id}`,
                    );
                  }}
                >
                  <p className="break-words text-sm font-medium text-text-paragraph">
                    {chatroom.title}
                  </p>

                  <div className="flex min-h-4 items-center justify-between gap-1">
                    <span className="flex items-center justify-center gap-1 text-xxs font-medium text-placeholder-dark">
                      <Icon.ClockOutlined
                        width={12}
                        height={13}
                        className="text-placeholder-dark"
                      />
                      Last message {formatTimeAgoCompact(chatroom.date_updated)}
                    </span>

                    <TooltipWrapper
                      side="bottom"
                      content="Delete"
                      parentContentClassname="bg-card-main"
                    >
                      <Button
                        id="trash-project-button"
                        variant="ghost"
                        className="hidden size-4 items-center justify-center p-0 hover:bg-input-and-foreground-main group-hover:flex"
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
                        loaderColor="text-icon-main"
                      >
                        <Icon.Trash className="size-full text-base text-placeholder-dark hover:text-icon-main" />
                      </Button>
                    </TooltipWrapper>
                  </div>
                </CardHoverWrapper>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      ) : isLoadingProject || isFetchingProject ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <BasicContentSkeleton key={index} height={120} />
          ))}
        </div>
      ) : (
        <div className="flex w-full items-center justify-center">
          <EmptyDashboard type="chat" />
        </div>
      )}
    </motion.div>
  );
};

export default ProjectWorkspace;
