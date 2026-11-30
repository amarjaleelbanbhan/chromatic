import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { WORLDS } from "@/content/worlds";
import { GAME_NAME, WORLD_ORDER, type WorldId } from "@/lib/design/tokens";

interface WorldLayoutProps {
  children: ReactNode;
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return WORLD_ORDER.map((id) => ({ id }));
}

function resolveWorld(id: string) {
  return WORLD_ORDER.includes(id as WorldId) ? WORLDS[id as WorldId] : undefined;
}

export async function generateMetadata({ params }: WorldLayoutProps): Promise<Metadata> {
  const { id } = await params;
  const world = resolveWorld(id);
  if (!world) return { title: `World not found — ${GAME_NAME}` };
  return {
    title: `${world.name}: ${world.subtitle} — ${GAME_NAME}`,
    description: `Six ${world.name} puzzles covering ${world.subtitle.toLowerCase()}.`,
  };
}

export default async function WorldLayout({ children, params }: WorldLayoutProps) {
  const { id } = await params;
  if (!resolveWorld(id)) notFound();
  return children;
}
