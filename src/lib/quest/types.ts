import type { Graph } from "@/lib/graph";
import type { MechanicId } from "@/lib/levels/types";

/**
 * The four chapters of the final-examination syllabus.
 *
 * Every question, level, theory section and boss belongs to exactly one
 * chapter. Chapter ids are stable and are used in the localStorage schema, so
 * they must never be renamed without a migration.
 */
export type ChapterId = "ch4" | "ch5" | "ch6" | "ch7";

export const CHAPTER_IDS: readonly ChapterId[] = ["ch4", "ch5", "ch6", "ch7"] as const;

export type Difficulty = "beginner" | "easy" | "intermediate" | "advanced" | "expert";

export const DIFFICULTY_ORDER: readonly Difficulty[] = [
  "beginner",
  "easy",
  "intermediate",
  "advanced",
  "expert",
] as const;

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  easy: "Easy",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

export type PhaseId = "learn" | "understand" | "practice" | "challenge" | "exam";

export const PHASE_ORDER: readonly PhaseId[] = [
  "learn",
  "understand",
  "practice",
  "challenge",
  "exam",
] as const;

export const PHASE_LABEL: Record<PhaseId, string> = {
  learn: "Learn",
  understand: "Understand",
  practice: "Practice",
  challenge: "Challenge",
  exam: "Examination",
};

/**
 * A section of the Learn phase. `body` is plain text (no markdown engine is
 * bundled); `formal` is rendered in a monospace statement block. Keep formal
 * statements theorem-accurate and cite the assumptions explicitly.
 */
export type TheoryKind =
  | "intuition"
  | "definition"
  | "theorem"
  | "proof"
  | "example"
  | "counterexample"
  | "algorithm"
  | "misconception"
  | "application"
  | "history"
  | "warning";

export interface TheorySection {
  id: string;
  kind: TheoryKind;
  title: string;
  body: string;
  formal?: string;
  formula?: string;
  bullets?: string[];
  /** Optional figure, e.g. the graph used in a worked example. */
  graph?: Graph;
  graphCaption?: string;
}

/** A quick conceptual check used in the Understand phase. */
export interface IdeaCheck {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
}

/**
 * An interactive graph task rendered with the shared graph engine. `params` and
 * `referenceSolution` must match the shapes understood by
 * `src/lib/levels/validators.ts`. Every reference solution is executed by the
 * test suite against the real validator.
 */
export interface LabTask {
  id: string;
  title: string;
  mission: string;
  mechanic: MechanicId;
  graph: Graph;
  params: Record<string, unknown>;
  referenceSolution: Record<string, unknown>;
  hints: [string, string, string];
  explanation: string;
  difficulty: Difficulty;
}

export type DemoSpec =
  | { kind: "coloring"; graph: Graph; caption?: string }
  | { kind: "greedy-coloring"; graph: Graph; orders: { label: string; order: string[] }[]; caption?: string }
  | { kind: "euler-tour"; graph: Graph; caption?: string }
  | { kind: "hamiltonian"; graph: Graph; caption?: string }
  | { kind: "matching"; graph: Graph; caption?: string }
  | { kind: "reachability"; graph: Graph; start: string; caption?: string }
  | { kind: "tournament"; graph: Graph; caption?: string };

export type QuestionType = "mcq" | "multi" | "numeric" | "short" | "truefalse" | "proof";

export type QuestionPhase = "practice" | "challenge" | "exam" | "boss" | "final";

export interface QuestionOption {
  id: string;
  text: string;
  /** Explanation shown when this specific option is selected and it is wrong. */
  whyWrong?: string;
}

/**
 * Machine-checkable mathematical claim attached to a question. The test suite
 * recomputes the claim with the independent graph library and fails the build
 * if the authored answer disagrees. Only use the kinds that can be recomputed
 * from the accompanying graph.
 */
export type Verification =
  | { kind: "chromatic"; expected: number }
  | { kind: "greedy-colors"; order: string[]; expected: number }
  | { kind: "euler"; circuit: boolean; path: boolean }
  | { kind: "hamiltonian"; cycle: boolean; path: boolean }
  | { kind: "matching-size"; expected: number }
  | { kind: "bipartite"; expected: boolean }
  | { kind: "degree"; vertex: string; expected: number }
  | { kind: "in-degree"; vertex: string; expected: number }
  | { kind: "out-degree"; vertex: string; expected: number }
  | { kind: "scc-count"; expected: number }
  | { kind: "tournament-path" };

export interface Question {
  /** Globally unique. Convention: `${levelId}-${phase}-${n}`, e.g. "4.1-p1". */
  id: string;
  /** Level id ("4.1") or "boss-4" / "final". */
  levelId: string;
  chapter: ChapterId;
  phase: QuestionPhase;
  /** Topic tag used by analytics; usually the level id, but may be finer. */
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  /** Optional figure. */
  graph?: Graph;
  graphCaption?: string;
  /** Optional table (adjacency matrix, score table, cost matrix, …). */
  table?: { caption?: string; headers: string[]; rows: string[][] };
  /** Required for mcq/multi/truefalse. */
  options?: QuestionOption[];
  /**
   * Canonical answer.
   * - mcq: option id
   * - multi: array of option ids
   * - numeric: number
   * - short: canonical string; `acceptableAnswers` holds variants
   * - truefalse: boolean
   * - proof: the string "rubric" (manual/self evaluation via proofRubric)
   */
  answer: number | string | string[] | boolean;
  acceptableAnswers?: string[];
  marks: number;
  hint: string;
  /** Full worked answer shown after submission. */
  solution: string;
  /** Ordered reasoning steps shown in the answer review. */
  reasoning: string[];
  /** Theorem / formula being applied. */
  theorem: string;
  commonMistake: string;
  /** Required for proof questions: rubric lines and mark weights. */
  proofRubric?: { criterion: string; marks: number }[];
  verify?: Verification;
}

export interface LevelExam {
  durationMin: number;
  passPercent: number;
  questions: Question[];
}

export interface Level {
  /** Syllabus number, e.g. "4.1". */
  id: string;
  chapter: ChapterId;
  /** 1-based position inside the chapter. */
  index: number;
  title: string;
  subtitle: string;
  objectives: string[];
  examWeight: "low" | "medium" | "high";
  theory: TheorySection[];
  understand: { checks: IdeaCheck[]; demo?: DemoSpec };
  labs: LabTask[];
  practice: Question[];
  challenge: Question[];
  exam: LevelExam;
  /** Levels to revise if this level is weak. */
  revision: string[];
}

export interface Boss {
  id: string;
  chapter: ChapterId;
  title: string;
  brief: string;
  durationMin: number;
  passPercent: number;
  questions: Question[];
}

export interface Chapter {
  id: ChapterId;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  levels: Level[];
  boss: Boss;
}

export type FinalExamModeId = "practice" | "mock" | "nightmare";

export interface FinalExamMode {
  id: FinalExamModeId;
  title: string;
  description: string;
  /** null means unlimited time. */
  durationMin: number | null;
  questionCount: number;
  hints: boolean;
  immediateFeedback: boolean;
  passPercent: number;
  /** Difficulty filter applied to the pool. */
  difficulties: Difficulty[];
  /** Multi-topic questions are strongly preferred in this mode. */
  multiTopic: boolean;
}

export interface FinalExamSpec {
  title: string;
  brief: string;
  modes: FinalExamMode[];
  /** Dedicated final-exam questions, mixed with boss questions at runtime. */
  pool: Question[];
}
