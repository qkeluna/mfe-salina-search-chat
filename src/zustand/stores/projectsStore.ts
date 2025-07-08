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

  selectedProjectId: string;
  setSelectedProjectId: (value: string) => void;

  getProjectById: (id: string) => IProject | undefined;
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

    selectedProjectId: '',
    setSelectedProjectId: (value: string) => set({ selectedProjectId: value }),

    getProjectById: (id: string) => {
      const { projects } = get();
      return projects.find((project) => project.id === id);
    },
  };
});

export const useProjectStore = createStoreWithSelectors(projectStore);
