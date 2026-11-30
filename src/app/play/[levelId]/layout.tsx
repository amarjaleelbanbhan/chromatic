import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { GAME_NAME } from "@/lib/design/tokens";
import { ALL_LEVELS, getLevel } from "@/lib/levels";

interface PlayLayoutProps {
  children: ReactNode;
  params: Promise<{ levelId: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_LEVELS.map((level) => ({ levelId: level.id }));
}

export async function generateMetadata({ params }: PlayLayoutProps): Promise<Metadata> {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) return { title: `Level not found — ${GAME_NAME}` };
  return {
    title: `${level.title} (${level.id}) — ${GAME_NAME}`,
    description: level.mission,
  };
}

export default async function PlayLevelLayout({ children, params }: PlayLayoutProps) {
  const { levelId } = await params;
  // Returning the real 404 status requires a server boundary; the interactive
  // page itself is a client component.
  if (!getLevel(levelId)) notFound();
  return children;
}
