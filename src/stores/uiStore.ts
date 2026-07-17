import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  isBottomNavVisible: boolean;
  isOffline: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setBottomNavVisible: (visible: boolean) => void;
  setOffline: (offline: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: false,
  isBottomNavVisible: true,
  isOffline: false,

  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setBottomNavVisible: (visible) => set({ isBottomNavVisible: visible }),
  setOffline: (offline) => set({ isOffline: offline }),
}));
