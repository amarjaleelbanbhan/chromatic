import type { Boss, Chapter, ChapterId, Level, Question } from "@/lib/quest/types";
import { CHAPTER_4 } from "./chapter4";
import { CHAPTER_5 } from "./chapter5";
import { CHAPTER_6 } from "./chapter6";
import { CHAPTER_7 } from "./chapter7";
import { FINAL_EXAM } from "./final";

export const CHAPTERS: Chapter[] = [CHAPTER_4, CHAPTER_5, CHAPTER_6, CHAPTER_7];

export const CHAPTERS_BY_ID: Record<ChapterId, Chapter> = {
  ch4: CHAPTER_4,
  ch5: CHAPTER_5,
  ch6: CHAPTER_6,
  ch7: CHAPTER_7,
};

export const LEVELS: Level[] = CHAPTERS.flatMap((chapter) => chapter.levels);

export const LEVELS_BY_ID: Record<string, Level> = Object.fromEntries(
  LEVELS.map((level) => [level.id, level])
);

export const BOSSES: Boss[] = CHAPTERS.map((chapter) => chapter.boss);

export const BOSSES_BY_ID: Record<string, Boss> = Object.fromEntries(
  BOSSES.map((boss) => [boss.id, boss])
);

/** Every authored question, including level exams, bosses and final questions. */
export const ALL_QUESTIONS: Question[] = [
  ...LEVELS.flatMap((level) => [
    ...level.practice,
    ...level.challenge,
    ...level.exam.questions,
  ]),
  ...BOSSES.flatMap((boss) => boss.questions),
  ...FINAL_EXAM.pool,
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((question) => [question.id, question])
);

export function getLevel(id: string): Level | undefined {
  return LEVELS_BY_ID[id];
}

export function getBoss(id: string): Boss | undefined {
  return BOSSES_BY_ID[id];
}

export function getNextLevel(level: Level): Level | undefined {
  const chapter = CHAPTERS_BY_ID[level.chapter];
  return chapter.levels.find((candidate) => candidate.index === level.index + 1);
}

export function getChapterLevels(chapterId: ChapterId): Level[] {
  return CHAPTERS_BY_ID[chapterId].levels;
}

export { FINAL_EXAM };
