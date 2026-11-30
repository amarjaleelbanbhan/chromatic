import type { LevelProgressRecord } from "./schema";

export interface RevisionItem {
  levelId: string;
  reason: string;
  priority: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Deterministic spaced-revision scheduler based strictly on real mistakes
 * and time elapsed since the last review. Never fabricates mastery scores.
 */
export function buildRevisionQueue(
  levels: Record<string, LevelProgressRecord>,
  nowMs: number = Date.now(),
  limit = 5
): RevisionItem[] {
  const items: RevisionItem[] = [];

  for (const [levelId, rec] of Object.entries(levels)) {
    const mistakes = rec.mistakes ?? 0;
    const lastAt = rec.lastReviewedAt ?? null;
    const daysSince = lastAt ? Math.floor((nowMs - lastAt) / DAY_MS) : 0;

    if (mistakes > 0 && !rec.completed) {
      items.push({
        levelId,
        reason: `${mistakes} missed attempt(s) — unfinished`,
        priority: 100 + mistakes * 10,
      });
    } else if (mistakes >= 2 && daysSince >= 1) {
      items.push({
        levelId,
        reason: `${mistakes} prior mistakes · last reviewed ${daysSince}d ago`,
        priority: 70 + mistakes * 5 + daysSince,
      });
    } else if (rec.completed && daysSince >= 7) {
      items.push({
        levelId,
        reason: `Completed ${daysSince}d ago — due for recall check`,
        priority: 30 + daysSince,
      });
    } else if (rec.completed && rec.hintsUsed > 0) {
      items.push({
        levelId,
        reason: `Solved with ${rec.hintsUsed} hint(s) — retry without hints`,
        priority: 20 + rec.hintsUsed * 4,
      });
    }
  }

  return items.sort((a, b) => b.priority - a.priority).slice(0, limit);
}
