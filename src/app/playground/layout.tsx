import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GAME_NAME } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: `Graph Playground — ${GAME_NAME}`,
  description:
    "Build directed or weighted graphs, inspect structural properties live, and export or import graph JSON.",
};

export default function PlaygroundLayout({ children }: { children: ReactNode }) {
  return children;
}
