import { BOSSES, LEVELS, LEVELS_BY_ID, QUESTIONS_BY_ID } from "@/content/quest";
import type { ChapterId, Question } from "./types";
import { CHAPTER_IDS } from "./types";
import type { QuestProgressData } from "./progress";
import { chapterCompletion, phasePercent } from "./progress";

export interface TopicPerformance {
  topic: string;
  levelId: string;
  chapter: ChapterId;
  title: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

function collectQuestionStats(
  progress: QuestProgressData
): Record<string, { attempts: number; correct: number }> {
  const aggregate: Record<string, { attempts: number; correct: number }> = {};
  const add = (questionId: string, attempts: number, correct: number) => {
    const current = aggregate[questionId] ?? { attempts: 0, correct: 0 };
    current.attempts += attempts;
    current.correct += correct;
    aggregate[questionId] = current;
  };
  for (const record of Object.values(progress.levels)) {
    for (const [questionId, stat] of Object.entries(record.questionStats)) {
      add(questionId, stat.attempts, stat.correct);
    }
  }
  for (const record of Object.values(progress.bosses)) {
    for (const [questionId, stat] of Object.entries(record.questionStats)) {
      add(questionId, stat.attempts, stat.correct);
    }
  }
  return aggregate;
}

export function topicPerformance(progress: QuestProgressData): TopicPerformance[] {
  const stats = collectQuestionStats(progress);
  const byTopic = new Map<string, TopicPerformance>();
  for (const [questionId, stat] of Object.entries(stats)) {
    const question = QUESTIONS_BY_ID[questionId];
    if (!question) continue;
    const level = LEVELS_BY_ID[question.levelId];
    const topic = question.topic;
    const current = byTopic.get(topic) ?? {
      topic,
      levelId: question.levelId,
      chapter: question.chapter,
      title: level?.title ?? question.levelId,
      attempts: 0,
      correct: 0,
      accuracy: 0,
    };
    current.attempts += stat.attempts;
    current.correct += stat.correct;
    byTopic.set(topic, current);
  }
  return [...byTopic.values()]
    .map((topic) => ({
      ...topic,
      accuracy: topic.attempts > 0 ? Math.round((topic.correct / topic.attempts) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || a.topic.localeCompare(b.topic));
}

export function chapterAccuracy(
  progress: QuestProgressData
): Record<ChapterId, { attempts: number; correct: number; accuracy: number }> {
  const result = Object.fromEntries(
    CHAPTER_IDS.map((id) => [id, { attempts: 0, correct: 0, accuracy: 0 }])
  ) as Record<ChapterId, { attempts: number; correct: number; accuracy: number }>;
  const stats = collectQuestionStats(progress);
  for (const [questionId, stat] of Object.entries(stats)) {
    const question = QUESTIONS_BY_ID[questionId];
    if (!question) continue;
    result[question.chapter].attempts += stat.attempts;
    result[question.chapter].correct += stat.correct;
  }
  for (const chapterId of CHAPTER_IDS) {
    const entry = result[chapterId];
    entry.accuracy = entry.attempts > 0 ? Math.round((entry.correct / entry.attempts) * 100) : 0;
  }
  return result;
}

export function weakTopics(
  progress: QuestProgressData,
  threshold = 70,
  minAttempts = 3
): TopicPerformance[] {
  return topicPerformance(progress).filter(
    (topic) => topic.attempts >= minAttempts && topic.accuracy < threshold
  );
}

export function recommendedRevisionLevels(progress: QuestProgressData): string[] {
  const weak = weakTopics(progress).map((topic) => topic.levelId);
  const unique: string[] = [];
  for (const levelId of weak) {
    if (LEVELS_BY_ID[levelId] && !unique.includes(levelId)) unique.push(levelId);
  }
  for (const levelId of unique) {
    const level = LEVELS_BY_ID[levelId];
    for (const revision of level.revision) {
      if (LEVELS_BY_ID[revision] && !unique.includes(revision)) unique.push(revision);
    }
  }
  if (unique.length === 0) {
    // Fall back to levels with the weakest exam scores.
    return LEVELS.filter((level) => {
      const record = progress.levels[level.id];
      return record && record.exam.attempts > 0 && record.exam.bestPercent < 85;
    })
      .sort((a, b) => {
        const aRecord = progress.levels[a.id];
        const bRecord = progress.levels[b.id];
        return (aRecord?.exam.bestPercent ?? 0) - (bRecord?.exam.bestPercent ?? 0);
      })
      .slice(0, 3)
      .map((level) => level.id);
  }
  return unique.slice(0, 5);
}

export interface ChapterAnalytics {
  chapterId: ChapterId;
  completion: number;
  levelsDone: number;
  totalLevels: number;
  bossPassed: boolean;
  accuracy: number;
  attempts: number;
}

export function chapterAnalytics(progress: QuestProgressData): ChapterAnalytics[] {
  const accuracy = chapterAccuracy(progress);
  return CHAPTER_IDS.map((chapterId) => {
    const completion = chapterCompletion(progress, chapterId);
    return {
      chapterId,
      completion: completion.percent,
      levelsDone: completion.levelsDone,
      totalLevels: completion.totalLevels,
      bossPassed: completion.bossPassed,
      accuracy: accuracy[chapterId].accuracy,
      attempts: accuracy[chapterId].attempts,
    };
  });
}

export function levelExamPercent(progress: QuestProgressData, levelId: string): number {
  const record = progress.levels[levelId];
  return record ? record.exam.bestPercent : 0;
}

export function phaseReport(
  progress: QuestProgressData,
  levelId: string
): { practice: number; challenge: number; exam: number; stars: number } {
  const record = progress.levels[levelId];
  if (!record) return { practice: 0, challenge: 0, exam: 0, stars: 0 };
  return {
    practice: phasePercent(record.practice),
    challenge: phasePercent(record.challenge),
    exam: record.exam.bestPercent,
    stars: record.stars,
  };
}

export function wrongQuestionsFromAttempt(
  questionIds: string[],
  responses: Record<string, unknown>
): Question[] {
  void responses;
  return questionIds
    .map((id) => QUESTIONS_BY_ID[id])
    .filter((question): question is Question => Boolean(question));
}

export function allBossCount(): number {
  return BOSSES.length;
}
