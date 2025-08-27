import { useAxios } from '@/hooks/useAxios';
import {
  ICreateProjectRequestPayload,
  ICreateProjectResponsePayload,
  IGetProjectRequestPayload,
  IGetProjectResponsePayload,
  IUpdateProjectFilesRequestPayload,
  IUpdateProjectNotesRequestPayload,
  IUpdateProjectRequestPayload,
  IUpdateProjectRoomsRequestPayload,
} from '@/lib/typings/IProject';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE, PUT } = useAxios();

export const projectHistoryService = () => {
  /**
   * Create a new project
   * @param payload - The payload for creating a new project
   * @param payload.name - The name of the project
   * @param payload.description - The description of the project
   * @param payload.files - The files to be added to the project
   * @param payload.chat_room_ids - The chat rooms to be added to the project
   * @param payload.project_instructions - The claude instructions for the project
   * @returns The response from the API
   */
  const createProject = async (payload: ICreateProjectRequestPayload) => {
    const response = await POST<ICreateProjectResponsePayload>({
      url: BEBOT.PROJECTS.CREATE,
      data: payload,
    });

    return response.data;
  };

  /**
   * Get all projects
   * @param payload - The payload for getting all projects
   * @param payload.project_id - The id of the project
   * @param payload.project_name - The name of the project
   * @param payload.page - The page number
   * @param payload.per_page - The number of projects per page
   * @param payload.sort - The sort order
   * @returns The response from the API
   */
  const getProjectsDao = async (payload?: IGetProjectRequestPayload) => {
    const response = await GET<IGetProjectResponsePayload>({
      url: BEBOT.PROJECTS.GET,
      params: payload,
    });
    return response.data;
  };

  /**
   * Get all projects in infinite query
   * @param payload - The payload for getting all projects
   * @param payload.project_id - The id of the project
   * @param payload.project_name - The name of the project
   * @param payload.page - The page number
   * @param payload.per_page - The number of projects per page
   * @param payload.sort - The sort order
   * @returns The array of projects
   */
  const getProjects = ({
    payload,
    enabled,
    queryKeyName = 'infinite_projects',
    staleTime = 30000, // set to 30 seconds
  }: {
    payload: IGetProjectRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IGetProjectResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload: IGetProjectRequestPayload = {
          ...(payload as IGetProjectRequestPayload),
          page: pageParam,
        };
        const response = await getProjectsDao(pagePayload);
        return response;
      },
      {
        enabled: enabled && !!payload,
        getNextPageParam: (lastPage: IGetProjectResponsePayload) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  /**
   * Get a single project
   * @param projectId - The id of the project
   * @returns The single project object
   */
  const getSingleProject = async (projectId: string) => {
    const response = await GET<IGetProjectResponsePayload>({
      url: BEBOT.PROJECTS.GET_SINGLE_PROJECT(projectId),
    });
    return response.data;
  };

  /**
   * Update a project
   * @param payload - The payload for updating a project
   * @param payload.id - The id of the project
   * @param payload.name - The name of the project
   * @param payload.description - The description of the project
   * @param payload.files - The files to be added to the project
   * @param payload.chat_room_ids - The chat rooms to be added to the project
   * @param payload.project_instructions - The claude instructions for the project
   * @returns The updated project object
   */
  const updateProject = async (payload: IUpdateProjectRequestPayload) => {
    const response = await PUT({
      url: BEBOT.PROJECTS.PUT,
      data: payload,
    });

    return response.data;
  };

  /**
   * Insert or remove files from a project
   * @param payload - The payload for updating the files of a project
   * @param payload.id - The id of the project
   * @param payload.add_files - The files to be added to the project
   * @param payload.remove_files - The files to be removed from the project
   * @returns The updated project object
   */
  const updateProjectFiles = async (
    payload: IUpdateProjectFilesRequestPayload,
  ) => {
    const response = await PUT({
      url: BEBOT.PROJECTS.UPDATE_FILES,
      data: payload,
    });

    return response.data;
  };

  /**
   * Insert or remove notes from a project
   * @param payload - The payload for updating the notes of a project
   * @param payload.id - The id of the project
   * @param payload.add_notes - The notes to be added to the project
   * @param payload.remove_notes - The notes to be removed from the project
   * @returns The updated project object
   */
  const updateProjectNotes = async (
    payload: IUpdateProjectNotesRequestPayload,
  ) => {
    const response = await PUT({
      url: BEBOT.PROJECTS.UPDATE_NOTES,
      data: payload,
    });

    return response.data;
  };

  /**
   * Insert or remove chat rooms from a project
   * @param payload - The payload for updating the chat rooms of a project
   * @param payload.id - The id of the project
   * @param payload.add_chat_rooms - The chat rooms to be added to the project
   * @param payload.remove_chat_rooms - The chat rooms to be removed from the project
   * @returns The updated project object
   */
  const updateProjectRooms = async (
    payload: IUpdateProjectRoomsRequestPayload,
  ) => {
    const response = await PUT({
      url: BEBOT.PROJECTS.UPDATE_ROOMS,
      data: payload,
    });

    return response.data;
  };

  /**
   * Delete a project
   * @param payload - The payload for deleting a project
   * @param payload.project_id - The id of the project
   * @returns The response from the API
   */
  const deleteProject = async (payload: { project_id: string }) => {
    const response = await DELETE({
      url: BEBOT.PROJECTS.DELETE,
      params: { project_id: payload.project_id },
    });

    return response.data;
  };

  return {
    createProject,
    getProjects,
    getProjectsDao,
    getSingleProject,
    updateProject,
    updateProjectFiles,
    updateProjectNotes,
    updateProjectRooms,
    deleteProject,
  };
};
