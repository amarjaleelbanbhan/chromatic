"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { BOSSES_BY_ID, LEVELS_BY_ID } from "@/content/quest";
import type { FinalExamModeId, Question } from "./types";
import { summarizeAttempt, type AttemptSummary } from "./attempts";
import type { GradeResult, StudentResponse } from "./grading";
import {
  advanceStreak,
  difficultyWeight,
  emptyBossRecord,
  emptyLevelRecord,
  emptyProgress,
  PROGRESS_STORAGE_KEY,
  PROGRESS_VERSION,
  refreshLevelDerived,
  type BossRecord,
  type ExamResult,
  type LevelRecord,
  type MistakeEntry,
  type PhaseSummary,
  type QuestProgressData,
  type QuestionStat,
  type UserSettings,
} from "./progress";
import { validateImportedProgress } from "./schema";

const memoryFallback = new Map<string, string>();

/** localStorage with an in-memory fallback for private mode / blocked storage. */
export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Private mode or blocked storage.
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
      // Quota exceeded or private mode.
    }
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(name);
      }
    } catch {
      // Ignore storage errors.
    }
    memoryFallback.delete(name);
  },
};

export interface ExamOutcomeArgs {
  mode: "level" | "boss" | FinalExamModeId;
  /** Level id, boss id, or "final". */
  refId: string;
  passPercent: number;
  questions: Question[];
  responses: Record<string, StudentResponse | undefined>;
  startedAt: number;
  finishedAt: number;
  timedOut: boolean;
  hintsUsed?: number;
}

export interface QuestStore extends QuestProgressData {
  markTheoryRead: (levelId: string) => void;
  recordIdeaCheck: (levelId: string, checkId: string, correct: boolean) => void;
  recordLabSolved: (levelId: string, labId: string) => void;
  recordQuestionResult: (args: {
    question: Question;
    response: StudentResponse;
    grade: GradeResult;
    hintsUsed?: number;
  }) => void;
  recordPhaseResult: (args: {
    levelId: string;
    phase: "practice" | "challenge";
    score: number;
    total: number;
    hintsUsed: number;
  }) => void;
  recordExamOutcome: (args: ExamOutcomeArgs) => ExamResult;
  resolveMistake: (mistakeId: string) => void;
  resolveMistakes: (mistakeIds: string[]) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (jsonText: string) => { ok: true } | { ok: false; error: string };
}

function now(): number {
  return Date.now();
}

function bumpStat(
  stats: Record<string, QuestionStat>,
  questionId: string,
  correct: boolean,
  at: number
): Record<string, QuestionStat> {
  const previous = stats[questionId] ?? {
    attempts: 0,
    correct: 0,
    lastAt: 0,
    lastCorrect: false,
  };
  return {
    ...stats,
    [questionId]: {
      attempts: previous.attempts + 1,
      correct: previous.correct + (correct ? 1 : 0),
      lastAt: at,
      lastCorrect: correct,
    },
  };
}

function withActivity(
  state: QuestStore,
  at: number
): Pick<QuestProgressData, "startedAt" | "lastActiveAt" | "streak"> {
  return {
    startedAt: state.startedAt ?? at,
    lastActiveAt: at,
    streak: advanceStreak(state.streak, new Date(at)),
  };
}

function mergeMistake(
  mistakes: MistakeEntry[],
  args: {
    question: Question;
    responseDisplay: string;
    correctDisplay: string;
    at: number;
  }
): MistakeEntry[] {
  const existingIndex = mistakes.findIndex(
    (mistake) => mistake.questionId === args.question.id
  );
  if (existingIndex >= 0) {
    const copy = [...mistakes];
    const existing = copy[existingIndex];
    copy[existingIndex] = {
      ...existing,
      at: args.at,
      responseDisplay: args.responseDisplay,
      correctDisplay: args.correctDisplay,
      timesWrong: existing.timesWrong + 1,
      resolved: false,
    };
    return copy;
  }
  const entry: MistakeEntry = {
    id: args.question.id,
    questionId: args.question.id,
    levelId: args.question.levelId,
    chapter: args.question.chapter,
    topic: args.question.topic,
    phase: args.question.phase,
    at: args.at,
    responseDisplay: args.responseDisplay,
    correctDisplay: args.correctDisplay,
    timesWrong: 1,
    resolved: false,
  };
  return [...mistakes, entry].slice(-400);
}

function betterPhase(
  previous: PhaseSummary,
  score: number,
  total: number,
  at: number
): { summary: PhaseSummary; improved: boolean } {
  const ratio = total > 0 ? score / total : 0;
  const previousRatio = previous.bestTotal > 0 ? previous.bestScore / previous.bestTotal : 0;
  const improved = total > 0 && ratio > previousRatio;
  return {
    summary: {
      bestScore: improved ? score : previous.bestScore,
      bestTotal: improved ? total : previous.bestTotal,
      lastScore: score,
      lastTotal: total,
      attempts: previous.attempts + 1,
      lastAt: at,
    },
    improved,
  };
}

