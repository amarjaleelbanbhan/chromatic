"use client";

import {
  useEffect,
  useLayoutEffect,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import { buildWorldCssVariables, WORLD_PALETTE } from "@/lib/design/palette";
import { MOTION, type WorldId } from "@/lib/design/tokens";
import { useProgressStore } from "@/lib/progress/store";
import { TopBar } from "./TopBar";

// Persisted progress is rehydrated after hydration, before the first paint.
// useLayoutEffect is skipped during SSR to avoid React's server warning.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface AppShellProps {
  children: ReactNode;
  activeWorld?: WorldId;
}

export function AppShell({ children, activeWorld }: AppShellProps) {
  const { restoredWorlds, settings, lastRestoredWorld, clearLastRestoredWorld } = useProgressStore();
  const cssVars = buildWorldCssVariables(restoredWorlds, activeWorld);

  useIsomorphicLayoutEffect(() => {
    // The store is created with skipHydration so the first client render
    // matches the server HTML; load saved progress immediately afterwards.
    void useProgressStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!lastRestoredWorld) return;
    const timer = window.setTimeout(() => clearLastRestoredWorld(), 900);
    return () => window.clearTimeout(timer);
  }, [lastRestoredWorld, clearLastRestoredWorld]);

  return (
    <div
      style={cssVars as CSSProperties}
      data-reduced-motion={settings.reducedMotion ? "true" : "false"}
      className="min-h-screen bg-surface-0 font-body text-text-primary"
    >
      <TopBar />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>

      <AnimatePresence>
        {lastRestoredWorld && !settings.reducedMotion && (
          <motion.div
            key={lastRestoredWorld}
            initial={{ clipPath: "circle(0% at 50% 50%)", opacity: 0.7 }}
            animate={{ clipPath: "circle(150% at 50% 50%)", opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION.revealMs / 1000, ease: [...MOTION.easingTuple] }}
            style={{ backgroundColor: WORLD_PALETTE[lastRestoredWorld].base }}
            className="pointer-events-none fixed inset-0 z-40"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
