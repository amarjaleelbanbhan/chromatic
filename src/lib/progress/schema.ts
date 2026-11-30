import { WORLD_ORDER, type WorldId } from "@/lib/design/tokens";

export const PROGRESS_SCHEMA_VERSION = 1;

const WORLD_ID_SET = new Set<string>(WORLD_ORDER);

/** Level and discovery ids share the shape `${world}-${order}` with order 1..6. */
function isKnownLevelId(id: string): boolean {
  const [world, orderText, ...rest] = id.split("-");
  if (rest.length > 0) return false;
  if (!WORLD_ID_SET.has(world)) return false;
  const order = Number(orderText);
  return Number.isInteger(order) && order >= 1 && order <= 6;
}

export interface LevelProgressRecord {
  completed: boolean;
  challengeCompleted: boolean;
  stars: number;
  bestMoves: number | null;
  hintsUsed: number;
  mistakes?: number;
  lastReviewedAt?: number | null;
}

export interface UserSettings {
  reducedMotion: boolean;
  colorBlindGlyphs: boolean;
  tutorialDismissed: boolean;
}

export interface ProgressStateData {
  version: number;
  levels: Record<string, LevelProgressRecord>;
  restoredWorlds: Partial<Record<WorldId, boolean>>;
  discoveries: string[];
  settings: UserSettings;
  lastRestoredWorld: WorldId | null;
}

export const INITIAL_PROGRESS_DATA: ProgressStateData = {
  version: PROGRESS_SCHEMA_VERSION,
  levels: {},
  restoredWorlds: {},
  discoveries: [],
  settings: {
    reducedMotion: false,
    colorBlindGlyphs: false,
    tutorialDismissed: false,
  },
  lastRestoredWorld: null,
};

export function validateImportedProgress(raw: unknown): {
  ok: true;
  data: ProgressStateData;
} | {
  ok: false;
  error: string;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Import file must contain a JSON object." };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.version !== "number" || obj.version < 1) {
    return { ok: false, error: "Import file is missing a valid schema version." };
  }
  if (!obj.levels || typeof obj.levels !== "object" || Array.isArray(obj.levels)) {
    return { ok: false, error: "Import file is missing level progress records." };
  }
  if (!Array.isArray(obj.discoveries)) {
    return { ok: false, error: "Import file is missing discoveries array." };
  }

  const cleanLevels: Record<string, LevelProgressRecord> = {};
  for (const [id, rec] of Object.entries(obj.levels as Record<string, unknown>)) {
    // Ignore unknown ids so a hand-edited/imported save cannot create dead
    // links or phantom revision entries.
    if (!isKnownLevelId(id)) continue;
    if (!rec || typeof rec !== "object") continue;
    const r = rec as Record<string, unknown>;
    cleanLevels[id] = {
      completed: Boolean(r.completed),
      challengeCompleted: Boolean(r.challengeCompleted),
      stars: typeof r.stars === "number" ? Math.max(0, Math.min(3, Math.floor(r.stars))) : 0,
      bestMoves:
        typeof r.bestMoves === "number" && Number.isFinite(r.bestMoves)
          ? Math.max(0, Math.floor(r.bestMoves))
          : null,
      hintsUsed:
        typeof r.hintsUsed === "number" && Number.isFinite(r.hintsUsed)
          ? Math.max(0, Math.floor(r.hintsUsed))
          : 0,
      mistakes:
        typeof r.mistakes === "number" && Number.isFinite(r.mistakes)
          ? Math.max(0, Math.floor(r.mistakes))
          : 0,
      lastReviewedAt:
        typeof r.lastReviewedAt === "number" && Number.isFinite(r.lastReviewedAt)
          ? r.lastReviewedAt
          : null,
    };
  }

  const rawSettings = (obj.settings && typeof obj.settings === "object"
    ? obj.settings
    : {}) as Record<string, unknown>;

  const rawRestored = (obj.restoredWorlds && typeof obj.restoredWorlds === "object"
    ? obj.restoredWorlds
    : {}) as Record<string, unknown>;
  const cleanRestored: Partial<Record<WorldId, boolean>> = {};
  for (const [k, v] of Object.entries(rawRestored)) {
    if (typeof v === "boolean" && WORLD_ID_SET.has(k)) {
      cleanRestored[k as WorldId] = v;
    }
  }

  return {
    ok: true,
    data: {
      version: PROGRESS_SCHEMA_VERSION,
      levels: cleanLevels,
      restoredWorlds: cleanRestored,
      discoveries: obj.discoveries.filter(
        (d): d is string => typeof d === "string" && isKnownLevelId(d)
      ),
      settings: {
        reducedMotion: Boolean(rawSettings.reducedMotion),
        colorBlindGlyphs: Boolean(rawSettings.colorBlindGlyphs),
        tutorialDismissed: Boolean(rawSettings.tutorialDismissed),
      },
      lastRestoredWorld: null,
    },
  };
}