function phaseRatio(summary: PhaseSummary): number {
  return summary.bestTotal > 0 ? summary.bestScore / summary.bestTotal : 0;
}

const EXAM_BONUS: Record<ExamOutcomeArgs["mode"], number> = {
  level: 60,
  boss: 250,
  practice: 120,
  mock: 500,
  nightmare: 750,
};

export const useQuestStore = create<QuestStore>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),

      markTheoryRead: (levelId) => {
        if (!LEVELS_BY_ID[levelId]) return;
        const at = now();
        const state = get();
        const record = state.levels[levelId] ?? emptyLevelRecord();
        if (record.learnRead) return;
        const updated = refreshLevelDerived(levelId, { ...record, learnRead: true, lastPlayedAt: at });
        set({
          levels: { ...state.levels, [levelId]: updated },
          xp: state.xp + 10,
          ...withActivity(state, at),
        });
      },

      recordIdeaCheck: (levelId, checkId, correct) => {
        if (!LEVELS_BY_ID[levelId]) return;
        const at = now();
        const state = get();
        const record = state.levels[levelId] ?? emptyLevelRecord();
        const already = record.correctChecks.includes(checkId);
        const updated = refreshLevelDerived(levelId, {
          ...record,
          correctChecks:
            correct && !already ? [...record.correctChecks, checkId] : record.correctChecks,
          lastPlayedAt: at,
        });
        set({
          levels: { ...state.levels, [levelId]: updated },
          xp: state.xp + (correct && !already ? 5 : 0),
          ...withActivity(state, at),
        });
      },

      recordLabSolved: (levelId, labId) => {
        if (!LEVELS_BY_ID[levelId]) return;
        const at = now();
        const state = get();
        const record = state.levels[levelId] ?? emptyLevelRecord();
        const already = record.solvedLabs.includes(labId);
        const updated = refreshLevelDerived(levelId, {
          ...record,
          solvedLabs: already ? record.solvedLabs : [...record.solvedLabs, labId],
          lastPlayedAt: at,
        });
        set({
          levels: { ...state.levels, [levelId]: updated },
          xp: state.xp + (already ? 0 : 15),
          ...withActivity(state, at),
        });
      },

      recordQuestionResult: ({ question, response, grade, hintsUsed = 0 }) => {
        const at = now();
        const state = get();
        const xpGain = grade.correct
          ? Math.round(question.marks * difficultyWeight(question.difficulty))
          : 0;
        const mistakes = grade.correct
          ? state.mistakes
          : mergeMistake(state.mistakes, {
              question,
              responseDisplay: grade.selectedDisplay,
              correctDisplay: grade.expectedDisplay,
              at,
            });

        let levels = state.levels;
        const level = LEVELS_BY_ID[question.levelId];
        if (level) {
          const record = state.levels[question.levelId] ?? emptyLevelRecord();
          const updated = refreshLevelDerived(question.levelId, {
            ...record,
            questionStats: bumpStat(record.questionStats, question.id, grade.correct, at),
            hintsUsed: Math.min(record.hintsUsed, hintsUsed),
            lastPlayedAt: at,
          });
          levels = { ...state.levels, [question.levelId]: updated };
        }

        set({
          levels,
          mistakes,
          xp: state.xp + xpGain,
          ...withActivity(state, at),
        });
      },

      recordPhaseResult: ({ levelId, phase, score, total, hintsUsed }) => {
        if (!LEVELS_BY_ID[levelId]) return;
        const at = now();
        const state = get();
        const record = state.levels[levelId] ?? emptyLevelRecord();
        const previous = record[phase];
        const { summary, improved } = betterPhase(previous, score, total, at);
        const passThreshold = phase === "practice" ? 0.7 : 0.6;
        const wasPassing = phaseRatio(previous) >= passThreshold;
        const nowPassing = phaseRatio(summary) >= passThreshold;
        const updated = refreshLevelDerived(levelId, {
          ...record,
          [phase]: summary,
          hintsUsed: Math.min(record.hintsUsed, hintsUsed),
          lastPlayedAt: at,
        });
        set({
          levels: { ...state.levels, [levelId]: updated },
          xp: state.xp + (nowPassing && !wasPassing ? 25 : 0) + (improved ? 0 : 0),
          ...withActivity(state, at),
        });
      },

      recordExamOutcome: (args) => {
        const at = now();
        const state = get();
        const summary: AttemptSummary = summarizeAttempt(args.questions, args.responses);
        const passed = summary.percent >= args.passPercent;
        const result: ExamResult = {
          id: `${args.mode}-${args.refId}-${args.finishedAt}-${Math.random().toString(36).slice(2, 8)}`,
          mode: args.mode,
          refId: args.refId,
          startedAt: args.startedAt,
          finishedAt: args.finishedAt,
          durationMs: Math.max(0, args.finishedAt - args.startedAt),
          marks: summary.marks,
          total: summary.total,
          percent: summary.percent,
          passed,
          timedOut: args.timedOut,
          chapterMarks: summary.chapterMarks,
          topicMarks: summary.topicMarks,
          wrongQuestionIds: summary.wrongQuestionIds,
          questionIds: args.questions.map((question) => question.id),
        };

        let levels = state.levels;
        let bosses = state.bosses;

        if (args.mode === "level" && LEVELS_BY_ID[args.refId]) {
          const level = LEVELS_BY_ID[args.refId];
          const record = levels[args.refId] ?? emptyLevelRecord();
          const isBest = summary.percent >= record.exam.bestPercent;
          const exam = {
            ...record.exam,
            bestScore: isBest ? summary.marks : record.exam.bestScore,
            bestTotal: isBest ? summary.total : record.exam.bestTotal,
            bestPercent: Math.max(record.exam.bestPercent, summary.percent),
            lastScore: summary.marks,
            lastTotal: summary.total,
            attempts: record.exam.attempts + 1,
            lastAt: at,
            passed: record.exam.passed || summary.percent >= level.exam.passPercent,
            timedOut: args.timedOut,
          };
          const questionStats = args.questions.reduce(
            (stats, question) => {
              const grade = summary.questionResults.find(
                (entry) => entry.question.id === question.id
              );
              return bumpStat(stats, question.id, Boolean(grade?.correct), at);
            },
            { ...record.questionStats }
          );
          levels = {
            ...levels,
            [args.refId]: refreshLevelDerived(args.refId, {
              ...record,
              exam,
              questionStats,
              hintsUsed: Math.min(record.hintsUsed, args.hintsUsed ?? 0),
              lastPlayedAt: at,
            }),
          };
        }

        if (args.mode === "boss" && BOSSES_BY_ID[args.refId]) {
          const boss = BOSSES_BY_ID[args.refId];
          const record: BossRecord = bosses[args.refId] ?? emptyBossRecord();
          const questionStats = args.questions.reduce(
            (stats, question) => {
              const grade = summary.questionResults.find(
                (entry) => entry.question.id === question.id
              );
              return bumpStat(stats, question.id, Boolean(grade?.correct), at);
            },
            { ...record.questionStats }
          );
          bosses = {
            ...bosses,
            [args.refId]: {
              attempts: record.attempts + 1,
              bestPercent: Math.max(record.bestPercent, summary.percent),
              passed: record.passed || summary.percent >= boss.passPercent,
              lastAt: at,
              questionStats,
            },
          };
        }

        const mistakes = summary.questionResults
          .filter((entry) => entry.awarded < entry.marks)
          .reduce(
            (list, entry) =>
              mergeMistake(list, {
                question: entry.question,
                responseDisplay: entry.selectedDisplay,
                correctDisplay: entry.expectedDisplay,
                at,
              }),
            state.mistakes
          );

        const finalBonus = passed ? EXAM_BONUS[args.mode] : 0;

        set({
          levels,
          bosses,
          examAttempts: [...state.examAttempts, result].slice(-60),
          mistakes,
          xp: state.xp + summary.marks + finalBonus,
          ...withActivity(state, at),
        });

        return result;
      },

      resolveMistake: (mistakeId) =>
        set((state) => ({
          mistakes: state.mistakes.map((mistake) =>
            mistake.id === mistakeId ? { ...mistake, resolved: true } : mistake
          ),
        })),

      resolveMistakes: (mistakeIds) =>
        set((state) => {
          const ids = new Set(mistakeIds);
          return {
            mistakes: state.mistakes.map((mistake) =>
              ids.has(mistake.id) ? { ...mistake, resolved: true } : mistake
            ),
          };
        }),

      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),

      resetProgress: () =>
        set({
          ...emptyProgress(),
          settings: get().settings,
        }),

      exportProgressJson: () => {
        const state = get();
        const payload: QuestProgressData = {
          version: PROGRESS_VERSION,
          levels: state.levels,
          bosses: state.bosses,
          examAttempts: state.examAttempts,
          xp: state.xp,
          streak: state.streak,
          mistakes: state.mistakes,
          settings: state.settings,
          startedAt: state.startedAt,
          lastActiveAt: state.lastActiveAt,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (jsonText) => {
        try {
          const parsed = JSON.parse(jsonText);
          const validated = validateImportedProgress(parsed);
          if (!validated.ok) return validated;
          const settings = get().settings;
          set({
            ...validated.data,
            // Imported data may not include the tutorial preference; keep the
            // local one so an import never re-opens the tutorial unexpectedly.
            settings: { ...validated.data.settings, tutorialDismissed: settings.tutorialDismissed },
          });
          return { ok: true };
        } catch {
          return { ok: false, error: "The selected file is not valid JSON." };
        }
      },
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: PROGRESS_VERSION,
      // Rehydrate after mount (see AppShell) so the server HTML and the first
      // client render agree for returning players.
      skipHydration: true,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        version: state.version,
        levels: state.levels,
        bosses: state.bosses,
        examAttempts: state.examAttempts,
        xp: state.xp,
        streak: state.streak,
        mistakes: state.mistakes,
        settings: state.settings,
        startedAt: state.startedAt,
        lastActiveAt: state.lastActiveAt,
      }),
    }
  )
);
