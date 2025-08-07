import { IProject } from '@/lib/typings/IProject';
import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface ProjectStoreState {
  isCreateProjectModalOpen: boolean;
  setIsCreateProjectModalOpen: (value: boolean) => void;

  isDeleteProjectModalOpen: boolean;
  setIsDeleteProjectModalOpen: (value: boolean) => void;

  projects: IProject[];
  setProjects: (projects: IProject[]) => void;

  selectedProject: IProject | null;
  setSelectedProject: (value: IProject | null) => void;

  getProjectById: (id: string) => IProject | undefined;

  refetchSingleProject: boolean;
  setRefetchSingleProject: (value: boolean) => void;

  openNotesModal: boolean;
  setOpenNotesModal: (value: boolean) => void;
}

const projectStore = create<ProjectStoreState>()((set, get) => {
  return {
    isCreateProjectModalOpen: false,
    setIsCreateProjectModalOpen: (value: boolean) =>
      set({ isCreateProjectModalOpen: value }),

    isDeleteProjectModalOpen: false,
    setIsDeleteProjectModalOpen: (value: boolean) =>
      set({ isDeleteProjectModalOpen: value }),

    projects: [],
    setProjects: (projects: IProject[]) => set({ projects }),

    selectedProject: null,
    setSelectedProject: (value: IProject | null) =>
      set({ selectedProject: value }),

    getProjectById: (id: string) => {
      const { projects } = get();
      return projects.find((project) => project.id === id);
    },

    refetchSingleProject: false,
    setRefetchSingleProject: (value: boolean) =>
      set({ refetchSingleProject: value }),

    openNotesModal: false,
    setOpenNotesModal: (value: boolean) => set({ openNotesModal: value }),
  };
});

export const useProjectStore = createStoreWithSelectors(projectStore);
