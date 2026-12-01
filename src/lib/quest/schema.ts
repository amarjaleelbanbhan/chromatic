import { BOSSES_BY_ID, LEVELS_BY_ID, QUESTIONS_BY_ID } from "@/content/quest";
import type { ChapterId } from "./types";
import { CHAPTER_IDS } from "./types";
import {
  emptyBossRecord,
  emptyExamSummary,
  emptyLevelRecord,
  emptyPhaseSummary,
  PROGRESS_VERSION,
  type BossRecord,
  type ChapterMarkSummary,
  type ExamResult,
  type LevelRecord,
  type MistakeEntry,
  type PhaseSummary,
  type QuestionStat,
  type QuestProgressData,
  type StreakState,
  type UserSettings,
} from "./progress";

const MAX_EXAM_ATTEMPTS = 60;
const MAX_MISTAKES = 400;

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nonNegativeInt(value: unknown, fallback = 0): number {
  return Math.max(0, Math.floor(finiteNumber(value, fallback)));
}

function clampPercent(value: unknown): number {
  return Math.max(0, Math.min(100, Math.round(finiteNumber(value, 0))));
}

function cleanQuestionStats(value: unknown): Record<string, QuestionStat> {
  const obj = asObject(value);
  if (!obj) return {};
  const cleaned: Record<string, QuestionStat> = {};
  for (const [questionId, raw] of Object.entries(obj)) {
    if (!QUESTIONS_BY_ID[questionId]) continue;
    const stat = asObject(raw);
    if (!stat) continue;
    cleaned[questionId] = {
      attempts: nonNegativeInt(stat.attempts),
      correct: nonNegativeInt(stat.correct),
      lastAt: nonNegativeInt(stat.lastAt),
      lastCorrect: Boolean(stat.lastCorrect),
    };
  }
  return cleaned;
}

function cleanPhaseSummary(value: unknown): PhaseSummary {
  const obj = asObject(value);
  if (!obj) return emptyPhaseSummary();
  const bestTotal = nonNegativeInt(obj.bestTotal);
  const bestScore = Math.min(bestTotal, nonNegativeInt(obj.bestScore));
  const lastTotal = nonNegativeInt(obj.lastTotal);
  return {
    bestScore,
    bestTotal,
    lastScore: Math.min(lastTotal, nonNegativeInt(obj.lastScore)),
    lastTotal,
    attempts: nonNegativeInt(obj.attempts),
    lastAt: typeof obj.lastAt === "number" ? nonNegativeInt(obj.lastAt) : null,
  };
}

function cleanLevelRecord(raw: unknown): LevelRecord {
  const obj = asObject(raw);
  if (!obj) return emptyLevelRecord();
  const examObj = asObject(obj.exam);
  const exam = { ...emptyExamSummary(), ...cleanPhaseSummary(obj.exam) };
  if (examObj) {
    exam.bestPercent = clampPercent(examObj.bestPercent);
    exam.passed = Boolean(examObj.passed);
    exam.timedOut = Boolean(examObj.timedOut);
  }
  return {
    learnRead: Boolean(obj.learnRead),
    correctChecks: Array.isArray(obj.correctChecks)
      ? obj.correctChecks.filter((id): id is string => typeof id === "string")
      : [],
    solvedLabs: Array.isArray(obj.solvedLabs)
      ? obj.solvedLabs.filter((id): id is string => typeof id === "string")
      : [],
    practice: cleanPhaseSummary(obj.practice),
    challenge: cleanPhaseSummary(obj.challenge),
    exam,
    completed: Boolean(obj.completed),
    stars: Math.max(0, Math.min(3, nonNegativeInt(obj.stars))),
    hintsUsed: nonNegativeInt(obj.hintsUsed),
    questionStats: cleanQuestionStats(obj.questionStats),
    lastPlayedAt: typeof obj.lastPlayedAt === "number" ? nonNegativeInt(obj.lastPlayedAt) : null,
  };
}

function cleanBossRecord(raw: unknown): BossRecord {
  const obj = asObject(raw);
  if (!obj) return emptyBossRecord();
  return {
    attempts: nonNegativeInt(obj.attempts),
    bestPercent: clampPercent(obj.bestPercent),
    passed: Boolean(obj.passed),
    lastAt: typeof obj.lastAt === "number" ? nonNegativeInt(obj.lastAt) : null,
    questionStats: cleanQuestionStats(obj.questionStats),
  };
}

function cleanChapterMarks(value: unknown): Record<ChapterId, ChapterMarkSummary> {
  const raw = asObject(value) ?? {};
  const result = Object.fromEntries(
    CHAPTER_IDS.map((id) => [id, { marks: 0, total: 0 }])
  ) as Record<ChapterId, ChapterMarkSummary>;
  for (const chapterId of CHAPTER_IDS) {
    const entry = asObject(raw[chapterId]);
    if (!entry) continue;
    const total = nonNegativeInt(entry.total);
    result[chapterId] = {
      marks: Math.min(total, nonNegativeInt(entry.marks)),
      total,
    };
  }
  return result;
}

function cleanTopicMarks(value: unknown): Record<string, ChapterMarkSummary> {
  const raw = asObject(value);
  if (!raw) return {};
  const result: Record<string, ChapterMarkSummary> = {};
  for (const [topic, entry] of Object.entries(raw)) {
    const obj = asObject(entry);
    if (!obj) continue;
    const total = nonNegativeInt(obj.total);
    result[topic] = { marks: Math.min(total, nonNegativeInt(obj.marks)), total };
  }
  return result;
}

