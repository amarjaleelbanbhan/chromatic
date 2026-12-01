import type { Question } from "./types";

export type StudentResponse =
  | { kind: "option"; optionId: string }
  | { kind: "options"; optionIds: string[] }
  | { kind: "numeric"; value: number | null }
  | { kind: "text"; value: string }
  | { kind: "boolean"; value: boolean }
  | { kind: "proof"; selfScore: number };

export interface GradeResult {
  correct: boolean;
  awarded: number;
  marks: number;
  expectedDisplay: string;
  selectedDisplay: string;
  /** Proof questions are rubric-graded; the UI must show the rubric. */
  proofNeedsReview: boolean;
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[–—−]/g, "-")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function optionText(question: Question, optionId: string): string {
  const option = question.options?.find((candidate) => candidate.id === optionId);
  return option ? option.text : optionId;
}

export function correctOptionIds(question: Question): string[] {
  if (Array.isArray(question.answer)) return question.answer;
  if (typeof question.answer === "string" && question.options?.some((o) => o.id === question.answer)) {
    return [question.answer];
  }
  return [];
}

export function expectedDisplay(question: Question): string {
  switch (question.type) {
    case "mcq":
      return optionText(question, String(question.answer));
    case "multi":
      return (Array.isArray(question.answer) ? question.answer : [])
        .map((id) => optionText(question, id))
        .join("; ");
    case "numeric":
      return String(question.answer);
    case "short":
      return String(question.answer);
    case "truefalse":
      return question.answer ? "True" : "False";
    case "proof":
      return "Rubric-based evaluation (see model solution and rubric)";
  }
}

export function selectedDisplay(question: Question, response: StudentResponse): string {
  switch (response.kind) {
    case "option":
      return optionText(question, response.optionId);
    case "options":
      return response.optionIds.map((id) => optionText(question, id)).join("; ") || "No answer";
    case "numeric":
      return response.value === null ? "No answer" : String(response.value);
    case "text":
      return response.value.trim() === "" ? "No answer" : response.value;
    case "boolean":
      return response.value ? "True" : "False";
    case "proof":
      return `Self-assessed score: ${response.selfScore}/${question.marks}`;
  }
}

export function isResponseEmpty(response: StudentResponse): boolean {
  switch (response.kind) {
    case "option":
      return response.optionId.trim() === "";
    case "options":
      return response.optionIds.length === 0;
    case "numeric":
      return response.value === null || Number.isNaN(response.value);
    case "text":
      return response.value.trim() === "";
    case "boolean":
      return false;
    case "proof":
      return false;
  }
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

/**
 * Grade one response. Marking is deliberately strict and explainable:
 * - MCQ / multi / true-false are all-or-nothing.
 * - Numeric answers require exact integer equality (the curriculum only uses
 *   integer answers); a tiny tolerance guards against floating-point parsing.
 * - Short answers are normalised and checked against the canonical answer plus
 *   every accepted variant.
 * - Proof answers expose a rubric; `selfScore` is clamped to the available
 *   marks and flagged as rubric-based so the UI never pretends it is automatic.
 */
export function gradeQuestion(question: Question, response: StudentResponse): GradeResult {
  const marks = question.marks;
  const expected = expectedDisplay(question);
  const selected = selectedDisplay(question, response);

  if (question.type === "proof") {
    const selfScore =
      response.kind === "proof" ? Math.max(0, Math.min(marks, response.selfScore)) : 0;
    return {
      correct: selfScore >= 0.6 * marks,
      awarded: selfScore,
      marks,
      expectedDisplay: expected,
      selectedDisplay: selected,
      proofNeedsReview: true,
    };
  }

  let correct = false;

  if (question.type === "mcq") {
    correct = response.kind === "option" && response.optionId === String(question.answer);
  } else if (question.type === "multi") {
    correct =
      response.kind === "options" &&
      sameSet(response.optionIds, Array.isArray(question.answer) ? question.answer : []);
  } else if (question.type === "truefalse") {
    correct = response.kind === "boolean" && response.value === Boolean(question.answer);
  } else if (question.type === "numeric") {
    const expectedNumber = Number(question.answer);
    correct =
      response.kind === "numeric" &&
      response.value !== null &&
      Number.isFinite(response.value) &&
      Math.abs(response.value - expectedNumber) < 1e-9;
  } else {
    // short answer
    if (response.kind === "text") {
      const normalised = normalizeText(response.value);
      const accepted = [
        String(question.answer),
        ...(question.acceptableAnswers ?? []),
      ].map(normalizeText);
      correct = normalised.length > 0 && accepted.includes(normalised);
    }
  }

  return {
    correct,
    awarded: correct ? marks : 0,
    marks,
    expectedDisplay: expected,
    selectedDisplay: selected,
    proofNeedsReview: false,
  };
}

export interface AttemptScore {
  marks: number;
  total: number;
  percent: number;
  results: { questionId: string; grade: GradeResult }[];
}

export function scoreAttempt(
  questions: Question[],
  responses: Record<string, StudentResponse | undefined>
): AttemptScore {
  let marks = 0;
  let total = 0;
  const results: AttemptScore["results"] = [];
  for (const question of questions) {
    total += question.marks;
    const response = responses[question.id];
    const grade = response
      ? gradeQuestion(question, response)
      : {
          correct: false,
          awarded: 0,
          marks: question.marks,
          expectedDisplay: expectedDisplay(question),
          selectedDisplay: "No answer",
          proofNeedsReview: question.type === "proof",
        };
    marks += grade.awarded;
    results.push({ questionId: question.id, grade });
  }
  return {
    marks,
    total,
    percent: total > 0 ? Math.round((marks / total) * 100) : 0,
    results,
  };
}
