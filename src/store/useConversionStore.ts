/**
 * Zustand store for conversion queue and in-memory conversion state.
 * Persists only user preferences via AsyncStorage; queue is session-only.
 */

import { create } from 'zustand';
import type { QueuedImage, UserPreferences, ConversionJobItem, ConversionResult } from '@/types';
import { DEFAULT_PREFERENCES } from '@/types';

/** In-memory conversion queue and job state */
interface ConversionState {
  /** Images selected for conversion (session-only) */
  queue: QueuedImage[];
  /** Current batch job items with status (derived from queue when conversion starts) */
  jobItems: ConversionJobItem[];
  /** Whether a batch conversion is currently running */
  isConverting: boolean;
  /** Overall progress 0–1 during conversion */
  overallProgress: number;
  /** Add images to queue (e.g. from picker) */
  addToQueue: (images: QueuedImage[]) => void;
  /** Remove single item by id */
  removeFromQueue: (id: string) => void;
  /** Clear entire queue */
  clearQueue: () => void;
  /** Start conversion run: initialize job items from queue */
  startConversion: () => void;
  /** Update a single job item (status, result) */
  updateJobItem: (queuedImageId: string, update: Partial<ConversionJobItem>) => void;
  /** Set overall progress 0–1 */
  setOverallProgress: (value: number) => void;
  /** Mark conversion run as finished */
  finishConversion: () => void;
  /** Reset job state (e.g. after showing results) */
  resetJob: () => void;
}

export const useConversionStore = create<ConversionState>((set, get) => ({
  queue: [],
  jobItems: [],
  isConverting: false,
  overallProgress: 0,

  addToQueue: (images) =>
    set((state) => ({ queue: [...state.queue, ...images] })),

  removeFromQueue: (id) =>
    set((state) => ({ queue: state.queue.filter((img) => img.id !== id) })),

  clearQueue: () => set({ queue: [], jobItems: [], isConverting: false, overallProgress: 0 }),

  startConversion: () => {
    const { queue } = get();
    const jobItems: ConversionJobItem[] = queue.map((queuedImage) => ({
      queuedImage,
      status: 'pending',
    }));
    set({ jobItems, isConverting: true, overallProgress: 0 });
  },

  updateJobItem: (queuedImageId, update) =>
    set((state) => ({
      jobItems: state.jobItems.map((item) =>
        item.queuedImage.id === queuedImageId ? { ...item, ...update } : item
      ),
    })),

  setOverallProgress: (value) => set({ overallProgress: Math.max(0, Math.min(1, value)) }),

  finishConversion: () => set({ isConverting: false }),

  resetJob: () =>
    set({ jobItems: [], isConverting: false, overallProgress: 0 }),
}));

/** Persisted user preferences (load/save via AsyncStorage in a separate store or hook) */
interface PreferencesState {
  preferences: UserPreferences;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  hydrate: (prefs: UserPreferences) => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  preferences: DEFAULT_PREFERENCES,

  setPreferences: (prefs) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        ...prefs,
        updatedAt: Date.now(),
      },
    })),

  hydrate: (prefs) =>
    set({
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...prefs,
      },
    }),
}));
