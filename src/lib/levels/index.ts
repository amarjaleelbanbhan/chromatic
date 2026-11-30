import type { WorldId } from "@/lib/design/tokens";
import type { Level } from "./types";
import { BLACK_LEVELS } from "./worlds/black";
import { BLUE_LEVELS } from "./worlds/blue";
import { BROWN_LEVELS } from "./worlds/brown";
import { GREEN_LEVELS } from "./worlds/green";
import { GREY_LEVELS } from "./worlds/grey";
import { ORANGE_LEVELS } from "./worlds/orange";
import { PINK_LEVELS } from "./worlds/pink";
import { PURPLE_LEVELS } from "./worlds/purple";
import { RED_LEVELS } from "./worlds/red";
import { WHITE_LEVELS } from "./worlds/white";
import { YELLOW_LEVELS } from "./worlds/yellow";

export const LEVELS_BY_WORLD: Record<WorldId, Level[]> = {
  red: RED_LEVELS,
  orange: ORANGE_LEVELS,
  yellow: YELLOW_LEVELS,
  green: GREEN_LEVELS,
  blue: BLUE_LEVELS,
  purple: PURPLE_LEVELS,
  pink: PINK_LEVELS,
  brown: BROWN_LEVELS,
  grey: GREY_LEVELS,
  white: WHITE_LEVELS,
  black: BLACK_LEVELS,
};

export const ALL_LEVELS: Level[] = [
  ...RED_LEVELS,
  ...ORANGE_LEVELS,
  ...YELLOW_LEVELS,
  ...GREEN_LEVELS,
  ...BLUE_LEVELS,
  ...PURPLE_LEVELS,
  ...PINK_LEVELS,
  ...BROWN_LEVELS,
  ...GREY_LEVELS,
  ...WHITE_LEVELS,
  ...BLACK_LEVELS,
];

export const LEVELS_BY_ID: Record<string, Level> = Object.fromEntries(
  ALL_LEVELS.map((lvl) => [lvl.id, lvl])
);

export function getLevel(id: string): Level | undefined {
  return LEVELS_BY_ID[id];
}

export function getNextLevelInWorld(level: Level): Level | undefined {
  const list = LEVELS_BY_WORLD[level.world];
  return list.find((l) => l.order === level.order + 1);
}

export * from "./types";
export * from "./validators";
