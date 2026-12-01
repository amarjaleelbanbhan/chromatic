import type { ChapterId, Difficulty } from "./types";
import { CHAPTERS, CHAPTERS_BY_ID, LEVELS, LEVELS_BY_ID, BOSSES, BOSSES_BY_ID } from "@/content/quest";

export const PROGRESS_VERSION = 2;
export const PROGRESS_STORAGE_KEY = "final-quest-progress-v1";

/** Minimum marks percentages required to complete a level / phase. */
export const PRACTICE_PASS_PERCENT = 70;
export const CHALLENGE_PASS_PERCENT = 60;
export const STAR_TWO_PERCENT = 85;
export const STAR_THREE_PERCENT = 95;
export const STAR_THREE_CHALLENGE_PERCENT = 85;

export interface QuestionStat {
  attempts: number;
  correct: number;
  lastAt: number;
  lastCorrect: boolean;
}

export interface PhaseSummary {
  bestScore: number;
  bestTotal: number;
  lastScore: number;
  lastTotal: number;
  attempts: number;
  lastAt: number | null;
}

export interface ExamSummary extends PhaseSummary {
  bestPercent: number;
  passed: boolean;
  timedOut: boolean;
}

export interface LevelRecord {
  learnRead: boolean;
  /** Ids of idea checks answered correctly at least once. */
  correctChecks: string[];
  /** Ids of interactive labs solved. */
  solvedLabs: string[];
  practice: PhaseSummary;
  challenge: PhaseSummary;
  exam: ExamSummary;
  completed: boolean;
  stars: number;
  hintsUsed: number;
  questionStats: Record<string, QuestionStat>;
  lastPlayedAt: number | null;
}

export interface BossRecord {
  attempts: number;
  bestPercent: number;
  passed: boolean;
  lastAt: number | null;
  questionStats: Record<string, QuestionStat>;
}

export interface ChapterMarkSummary {
  marks: number;
  total: number;
}

export interface ExamResult {
  id: string;
  mode: "practice" | "mock" | "nightmare" | "boss" | "level";
  refId: string;
  startedAt: number;
  finishedAt: number;
  durationMs: number;
  marks: number;
  total: number;
  percent: number;
  passed: boolean;
  timedOut: boolean;
  chapterMarks: Record<ChapterId, ChapterMarkSummary>;
  topicMarks: Record<string, ChapterMarkSummary>;
  wrongQuestionIds: string[];
  questionIds: string[];
}

export interface MistakeEntry {
  id: string;
  questionId: string;
  levelId: string;
  chapter: ChapterId;
  topic: string;
  phase: string;
  at: number;
  responseDisplay: string;
  correctDisplay: string;
  timesWrong: number;
  resolved: boolean;
}

export interface StreakState {
  count: number;
  best: number;
  lastDay: string | null;
}

export interface UserSettings {
  reducedMotion: boolean;
  colorBlindGlyphs: boolean;
  tutorialDismissed: boolean;
}

export interface QuestProgressData {
  version: number;
  levels: Record<string, LevelRecord>;
  bosses: Record<string, BossRecord>;
  examAttempts: ExamResult[];
  xp: number;
  streak: StreakState;
  mistakes: MistakeEntry[];
  settings: UserSettings;
  startedAt: number | null;
  lastActiveAt: number | null;
}

export function emptyPhaseSummary(): PhaseSummary {
  return { bestScore: 0, bestTotal: 0, lastScore: 0, lastTotal: 0, attempts: 0, lastAt: null };
}

export function emptyExamSummary(): ExamSummary {
  return { ...emptyPhaseSummary(), bestPercent: 0, passed: false, timedOut: false };
}

export function emptyLevelRecord(): LevelRecord {
  return {
    learnRead: false,
    correctChecks: [],
    solvedLabs: [],
    practice: emptyPhaseSummary(),
    challenge: emptyPhaseSummary(),
    exam: emptyExamSummary(),
    completed: false,
    stars: 0,
    hintsUsed: 0,
    questionStats: {},
    lastPlayedAt: null,
  };
}

