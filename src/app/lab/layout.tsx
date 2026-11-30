import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GAME_NAME } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: `Algorithm Laboratory — ${GAME_NAME}`,
  description:
    "Step through 15 pure graph algorithms, inspect complexity and assumptions, or compare two algorithms on the same graph.",
};

export default function LabLayout({ children }: { children: ReactNode }) {
  return children;
}
