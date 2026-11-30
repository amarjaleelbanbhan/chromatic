"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { WORLDS } from "@/content/worlds";
import { WORLD_ORDER, type WorldId } from "@/lib/design/tokens";
import { migrateProgressState } from "./migrations";
import {
  INITIAL_PROGRESS_DATA,
  PROGRESS_SCHEMA_VERSION,
  validateImportedProgress,
  type ProgressStateData,
  type UserSettings,
} from "./schema";

const STORAGE_KEY = "chromatic-progress-v1";

const memoryFallback = new Map<string, string>();

export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Private mode or blocked storage falls back to in-memory map
    }
    return memoryFallback.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Quota exceeded or private mode
    }
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(name);
      }
    } catch {
      // Ignore storage errors
    }
    memoryFallback.delete(name);
  },
};

export interface ProgressStore extends ProgressStateData {
  recordLevelSolve: (args: {
    levelId: string;
    world: WorldId;
    discoveryId: string;
    moves: number;
    par: number;
    hintsUsed: number;
    challengeSolved: boolean;
  }) => { newlyRestoredWorld: WorldId | null };
  recordMistake: (levelId: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  clearLastRestoredWorld: () => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (jsonText: string) => { ok: true } | { ok: false; error: string };
  getNextUnfinishedLevelId: () => string;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS_DATA,

      recordLevelSolve: ({
        levelId,
        world,
        discoveryId,
        moves,
        par,
        hintsUsed,
        challengeSolved,
      }) => {
        const current = get();
        const prev = current.levels[levelId];
        let earnedStars = 1;
        if (hintsUsed === 0) earnedStars += 1;
        if (moves <= par) earnedStars += 1;

        const nextRecord = {
          completed: true,
          challengeCompleted: Boolean(prev?.challengeCompleted || challengeSolved),
          stars: Math.max(prev?.stars ?? 0, earnedStars),
          bestMoves: prev?.bestMoves != null ? Math.min(prev.bestMoves, moves) : moves,
          hintsUsed: prev ? Math.min(prev.hintsUsed, hintsUsed) : hintsUsed,
          mistakes: prev?.mistakes ?? 0,
          lastReviewedAt: Date.now(),
        };

        const nextLevels = { ...current.levels, [levelId]: nextRecord };
        const nextDiscoveries = current.discoveries.includes(discoveryId)
          ? current.discoveries
          : [...current.discoveries, discoveryId];

        const worldMeta = WORLDS[world];
        const allWorldLevelsDone = worldMeta.levelIds.every(
          (id) => nextLevels[id]?.completed && nextLevels[id]?.challengeCompleted
        );

        let newlyRestoredWorld: WorldId | null = null;
        const nextRestored = { ...current.restoredWorlds };
        if (allWorldLevelsDone && !nextRestored[world]) {
          nextRestored[world] = true;
          newlyRestoredWorld = world;
        }

        set({
          levels: nextLevels,
          discoveries: nextDiscoveries,
          restoredWorlds: nextRestored,
          lastRestoredWorld: newlyRestoredWorld ?? current.lastRestoredWorld,
        });

        return { newlyRestoredWorld };
      },

      recordMistake: (levelId) =>
        set((state) => {
          const prev = state.levels[levelId] ?? {
            completed: false,
            challengeCompleted: false,
            stars: 0,
            bestMoves: null,
            hintsUsed: 0,
            mistakes: 0,
            lastReviewedAt: null,
          };
          return {
            levels: {
              ...state.levels,
              [levelId]: {
                ...prev,
                mistakes: (prev.mistakes ?? 0) + 1,
                lastReviewedAt: Date.now(),
              },
            },
          };
        }),

      updateSettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      clearLastRestoredWorld: () => set({ lastRestoredWorld: null }),

      resetProgress: () =>
        set({
          ...INITIAL_PROGRESS_DATA,
          settings: get().settings,
        }),

      exportProgressJson: () => {
        const state = get();
        const payload: ProgressStateData = {
          version: PROGRESS_SCHEMA_VERSION,
          levels: state.levels,
          restoredWorlds: state.restoredWorlds,
          discoveries: state.discoveries,
          settings: state.settings,
          lastRestoredWorld: null,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (jsonText) => {
        try {
          const parsed = JSON.parse(jsonText);
          const validated = validateImportedProgress(parsed);
          if (!validated.ok) return validated;
          set(validated.data);
          return { ok: true };
        } catch {
          return { ok: false, error: "The selected file is not valid JSON." };
        }
      },

      getNextUnfinishedLevelId: () => {
        const { levels, restoredWorlds } = get();
        for (const worldId of WORLD_ORDER) {
          const world = WORLDS[worldId];
          const unlocked = world.prerequisites.every((p) => Boolean(restoredWorlds[p]));
          if (!unlocked) continue;
          for (const lvlId of world.levelIds) {
            if (!levels[lvlId]?.completed || !levels[lvlId]?.challengeCompleted) {
              return lvlId;
            }
          }
        }
        return "red-1";
      },
    }),
    {
      name: STORAGE_KEY,
      version: PROGRESS_SCHEMA_VERSION,
      // Rehydrate explicitly after mount (see AppShell). Reading localStorage
      // during the first client render would diverge from the server HTML and
      // trigger a React hydration mismatch for every returning player.
      skipHydration: true,
      storage: createJSONStorage(() => safeStorage),
      migrate: (persisted, version) => migrateProgressState(persisted, version),
      partialize: (state) => ({
        version: state.version,
        levels: state.levels,
        restoredWorlds: state.restoredWorlds,
        discoveries: state.discoveries,
        settings: state.settings,
        lastRestoredWorld: null,
      }),
    }
  )
);
