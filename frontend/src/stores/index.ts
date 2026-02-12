import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
interface Project {
  id: string;
  name: string;
  type: 'idea' | 'outline' | 'description';
  status: string;
  theme?: string;
  purpose?: string;
  audience?: string;
  duration?: number;
  pageRange?: string;
  outline: OutlineItem[];
  pages: Page[];
  createdAt: string;
  updatedAt: string;
}

interface OutlineItem {
  page: number;
  title: string;
  coreInfo: string;
  points: string[];
  confirmed: boolean;
}

interface Page {
  id: string;
  page: number;
  title: string;
  description: string;
  layout: string;
  style: string;
  imageSuggestion: string;
  script?: {
    opening: string;
    content: string;
    pauses: string[];
    closing: string;
  };
  materials: string[];
  status: string;
}

interface AppState {
  // Project state
  currentProject: Project | null;
  projects: Project[];
  
  // UI state
  sidebarCollapsed: boolean;
  activePanel: 'outline' | 'pages' | 'materials' | 'ai';
  theme: 'light' | 'dark';
  vibeMode: boolean;
  
  // AI state
  isGenerating: boolean;
  generationProgress: number;
  
  // Actions
  setCurrentProject: (project: Project | null) => void;
  setProjects: (projects: Project[]) => void;
  updateOutline: (outline: OutlineItem[]) => void;
  addPage: (page: Page) => void;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  setGenerating: (isGenerating: boolean) => void;
  setProgress: (progress: number) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleVibeMode: () => void;
  setActivePanel: (panel: 'outline' | 'pages' | 'materials' | 'ai') => void;
  toggleSidebar: () => void;
}

// Store
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      currentProject: null,
      projects: [],
      outline: [],
      pages: [],
      currentPageId: null,
      materials: [],
      selectedMaterials: [],
      isGenerating: false,
      generationProgress: 0,
      sidebarCollapsed: false,
      activePanel: 'outline',
      theme: 'light',
      vibeMode: false,
      selectionBox: null,
      
      // Actions
      setCurrentProject: (project) => set({ currentProject: project }),
      setProjects: (projects) => set({ projects }),
      setGenerating: (isGenerating) => set({ isGenerating }),
      setProgress: (progress) => set({ generationProgress: progress }),
      setTheme: (theme) => set({ theme }),
      toggleVibeMode: () => set((state) => ({ vibeMode: !state.vibeMode })),
      setActivePanel: (panel) => set({ activePanel: panel }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      
      updateOutline: (outline) => set((state) => ({
        currentProject: state.currentProject 
          ? { ...state.currentProject, outline }
          : null
      })),
      
      addPage: (page) => set((state) => ({
        currentProject: state.currentProject
          ? { ...state.currentProject, pages: [...state.currentProject.pages, page] }
          : null
      })),
      
      updatePage: (pageId, updates) => set((state) => ({
        currentProject: state.currentProject
          ? {
              ...state.currentProject,
              pages: state.currentProject.pages.map(p =>
                p.id === pageId ? { ...p, ...updates } : p
              )
            }
          : null
      })),
    }),
    {
      name: 'vibeppt-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
