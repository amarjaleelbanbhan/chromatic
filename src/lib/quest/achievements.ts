import { CHAPTERS } from "@/content/quest";
import type { ChapterId } from "./types";
import {
  chapterCompletion,
  isFinalUnlocked,
  type QuestProgressData,
} from "./progress";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  chapter?: ChapterId;
  /** Pure predicate over persisted progress. */
  unlocked: (progress: QuestProgressData) => boolean;
}

const anyCompletedLevels = (progress: QuestProgressData) =>
  Object.values(progress.levels).filter((record) => record.completed).length;

const totalStars = (progress: QuestProgressData) =>
  Object.values(progress.levels).reduce((sum, record) => sum + record.stars, 0);

const solvedLabs = (progress: QuestProgressData) =>
  Object.values(progress.levels).reduce((sum, record) => sum + record.solvedLabs.length, 0);

const finalPassed = (progress: QuestProgressData, mode: "mock" | "nightmare") =>
  progress.examAttempts.some((attempt) => attempt.mode === mode && attempt.passed);

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-steps",
    title: "First Steps",
    description: "Complete your first level of the campaign.",
    unlocked: (progress) => anyCompletedLevels(progress) >= 1,
  },
  {
    id: "colour-theorist",
    title: "Colour Theorist",
    description: "Pass the Chapter 4 boss fight.",
    chapter: "ch4",
    unlocked: (progress) => Boolean(progress.bosses["boss-4"]?.passed),
  },
  {
    id: "matchmaker",
    title: "Matchmaker",
    description: "Pass the Chapter 5 boss fight.",
    chapter: "ch5",
    unlocked: (progress) => Boolean(progress.bosses["boss-5"]?.passed),
  },
  {
    id: "circuit-rider",
    title: "Circuit Rider",
    description: "Pass the Chapter 6 boss fight.",
    chapter: "ch6",
    unlocked: (progress) => Boolean(progress.bosses["boss-6"]?.passed),
  },
  {
    id: "tournament-master",
    title: "Tournament Master",
    description: "Pass the Chapter 7 boss fight.",
    chapter: "ch7",
    unlocked: (progress) => Boolean(progress.bosses["boss-7"]?.passed),
  },
  {
    id: "star-collector",
    title: "Star Collector",
    description: "Earn 15 level stars.",
    unlocked: (progress) => totalStars(progress) >= 15,
  },
  {
    id: "perfectionist",
    title: "Perfectionist",
    description: "Earn 3 stars on five different levels.",
    unlocked: (progress) =>
      Object.values(progress.levels).filter((record) => record.stars === 3).length >= 5,
  },
  {
    id: "hint-free",
    title: "Hint-Free",
    description: "Complete a level without using a hint.",
    unlocked: (progress) =>
      Object.values(progress.levels).some(
        (record) => record.completed && record.hintsUsed === 0
      ),
  },
  {
    id: "lab-regular",
    title: "Laboratory Regular",
    description: "Solve 10 interactive graph lab tasks.",
    unlocked: (progress) => solvedLabs(progress) >= 10,
  },
  {
    id: "streak-seven",
    title: "Seven-Day Scholar",
    description: "Practise on seven consecutive days.",
    unlocked: (progress) => progress.streak.best >= 7,
  },
  {
    id: "mistake-scholar",
    title: "Mistake Scholar",
    description: "Review and resolve 10 mistakes in the mistake notebook.",
    unlocked: (progress) => progress.mistakes.filter((mistake) => mistake.resolved).length >= 10,
  },
  {
    id: "boss-slayer",
    title: "Boss Slayer",
    description: "Defeat your first chapter boss.",
    unlocked: (progress) => Object.values(progress.bosses).some((record) => record.passed),
  },
  {
    id: "finalist",
    title: "Finalist",
    description: "Pass the Mock Final examination.",
    unlocked: (progress) => finalPassed(progress, "mock"),
  },
  {
    id: "nightmare-survivor",
    title: "Nightmare Survivor",
    description: "Pass the Nightmare examination.",
    unlocked: (progress) => finalPassed(progress, "nightmare"),
  },
  {
    id: "graduate",
    title: "Graduate",
    description: "Complete all chapters and unlock the final examination.",
    unlocked: (progress) => CHAPTERS.every((chapter) => chapterCompletion(progress, chapter.id).percent === 100) && isFinalUnlocked(progress),
  },
];

export function unlockedAchievements(progress: QuestProgressData): Achievement[] {
  return ACHIEVEMENTS.filter((achievement) => achievement.unlocked(progress));
}

export function lockedAchievements(progress: QuestProgressData): Achievement[] {
  return ACHIEVEMENTS.filter((achievement) => !achievement.unlocked(progress));
}
