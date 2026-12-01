import type { ChapterId, Question } from "./types";
import { CHAPTER_IDS } from "./types";
import {
  expectedDisplay,
  scoreAttempt,
  selectedDisplay,
  type StudentResponse,
} from "./grading";

export interface QuestionResult {
  question: Question;
  response: StudentResponse | undefined;
  awarded: number;
  marks: number;
  correct: boolean;
  expectedDisplay: string;
  selectedDisplay: string;
}

export interface AttemptSummary {
  marks: number;
  total: number;
  percent: number;
  chapterMarks: Record<ChapterId, { marks: number; total: number }>;
  topicMarks: Record<string, { marks: number; total: number }>;
  wrongQuestionIds: string[];
  questionResults: QuestionResult[];
}

export function summarizeAttempt(
  questions: Question[],
  responses: Record<string, StudentResponse | undefined>
): AttemptSummary {
  const score = scoreAttempt(questions, responses);
  const chapterMarks = Object.fromEntries(
    CHAPTER_IDS.map((id) => [id, { marks: 0, total: 0 }])
  ) as Record<ChapterId, { marks: number; total: number }>;
  const topicMarks: Record<string, { marks: number; total: number }> = {};
  const wrongQuestionIds: string[] = [];
  const questionResults: QuestionResult[] = [];

  for (const question of questions) {
    const grade = score.results.find((result) => result.questionId === question.id)?.grade;
    const awarded = grade?.awarded ?? 0;
    chapterMarks[question.chapter].marks += awarded;
    chapterMarks[question.chapter].total += question.marks;
    const topic = topicMarks[question.topic] ?? { marks: 0, total: 0 };
    topic.marks += awarded;
    topic.total += question.marks;
    topicMarks[question.topic] = topic;
    if (awarded < question.marks) wrongQuestionIds.push(question.id);
    const response = responses[question.id];
    questionResults.push({
      question,
      response,
      awarded,
      marks: question.marks,
      correct: Boolean(grade?.correct),
      expectedDisplay: expectedDisplay(question),
      selectedDisplay: response ? selectedDisplay(question, response) : "No answer",
    });
  }

  return {
    marks: score.marks,
    total: score.total,
    percent: score.percent,
    chapterMarks,
    topicMarks,
    wrongQuestionIds,
    questionResults,
  };
}

export function percentFor(marks: number, total: number): number {
  return total > 0 ? Math.round((marks / total) * 100) : 0;
}
