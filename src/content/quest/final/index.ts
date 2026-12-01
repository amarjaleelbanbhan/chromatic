import type { FinalExamSpec, Question } from "@/lib/quest/types";
import { BOSS_4 } from "@/content/quest/chapter4/boss4";
import { BOSS_5 } from "@/content/quest/chapter5";
import { BOSS_6 } from "@/content/quest/chapter6";
import { BOSS_7 } from "@/content/quest/chapter7";

/**
 * Dedicated final-examination questions. These are authored separately from the
 * chapter banks so that the final examination mixes multi-chapter problems with
 * the hardest boss questions. The runtime builder in `src/lib/quest/exam.ts`
 * combines this pool with the four boss pools, filters by difficulty and picks a
 * chapter-balanced random sample for each mode.
 */
const DEDICATED: Question[] = [];

export const FINAL_EXAM: FinalExamSpec = {
  title: "The University Final Examination",
  brief:
    "Four chapters, one paper. The final examination samples from every chapter, mixes numerical calculations with theorem applications and proof, and reports chapter-by-chapter performance when you submit.",
  pool: DEDICATED,
  modes: [
    {
      id: "practice",
      title: "Mode A — Practice Exam",
      description:
        "Unlimited time, progressive hints and full worked solutions immediately after each question. Use this to diagnose gaps without examination pressure.",
      durationMin: null,
      questionCount: 20,
      hints: true,
      immediateFeedback: true,
      passPercent: 60,
      difficulties: ["easy", "intermediate", "advanced", "expert"],
      multiTopic: false,
    },
    {
      id: "mock",
      title: "Mode B — Mock Final",
      description:
        "Realistic examination conditions: a fixed 120-minute paper, no hints, no answer reveal until you submit. Marks, chapter breakdown and a performance report are shown at the end.",
      durationMin: 120,
      questionCount: 25,
      hints: false,
      immediateFeedback: false,
      passPercent: 70,
      difficulties: ["easy", "intermediate", "advanced", "expert"],
      multiTopic: false,
    },
    {
      id: "nightmare",
      title: "Mode C — Nightmare Mode",
      description:
        "Advanced and expert problems only, including multi-topic questions that combine colouring, matchings, Hamiltonian/Eulerian arguments and digraph reasoning. 90 minutes, no hints.",
      durationMin: 90,
      questionCount: 18,
      hints: false,
      immediateFeedback: false,
      passPercent: 60,
      difficulties: ["advanced", "expert"],
      multiTopic: true,
    },
  ],
};

export const BOSS_POOL: Question[] = [
  ...BOSS_4.questions,
  ...BOSS_5.questions,
  ...BOSS_6.questions,
  ...BOSS_7.questions,
];
