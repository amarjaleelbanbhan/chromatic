import { describe, expect, it } from "vitest";
import { DISCOVERIES } from "@/content/discoveries";
import { ALL_LEVELS, validateLevelAnswer, type StudentSubmission } from "@/lib/levels";

describe("all 66 levels and discovery cards", () => {
  it("contains exactly 66 levels across 11 worlds", () => {
    expect(ALL_LEVELS.length).toBe(66);
    const uniqueIds = new Set(ALL_LEVELS.map((l) => l.id));
    expect(uniqueIds.size).toBe(66);
  });

  for (const level of ALL_LEVELS) {
    it(`${level.id} (${level.title}): main & challenge reference solutions pass validator`, () => {
      const mainRes = validateLevelAnswer(
        level.mechanic,
        { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
        level.referenceSolution as StudentSubmission
      );
      expect(mainRes.valid, `${level.id} main failed: ${mainRes.message}`).toBe(true);

      const challengeRes = validateLevelAnswer(
        level.mechanic,
        level.challenge,
        level.challenge.referenceSolution as StudentSubmission
      );
      expect(challengeRes.valid, `${level.id} challenge failed: ${challengeRes.message}`).toBe(true);

      // Empty/invalid submission must be rejected with a specific message
      const emptyRes = validateLevelAnswer(
        level.mechanic,
        { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
        {
          selectedVertices: [],
          selectedEdges: [],
          sequence: [],
          assignments: {},
          numericAnswer: -999999,
          choiceAnswer: "__invalid__",
        }
      );
      expect(emptyRes.valid, `${level.id} unexpectedly accepted invalid submission`).toBe(false);
      expect(emptyRes.message.length).toBeGreaterThan(10);

      // Discovery Card exists and plain text is <= 60 words
      const card = DISCOVERIES[level.discoveryId];
      expect(card).toBeDefined();
      const wordCount = card.plain.trim().split(/\s+/).length;
      expect(wordCount).toBeLessThanOrEqual(60);
    });
  }
});