export function emptyBossRecord(): BossRecord {
  return { attempts: 0, bestPercent: 0, passed: false, lastAt: null, questionStats: {} };
}

export function emptyProgress(): QuestProgressData {
  return {
    version: PROGRESS_VERSION,
    levels: {},
    bosses: {},
    examAttempts: [],
    xp: 0,
    streak: { count: 0, best: 0, lastDay: null },
    mistakes: [],
    settings: { reducedMotion: false, colorBlindGlyphs: false, tutorialDismissed: false },
    startedAt: null,
    lastActiveAt: null,
  };
}

export function phasePercent(summary: PhaseSummary): number {
  if (summary.bestTotal <= 0) return 0;
  return Math.min(100, Math.round((summary.bestScore / summary.bestTotal) * 100));
}

export function isLearnComplete(levelId: string, record: LevelRecord | undefined): boolean {
  const level = LEVELS_BY_ID[levelId];
  if (!level) return false;
  if (!record?.learnRead) return false;
  const checksDone = level.understand.checks.every((check) =>
    record.correctChecks.includes(check.id)
  );
  const labsDone = level.labs.every((lab) => record.solvedLabs.includes(lab.id));
  return checksDone && labsDone;
}

export function isLevelCompleteRecord(levelId: string, record: LevelRecord | undefined): boolean {
  const level = LEVELS_BY_ID[levelId];
  if (!level || !record) return false;
  if (!isLearnComplete(levelId, record)) return false;
  if (phasePercent(record.practice) < PRACTICE_PASS_PERCENT) return false;
  if (phasePercent(record.challenge) < CHALLENGE_PASS_PERCENT) return false;
  if (record.exam.bestPercent < level.exam.passPercent) return false;
  return true;
}

export function starsForLevel(
  levelId: string,
  record: LevelRecord | undefined
): number {
  if (!record || !isLevelCompleteRecord(levelId, record)) return 0;
  if (
    record.exam.bestPercent >= STAR_THREE_PERCENT &&
    phasePercent(record.challenge) >= STAR_THREE_CHALLENGE_PERCENT
  ) {
    return 3;
  }
  if (record.exam.bestPercent >= STAR_TWO_PERCENT) return 2;
  return 1;
}

/** Recompute the derived completion/stars flags after mutating a record. */
export function refreshLevelDerived(levelId: string, record: LevelRecord): LevelRecord {
  const completed = isLevelCompleteRecord(levelId, record);
  return { ...record, completed, stars: starsForLevel(levelId, { ...record, completed }) };
}

export function isLevelComplete(progress: QuestProgressData, levelId: string): boolean {
  return Boolean(progress.levels[levelId]?.completed);
}

export function chapterCompletion(
  progress: QuestProgressData,
  chapterId: ChapterId
): { percent: number; levelsDone: number; totalLevels: number; bossPassed: boolean } {
  const chapter = CHAPTERS_BY_ID[chapterId];
  const totalLevels = chapter.levels.length;
  const levelsDone = chapter.levels.filter((level) => isLevelComplete(progress, level.id)).length;
  const bossPassed = Boolean(progress.bosses[chapter.boss.id]?.passed);
  const percent = Math.round(((levelsDone + (bossPassed ? 1 : 0)) / (totalLevels + 1)) * 100);
  return { percent, levelsDone, totalLevels, bossPassed };
}

export function isChapterUnlocked(progress: QuestProgressData, chapterId: ChapterId): boolean {
  const index = CHAPTERS.findIndex((chapter) => chapter.id === chapterId);
  if (index <= 0) return index === 0;
  const previous = CHAPTERS[index - 1];
  return Boolean(progress.bosses[previous.boss.id]?.passed);
}

export function isLevelUnlocked(progress: QuestProgressData, levelId: string): boolean {
  const level = LEVELS_BY_ID[levelId];
  if (!level) return false;
  if (!isChapterUnlocked(progress, level.chapter)) return false;
  if (level.index === 1) return true;
  const previous = CHAPTERS_BY_ID[level.chapter].levels.find(
    (candidate) => candidate.index === level.index - 1
  );
  return previous ? isLevelComplete(progress, previous.id) : false;
}

