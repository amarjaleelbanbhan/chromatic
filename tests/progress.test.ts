import { describe, expect, it } from "vitest";
import { migrateProgressState } from "@/lib/progress/migrations";
import { PROGRESS_SCHEMA_VERSION, validateImportedProgress } from "@/lib/progress/schema";
import { useProgressStore } from "@/lib/progress/store";

describe("progress store schema and migrations", () => {
  it("migrates v0 state safely to current version", () => {
    const migrated = migrateProgressState(
      {
        levels: { "red-1": { completed: true, stars: 3, bestMoves: 4, hintsUsed: 0 } },
        restoredWorlds: {},
        discoveries: ["red-1"],
      },
      0
    );
    expect(migrated.version).toBe(PROGRESS_SCHEMA_VERSION);
    expect(migrated.levels["red-1"]?.completed).toBe(true);
    expect(migrated.levels["red-1"]?.challengeCompleted).toBe(false);
    expect(migrated.settings.colorBlindGlyphs).toBe(false);
  });

  it("rejects corrupted import payloads without throwing", () => {
    expect(validateImportedProgress(null).ok).toBe(false);
    expect(validateImportedProgress([]).ok).toBe(false);
    expect(validateImportedProgress({ version: "bad" }).ok).toBe(false);
    expect(validateImportedProgress({ version: 1, levels: "bad" }).ok).toBe(false);
  });

  it("accepts and sanitizes valid imported progress", () => {
    const res = validateImportedProgress({
      version: 1,
      levels: {
        "red-1": { completed: true, challengeCompleted: true, stars: 9, bestMoves: 3, hintsUsed: -2 },
      },
      restoredWorlds: { red: true },
      discoveries: ["red-1", 42],
      settings: { reducedMotion: true, colorBlindGlyphs: true },
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.levels["red-1"].stars).toBe(3);
      expect(res.data.levels["red-1"].hintsUsed).toBe(0);
      expect(res.data.discoveries).toEqual(["red-1"]);
      expect(res.data.restoredWorlds.red).toBe(true);
    }
  });

  it("restores a world only after all 6 levels and challenges are solved", () => {
    const store = useProgressStore.getState();
    store.resetProgress();

    let last: { newlyRestoredWorld: string | null } = { newlyRestoredWorld: null };
    for (let i = 1; i <= 6; i += 1) {
      last = useProgressStore.getState().recordLevelSolve({
        levelId: `red-${i}`,
        world: "red",
        discoveryId: `red-${i}`,
        moves: 2,
        par: 4,
        hintsUsed: 0,
        challengeSolved: true,
      });
    }
    expect(last.newlyRestoredWorld).toBe("red");
    const after = useProgressStore.getState();
    expect(after.restoredWorlds.red).toBe(true);
    expect(after.discoveries).toHaveLength(6);
    expect(after.lastRestoredWorld).toBe("red");
    expect(after.getNextUnfinishedLevelId()).toBe("orange-1");

    // Re-solving a completed level does not announce the same restoration.
    const again = useProgressStore.getState().recordLevelSolve({
      levelId: "red-6",
      world: "red",
      discoveryId: "red-6",
      moves: 1,
      par: 4,
      hintsUsed: 0,
      challengeSolved: true,
    });
    expect(again.newlyRestoredWorld).toBeNull();
    useProgressStore.getState().resetProgress();
  });
});
