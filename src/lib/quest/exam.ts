import { BOSS_POOL, FINAL_EXAM } from "@/content/quest/final";
import { CHAPTER_IDS, type ChapterId, type FinalExamModeId, type Question } from "./types";

/** Deterministic 32-bit PRNG so an attempt can be reproduced from its seed. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getFinalExamMode(modeId: FinalExamModeId) {
  const mode = FINAL_EXAM.modes.find((candidate) => candidate.id === modeId);
  if (!mode) throw new Error(`Unknown final exam mode: ${modeId}`);
  return mode;
}

function uniqueById(questions: Question[]): Question[] {
  const seen = new Set<string>();
  const result: Question[] = [];
  for (const question of questions) {
    if (seen.has(question.id)) continue;
    seen.add(question.id);
    result.push(question);
  }
  return result;
}

/**
 * Build a chapter-balanced final-examination paper.
 *
 * The pool combines the dedicated final questions with every boss question.
 * Questions are filtered by the mode's difficulty band and sampled round-robin
 * by chapter so every chapter is represented, then the paper is shuffled.
 */
export function buildFinalExamQuestions(
  modeId: FinalExamModeId,
  seed: number = Date.now()
): Question[] {
  const mode = getFinalExamMode(modeId);
  const allowed = new Set(mode.difficulties);
  const pool = uniqueById([...FINAL_EXAM.pool, ...BOSS_POOL]).filter((question) =>
    allowed.has(question.difficulty)
  );

  const byChapter: Record<ChapterId, Question[]> = {
    ch4: [],
    ch5: [],
    ch6: [],
    ch7: [],
  };
  for (const question of seededShuffle(pool, seed)) {
    byChapter[question.chapter].push(question);
  }

  const selected: Question[] = [];
  const used = new Set<string>();
  const chapterOrder = seededShuffle(CHAPTER_IDS, seed ^ 0x9e3779b9);
  let index = 0;
  while (selected.length < mode.questionCount) {
    let added = false;
    for (const chapterId of chapterOrder) {
      const candidate = byChapter[chapterId][index];
      if (candidate && !used.has(candidate.id)) {
        selected.push(candidate);
        used.add(candidate.id);
        added = true;
        if (selected.length >= mode.questionCount) break;
      }
    }
    index += 1;
    if (index > pool.length + 1) break;
    if (!added && index >= mode.questionCount) break;
  }

  // Fill any remaining slots from the rest of the filtered pool.
  if (selected.length < mode.questionCount) {
    for (const question of seededShuffle(pool, seed ^ 0x85ebca6b)) {
      if (selected.length >= mode.questionCount) break;
      if (used.has(question.id)) continue;
      selected.push(question);
      used.add(question.id);
    }
  }

  return seededShuffle(selected, seed ^ 0xc2b2ae35);
}

/** Question order for a level examination is shuffled but the set is fixed. */
export function buildLevelExamQuestions(questions: Question[], seed: number): Question[] {
  return seededShuffle(questions, seed);
}

export function createAttemptSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}
