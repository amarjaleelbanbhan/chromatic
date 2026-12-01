import type { Chapter } from "@/lib/quest/types";
import { BOSS_4 } from "./boss4";
import { LEVEL_4_1 } from "./level41";
import { LEVEL_4_2 } from "./level42";
import { LEVEL_4_3 } from "./level43";
import { LEVEL_4_4 } from "./level44";
import { LEVEL_4_5 } from "./level45";
import { LEVEL_4_6 } from "./level46";

export const CHAPTER_4: Chapter = {
  id: "ch4",
  number: 4,
  title: "Vertex-Colourings of Graphs",
  subtitle: "Maps, chromatic numbers, greedy colouring, Brooks' theorem, and scheduling",
  description:
    "Begin with the Four-Colour Problem and the geometry of planar maps, then build the theory of proper vertex-colouring: colour classes, chromatic number, the greedy first-fit algorithm, maximum-degree bounds and Brooks' Theorem. Finish by modelling real timetabling, register-allocation and frequency-assignment problems as graph colouring.",
  levels: [LEVEL_4_1, LEVEL_4_2, LEVEL_4_3, LEVEL_4_4, LEVEL_4_5, LEVEL_4_6],
  boss: BOSS_4,
};