export function isBossUnlocked(progress: QuestProgressData, chapterId: ChapterId): boolean {
  const chapter = CHAPTERS_BY_ID[chapterId];
  if (!isChapterUnlocked(progress, chapterId)) return false;
  return chapter.levels.every((level) => isLevelComplete(progress, level.id));
}

export function isFinalUnlocked(progress: QuestProgressData): boolean {
  return BOSSES.every((boss) => Boolean(progress.bosses[boss.id]?.passed));
}

export function overallCompletion(progress: QuestProgressData): {
  percent: number;
  levelsDone: number;
  totalLevels: number;
  bossesDone: number;
  totalBosses: number;
  stars: number;
  totalStars: number;
} {
  const levelsDone = LEVELS.filter((level) => isLevelComplete(progress, level.id)).length;
  const bossesDone = BOSSES.filter((boss) => progress.bosses[boss.id]?.passed).length;
  const totalStars = LEVELS.reduce(
    (sum, level) => sum + (progress.levels[level.id]?.stars ?? 0),
    0
  );
  return {
    percent: Math.round(((levelsDone + bossesDone) / (LEVELS.length + BOSSES.length)) * 100),
    levelsDone,
    totalLevels: LEVELS.length,
    bossesDone,
    totalBosses: BOSSES.length,
    stars: totalStars,
    totalStars: LEVELS.length * 3,
  };
}

export type NextAction =
  | { kind: "level"; id: string; label: string }
  | { kind: "boss"; id: string; label: string }
  | { kind: "final"; id: "final"; label: string }
  | { kind: "done"; id: null; label: string };

/**
 * The single next thing a player should do. Chapters and levels are visited in
 * order; a level is only reachable once its prerequisite is complete.
 */
export function getNextAction(progress: QuestProgressData): NextAction {
  for (const chapter of CHAPTERS) {
    if (!isChapterUnlocked(progress, chapter.id)) {
      const previous = CHAPTERS[CHAPTERS.indexOf(chapter) - 1];
      return {
        kind: "boss",
        id: previous.boss.id,
        label: `Pass ${previous.boss.title}`,
      };
    }
    for (const level of chapter.levels) {
      if (!isLevelComplete(progress, level.id) && isLevelUnlocked(progress, level.id)) {
        return { kind: "level", id: level.id, label: level.title };
      }
    }
    if (isBossUnlocked(progress, chapter.id) && !progress.bosses[chapter.boss.id]?.passed) {
      return { kind: "boss", id: chapter.boss.id, label: chapter.boss.title };
    }
  }
  if (isFinalUnlocked(progress)) {
    return { kind: "final", id: "final", label: "The University Final Examination" };
  }
  return { kind: "done", id: null, label: "All chapters complete" };
}

export function localDayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function previousDayKey(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const value = new Date(year, month - 1, date);
  value.setDate(value.getDate() - 1);
  return localDayKey(value);
}

/**
 * Advance the daily practice streak. Doing any graded activity on the same day
 * does not change the streak; doing it on the next day increases it by one;
 * missing a day resets it to one.
 */
export function advanceStreak(streak: StreakState, now = new Date()): StreakState {
  const today = localDayKey(now);
  if (streak.lastDay === today) return streak;
  const count = streak.lastDay === previousDayKey(today) ? streak.count + 1 : 1;
  return { count, best: Math.max(streak.best, count), lastDay: today };
}

export function difficultyWeight(difficulty: Difficulty): number {
  switch (difficulty) {
    case "beginner":
      return 1;
    case "easy":
      return 1.25;
    case "intermediate":
      return 1.5;
    case "advanced":
      return 1.75;
    case "expert":
      return 2;
  }
}

export { LEVELS, LEVELS_BY_ID, CHAPTERS, CHAPTERS_BY_ID, BOSSES, BOSSES_BY_ID };