function cleanExamResult(raw: unknown): ExamResult | null {
  const obj = asObject(raw);
  if (!obj) return null;
  const mode = obj.mode;
  if (!["practice", "mock", "nightmare", "boss", "level"].includes(String(mode))) return null;
  const total = nonNegativeInt(obj.total);
  return {
    id: typeof obj.id === "string" ? obj.id : `imported-${Math.random().toString(36).slice(2)}`,
    mode: mode as ExamResult["mode"],
    refId: typeof obj.refId === "string" ? obj.refId : "",
    startedAt: nonNegativeInt(obj.startedAt),
    finishedAt: nonNegativeInt(obj.finishedAt),
    durationMs: nonNegativeInt(obj.durationMs),
    marks: Math.min(total, nonNegativeInt(obj.marks)),
    total,
    percent: clampPercent(obj.percent),
    passed: Boolean(obj.passed),
    timedOut: Boolean(obj.timedOut),
    chapterMarks: cleanChapterMarks(obj.chapterMarks),
    topicMarks: cleanTopicMarks(obj.topicMarks),
    wrongQuestionIds: Array.isArray(obj.wrongQuestionIds)
      ? obj.wrongQuestionIds.filter(
          (id): id is string => typeof id === "string" && Boolean(QUESTIONS_BY_ID[id])
        )
      : [],
    questionIds: Array.isArray(obj.questionIds)
      ? obj.questionIds.filter((id): id is string => typeof id === "string")
      : [],
  };
}

function cleanMistake(raw: unknown): MistakeEntry | null {
  const obj = asObject(raw);
  if (!obj) return null;
  const questionId = typeof obj.questionId === "string" ? obj.questionId : "";
  const question = QUESTIONS_BY_ID[questionId];
  if (!question) return null;
  if (!CHAPTER_IDS.includes(question.chapter)) return null;
  return {
    id: typeof obj.id === "string" ? obj.id : `${questionId}-${nonNegativeInt(obj.at)}`,
    questionId,
    levelId: question.levelId,
    chapter: question.chapter,
    topic: question.topic,
    phase: typeof obj.phase === "string" ? obj.phase : question.phase,
    at: nonNegativeInt(obj.at),
    responseDisplay: typeof obj.responseDisplay === "string" ? obj.responseDisplay.slice(0, 400) : "",
    correctDisplay: typeof obj.correctDisplay === "string" ? obj.correctDisplay.slice(0, 400) : "",
    timesWrong: Math.max(1, nonNegativeInt(obj.timesWrong, 1)),
    resolved: Boolean(obj.resolved),
  };
}

export function validateImportedProgress(
  raw: unknown
):
  | { ok: true; data: QuestProgressData }
  | { ok: false; error: string } {
  const obj = asObject(raw);
  if (!obj) return { ok: false, error: "The selected file must contain a JSON object." };
  if (typeof obj.version !== "number" || obj.version < 1) {
    return { ok: false, error: "The file is missing a valid schema version." };
  }
  const rawLevels = asObject(obj.levels);
  if (!rawLevels) return { ok: false, error: "The file is missing level progress data." };

  const levels: Record<string, LevelRecord> = {};
  for (const [levelId, value] of Object.entries(rawLevels)) {
    if (!LEVELS_BY_ID[levelId]) continue;
    levels[levelId] = cleanLevelRecord(value);
  }

  const bosses: Record<string, BossRecord> = {};
  const rawBosses = asObject(obj.bosses) ?? {};
  for (const [bossId, value] of Object.entries(rawBosses)) {
    if (!BOSSES_BY_ID[bossId]) continue;
    bosses[bossId] = cleanBossRecord(value);
  }

  const examAttempts = Array.isArray(obj.examAttempts)
    ? obj.examAttempts
        .map(cleanExamResult)
        .filter((attempt): attempt is ExamResult => Boolean(attempt))
        .slice(-MAX_EXAM_ATTEMPTS)
    : [];

  const mistakes = Array.isArray(obj.mistakes)
    ? obj.mistakes
        .map(cleanMistake)
        .filter((mistake): mistake is MistakeEntry => Boolean(mistake))
        .slice(-MAX_MISTAKES)
    : [];

  const rawStreak = asObject(obj.streak) ?? {};
  const streak: StreakState = {
    count: nonNegativeInt(rawStreak.count),
    best: Math.max(nonNegativeInt(rawStreak.best), nonNegativeInt(rawStreak.count)),
    lastDay: typeof rawStreak.lastDay === "string" ? rawStreak.lastDay.slice(0, 10) : null,
  };

  const rawSettings = asObject(obj.settings) ?? {};
  const settings: UserSettings = {
    reducedMotion: Boolean(rawSettings.reducedMotion),
    colorBlindGlyphs: Boolean(rawSettings.colorBlindGlyphs),
    tutorialDismissed: Boolean(rawSettings.tutorialDismissed),
  };

  return {
    ok: true,
    data: {
      version: PROGRESS_VERSION,
      levels,
      bosses,
      examAttempts,
      xp: nonNegativeInt(obj.xp),
      streak,
      mistakes,
      settings,
      startedAt:
        typeof obj.startedAt === "number" ? nonNegativeInt(obj.startedAt) : null,
      lastActiveAt:
        typeof obj.lastActiveAt === "number" ? nonNegativeInt(obj.lastActiveAt) : null,
    },
  };
}
