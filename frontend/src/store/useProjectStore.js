import { create } from "zustand";

const useProjectStore = create((set) => ({
  token: localStorage.getItem("token"),
  projects: [],
  currentProject: null,
  loading: false,
  refinementHistory: [],
  setToken: (token) => set({ token }),
  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [project, ...state.projects] })),
  setCurrentProject: (project) => set({ currentProject: project }),
  updateSectionContent: (sectionId, body) =>
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        content: state.currentProject.content.map((section) =>
          section.id === sectionId ? { ...section, body } : section,
        ),
      },
    })),
  appendRefinement: (entry) =>
    set((state) => ({
      refinementHistory: [entry, ...state.refinementHistory],
    })),
  setLoading: (loading) => set({ loading }),
  clearProject: () => set({ currentProject: null, projects: [] }),
}));

export default useProjectStore;



