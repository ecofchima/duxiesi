import { create } from 'zustand';

export type LevelMode = 'hsk4' | 'hsk4plus';

type AppState = {
  levelMode: LevelMode;
  setLevelMode: (mode: LevelMode) => void;
  pinyinVisible: boolean;
  togglePinyin: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  levelMode: 'hsk4',
  setLevelMode: (levelMode) => set({ levelMode }),
  pinyinVisible: false,
  togglePinyin: () => set((state) => ({ pinyinVisible: !state.pinyinVisible })),
}));
