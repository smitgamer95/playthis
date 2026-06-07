import { create } from 'zustand';
import type { VideoHistoryEntry, PlayerSettings } from '@/types/video';

const HISTORY_KEY = 'playthis_history';
const SETTINGS_KEY = 'playthis_settings';

const MAX_HISTORY_ITEMS = 50;

interface HistoryState {
  history: VideoHistoryEntry[];
  settings: PlayerSettings;

  // History actions
  addOrUpdateEntry: (entry: Omit<VideoHistoryEntry, 'id' | 'watchedAt'> & { id?: string }) => void;
  updateProgress: (url: string, position: number, duration: number) => void;
  removeEntry: (id: string) => void;
  clearHistory: () => void;
  getEntryByUrl: (url: string) => VideoHistoryEntry | undefined;

  // Settings actions
  updateSettings: (settings: Partial<PlayerSettings>) => void;
}

function loadHistory(): VideoHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: VideoHistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // localStorage might be full
  }
}

function loadSettings(): PlayerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw
      ? JSON.parse(raw)
      : { defaultVolume: 1, defaultSpeed: 1, autoResume: true, debugMode: false };
  } catch {
    return { defaultVolume: 1, defaultSpeed: 1, autoResume: true, debugMode: false };
  }
}

function saveSettings(settings: PlayerSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  history: loadHistory(),
  settings: loadSettings(),

  addOrUpdateEntry: (entry) => {
    const existing = get().history.find((h) => h.url === entry.url);
    let newHistory: VideoHistoryEntry[];

    if (existing) {
      newHistory = get().history.map((h) =>
        h.url === entry.url
          ? { ...h, ...entry, watchedAt: new Date().toISOString() }
          : h
      );
      // Move to top
      const idx = newHistory.findIndex((h) => h.url === entry.url);
      const [item] = newHistory.splice(idx, 1);
      newHistory.unshift(item);
    } else {
      const newEntry: VideoHistoryEntry = {
        ...entry,
        id: entry.id ?? crypto.randomUUID(),
        watchedAt: new Date().toISOString(),
      };
      newHistory = [newEntry, ...get().history].slice(0, MAX_HISTORY_ITEMS);
    }

    saveHistory(newHistory);
    set({ history: newHistory });
  },

  updateProgress: (url, position, duration) => {
    const history = get().history.map((h) => {
      if (h.url === url) {
        const progress = duration > 0 ? (position / duration) * 100 : 0;
        return { ...h, lastPosition: position, progress, duration };
      }
      return h;
    });
    saveHistory(history);
    set({ history });
  },

  removeEntry: (id) => {
    const history = get().history.filter((h) => h.id !== id);
    saveHistory(history);
    set({ history });
  },

  clearHistory: () => {
    saveHistory([]);
    set({ history: [] });
  },

  getEntryByUrl: (url) => {
    return get().history.find((h) => h.url === url);
  },

  updateSettings: (partial) => {
    const settings = { ...get().settings, ...partial };
    saveSettings(settings);
    set({ settings });
  },
}));
