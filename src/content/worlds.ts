import type { WorldId } from "@/lib/design/tokens";

export interface WorldMeta {
  id: WorldId;
  name: string;
  subtitle: string;
  order: number;
  prerequisites: WorldId[];
  mapPosition: { x: number; y: number };
  levelIds: string[];
}

export const WORLDS: Record<WorldId, WorldMeta> = {
  red: {
    id: "red",
    name: "Red",
    subtitle: "Foundations",
    order: 1,
    prerequisites: [],
    mapPosition: { x: 90, y: 230 },
    levelIds: ["red-1", "red-2", "red-3", "red-4", "red-5", "red-6"],
  },
  orange: {
    id: "orange",
    name: "Orange",
    subtitle: "Explorer",
    order: 2,
    prerequisites: ["red"],
    mapPosition: { x: 190, y: 230 },
    levelIds: ["orange-1", "orange-2", "orange-3", "orange-4", "orange-5", "orange-6"],
  },
  yellow: {
    id: "yellow",
    name: "Yellow",
    subtitle: "Trees",
    order: 3,
    prerequisites: ["orange"],
    mapPosition: { x: 295, y: 150 },
    levelIds: ["yellow-1", "yellow-2", "yellow-3", "yellow-4", "yellow-5", "yellow-6"],
  },
  green: {
    id: "green",
    name: "Green",
    subtitle: "Pathfinder",
    order: 4,
    prerequisites: ["yellow"],
    mapPosition: { x: 400, y: 115 },
    levelIds: ["green-1", "green-2", "green-3", "green-4", "green-5", "green-6"],
  },
  blue: {
    id: "blue",
    name: "Blue",
    subtitle: "Flow",
    order: 5,
    prerequisites: ["green"],
    mapPosition: { x: 510, y: 115 },
    levelIds: ["blue-1", "blue-2", "blue-3", "blue-4", "blue-5", "blue-6"],
  },
  purple: {
    id: "purple",
    name: "Purple",
    subtitle: "Matching",
    order: 6,
    prerequisites: ["blue"],
    mapPosition: { x: 620, y: 115 },
    levelIds: ["purple-1", "purple-2", "purple-3", "purple-4", "purple-5", "purple-6"],
  },
  pink: {
    id: "pink",
    name: "Pink",
    subtitle: "Coloring",
    order: 7,
    prerequisites: ["purple"],
    mapPosition: { x: 725, y: 155 },
    levelIds: ["pink-1", "pink-2", "pink-3", "pink-4", "pink-5", "pink-6"],
  },
  brown: {
    id: "brown",
    name: "Brown",
    subtitle: "Circuits",
    order: 8,
    prerequisites: ["orange"],
    mapPosition: { x: 350, y: 325 },
    levelIds: ["brown-1", "brown-2", "brown-3", "brown-4", "brown-5", "brown-6"],
  },
  grey: {
    id: "grey",
    name: "Grey",
    subtitle: "Directed",
    order: 9,
    prerequisites: ["brown"],
    mapPosition: { x: 560, y: 325 },
    levelIds: ["grey-1", "grey-2", "grey-3", "grey-4", "grey-5", "grey-6"],
  },
  white: {
    id: "white",
    name: "White",
    subtitle: "Planar",
    order: 10,
    prerequisites: ["pink"],
    mapPosition: { x: 790, y: 235 },
    levelIds: ["white-1", "white-2", "white-3", "white-4", "white-5", "white-6"],
  },
  black: {
    id: "black",
    name: "Black",
    subtitle: "Hard Problems",
    order: 11,
    prerequisites: ["white", "grey"],
    mapPosition: { x: 890, y: 280 },
    levelIds: ["black-1", "black-2", "black-3", "black-4", "black-5", "black-6"],
  },
};

export const WORLD_UNLOCK_EDGES: readonly { from: WorldId; to: WorldId }[] = [
  { from: "red", to: "orange" },
  { from: "orange", to: "yellow" },
  { from: "orange", to: "brown" },
  { from: "yellow", to: "green" },
  { from: "green", to: "blue" },
  { from: "blue", to: "purple" },
  { from: "purple", to: "pink" },
  { from: "pink", to: "white" },
  { from: "brown", to: "grey" },
  { from: "white", to: "black" },
  { from: "grey", to: "black" },
] as const;

export function isWorldUnlocked(
  worldId: WorldId,
  restoredWorlds: Partial<Record<WorldId, boolean>>
): boolean {
  const prereqs = WORLDS[worldId].prerequisites;
  return prereqs.every((p) => Boolean(restoredWorlds[p]));
}

export function isLevelUnlocked(
  levelId: string,
  completedLevels: Record<string, boolean>,
  restoredWorlds: Partial<Record<WorldId, boolean>>
): boolean {
  const [worldKey, orderStr] = levelId.split("-") as [WorldId, string];
  const world = WORLDS[worldKey];
  if (!world) return false;
  if (!isWorldUnlocked(worldKey, restoredWorlds)) return false;
  const order = Number.parseInt(orderStr, 10);
  if (order <= 1) return true;
  const prevId = `${worldKey}-${order - 1}`;
  return Boolean(completedLevels[prevId]);
}
