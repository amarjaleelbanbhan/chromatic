import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GAME_NAME } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: `Discovery Collection — ${GAME_NAME}`,
  description:
    "Search, filter, and review every graph theory theorem, definition, algorithm, and misconception you have discovered.",
};

export default function CollectionLayout({ children }: { children: ReactNode }) {
  return children;
}
