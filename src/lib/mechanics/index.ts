import type { MechanicId } from "@/lib/levels/types";
import { assignMechanic } from "./assign";
import { buildMechanic } from "./build";
import { compareMechanic } from "./compare";
import { embedMechanic } from "./embed";
import { orderMechanic } from "./order";
import { pickEdgesMechanic } from "./pick-edges";
import { predictMechanic } from "./predict";
import { selectCountMechanic } from "./select-count";
import { traceMechanic } from "./trace";
import { traverseMechanic } from "./traverse";
import type { MechanicHandler } from "./types";

export const MECHANICS: Record<MechanicId, MechanicHandler> = {
  build: buildMechanic,
  "select-count": selectCountMechanic,
  traverse: traverseMechanic,
  "pick-edges": pickEdgesMechanic,
  assign: assignMechanic,
  trace: traceMechanic,
  embed: embedMechanic,
  order: orderMechanic,
  predict: predictMechanic,
  compare: compareMechanic,
};

export * from "./types";
