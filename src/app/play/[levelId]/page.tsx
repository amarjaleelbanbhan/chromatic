"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlgorithmPlayback,
  InteractiveMatrix,
  Ledger,
  Playfield,
  supportsInteractiveMatrix,
  supportsPlayback,
  ToolTray,
} from "@/components/graph";
import { VariantNotes } from "@/components/graph/VariantNotes";
import { Icon } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { ControlTutorial } from "@/components/layout/ControlTutorial";
import { Button, Panel, StarRow } from "@/components/ui";
import { DISCOVERIES } from "@/content/discoveries";
import { WORLDS } from "@/content/worlds";
import { MOTION } from "@/lib/design/tokens";
import type { VertexId } from "@/lib/graph";
import { getLevel, getNextLevelInWorld, validateLevelAnswer } from "@/lib/levels";
import { MECHANICS, type MechanicAction, type MechanicState } from "@/lib/mechanics";
import { useProgressStore } from "@/lib/progress/store";

type Phase = "play" | "discovery" | "challenge" | "reward";

export default function PlayLevelPage() {
  const params = useParams<{ levelId: string }>();
  const router = useRouter();
  const level = getLevel(params?.levelId ?? "");

  const { settings, updateSettings, recordLevelSolve, recordMistake } = useProgressStore();

  if (!level) {
    notFound();
  }

  return (
    <AppShell activeWorld={level.world}>
      <PlaySession
        key={level.id}
        levelId={level.id}
        showGlyphs={settings.colorBlindGlyphs}
        reducedMotion={settings.reducedMotion}
        tutorialOpen={!settings.tutorialDismissed}
        onDismissTutorial={() => updateSettings({ tutorialDismissed: true })}
        onMistake={() => recordMistake(level.id)}
        onComplete={(moves, hintsUsed, challengeSolved) =>
          recordLevelSolve({
            levelId: level.id,
            world: level.world,
            discoveryId: level.discoveryId,
            moves,
            par: level.par,
            hintsUsed,
            challengeSolved,
          })
        }
        onNavigate={(href) => router.push(href)}
      />
    </AppShell>
  );
}

interface PlaySessionProps {
  levelId: string;
  showGlyphs: boolean;
  reducedMotion: boolean;
  tutorialOpen: boolean;
  onDismissTutorial: () => void;
  onMistake: () => void;
  onComplete: (
    moves: number,
    hintsUsed: number,
    challengeSolved: boolean
  ) => { newlyRestoredWorld: string | null };
  onNavigate: (href: string) => void;
}

function PlaySession({
  levelId,
  showGlyphs,
  reducedMotion,
  tutorialOpen,
  onDismissTutorial,
  onMistake,
  onComplete,
  onNavigate,
}: PlaySessionProps) {
  const level = getLevel(levelId)!;
  const handler = MECHANICS[level.mechanic];
  const discovery = DISCOVERIES[level.discoveryId];
  const nextLevel = getNextLevelInWorld(level);

  const [phase, setPhase] = useState<Phase>("play");
  const activeVariant = useMemo(
    () =>
      phase === "challenge"
        ? level.challenge
        : { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
    [level, phase]
  );

  const [history, setHistory] = useState<MechanicState[]>(() => [
    handler.createInitialState(level.graph, level.params),
  ]);
  const [cursor, setCursor] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [mainMoves, setMainMoves] = useState(0);
  const [showResidual, setShowResidual] = useState(
    level.id === "blue-2" || level.id === "blue-3"
  );
  const [playbackVerts, setPlaybackVerts] = useState<VertexId[]>([]);
  const [playbackEdges, setPlaybackEdges] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    valid: boolean;
    message: string;
    highlightVertices?: string[];
    highlightEdges?: string[];
  } | null>(null);
  const [restoredBanner, setRestoredBanner] = useState<string | null>(null);

  const currentState = history[cursor];
  const isChallenge = phase === "challenge";
  // Challenges may change the rule (path vs cycle, bridge vs articulation,
  // target size, preferences, …). They use their own briefing and hints when
  // provided; main-level hints are never shown against a different graph.
  const activeMission = isChallenge ? activeVariant.mission ?? level.mission : level.mission;
  const activeHints = isChallenge ? activeVariant.hints ?? [] : level.hints;
  const isFlowLevel = activeVariant.params.validationKind === "assign-flow";
  const hasPlayback = supportsPlayback(activeVariant.params);
  const hasMatrix = supportsInteractiveMatrix(activeVariant.params);

  const handlePlaybackHighlight = useCallback((verts: VertexId[], edges: string[]) => {
    setPlaybackVerts(verts);
    setPlaybackEdges(edges);
  }, []);

  const handleAction = useCallback(
    (action: MechanicAction) => {
      const next = handler.applyAction(currentState, action, activeVariant.params);
      if (next === currentState) return;

      // Continuous inputs (typing a number, dragging a vertex) replace the
      // current snapshot instead of appending one entry per keystroke/pixel.
      if (action.type === "set-number" || action.type === "drag-vertex") {
        const replaced = history.slice(0, cursor + 1);
        replaced[replaced.length - 1] = next;
        setHistory(replaced);
        setCursor(replaced.length - 1);
        setFeedback(null);
        return;
      }

      const truncated = history.slice(0, cursor + 1);
      setHistory([...truncated, next]);
      setCursor(truncated.length);
      setFeedback(null);
    },
    [activeVariant.params, currentState, cursor, handler, history]
  );

  const handleUndo = useCallback(() => {
    if (cursor > 0) {
      setCursor((c) => c - 1);
      setFeedback(null);
    }
  }, [cursor]);

  const handleRedo = useCallback(() => {
    if (cursor < history.length - 1) {
      setCursor((c) => c + 1);
      setFeedback(null);
    }
  }, [cursor, history.length]);

  const handleReset = useCallback(() => {
    const fresh = handler.createInitialState(activeVariant.graph, activeVariant.params);
    setHistory([fresh]);
    setCursor(0);
    setFeedback(null);
  }, [activeVariant.graph, activeVariant.params, handler]);

  function handleSubmit() {
    const submission = handler.toSubmission(currentState);
    const res = validateLevelAnswer(level.mechanic, activeVariant, submission);
    setFeedback(res);

    if (!res.valid) {
      onMistake();
    }
    if (res.valid) {
      if (phase === "play") {
        setMainMoves(currentState.moves);
        onComplete(currentState.moves, hintsShown, false);
        setPhase("discovery");
      } else if (phase === "challenge") {
        const { newlyRestoredWorld } = onComplete(mainMoves || currentState.moves, hintsShown, true);
        if (newlyRestoredWorld) {
          setRestoredBanner(newlyRestoredWorld);
        }
        setPhase("reward");
      }
    }
  }

  function startChallenge() {
    const fresh = handler.createInitialState(level.challenge.graph, level.challenge.params);
    setHistory([fresh]);
    setCursor(0);
    setFeedback(null);
    setPlaybackVerts([]);
    setPlaybackEdges([]);
    setPhase("challenge");
  }

  const earnedStars = 1 + (hintsShown === 0 ? 1 : 0) + (mainMoves <= level.par ? 1 : 0);

  return (
    <div className="space-y-4">
      <ControlTutorial open={tutorialOpen} onDismiss={onDismissTutorial} />

      {/* Top mission bar */}
      <Panel elevation={1} className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
              <Link href={`/world/${level.world}`} className="underline hover:text-text-primary">
                {WORLDS[level.world].name}
              </Link>
              <span>/</span>
              <span>
                {level.id} {phase === "challenge" ? "(Challenge)" : ""}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-text-primary">
              {level.title}
            </h1>
            <p className="max-w-[60ch] text-base text-text-primary">
              {activeMission}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isFlowLevel && (
              <Button
                variant={showResidual ? "primary" : "secondary"}
                size="sm"
                onClick={() => setShowResidual((v) => !v)}
              >
                <span>{showResidual ? "Hide Residual Graph" : "Show Residual Graph"}</span>
              </Button>
            )}

            <div className="rounded-md border-3 border-outline bg-surface-0 px-3 py-1.5 font-mono text-xs">
              <span className="text-text-muted">Moves </span>
              <span className="font-bold text-text-primary">{currentState.moves}</span>
              <span className="text-text-muted"> / par {level.par}</span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              disabled={hintsShown >= activeHints.length}
              title={
                activeHints.length === 0 ? "No hints for this challenge variant" : undefined
              }
              onClick={() => setHintsShown((h) => Math.min(activeHints.length, h + 1))}
            >
              <Icon name="hint" size={18} />
              <span>
                {activeHints.length === 0
                  ? "Hint (n/a)"
                  : `Hint (${hintsShown}/${activeHints.length})`}
              </span>
            </Button>
          </div>
        </div>

        {isFlowLevel && showResidual && (
          <div className="mt-3 flex flex-wrap gap-4 rounded-sm border-2 border-outline bg-surface-0 px-3 py-2 font-mono text-xs text-text-muted">
            <span>
              <strong className="text-world-green">Solid +N</strong>: spare forward residual capacity
            </span>
            <span>
              <strong className="text-world-yellow">Dashed undo N</strong>: reverse back edge (cancels earlier flow)
            </span>
          </div>
        )}

        {hintsShown > 0 && (
          <div className="mt-3 space-y-1.5 rounded-md border-3 border-outline bg-surface-0 p-3 text-sm">
            {activeHints.slice(0, hintsShown).map((hint, idx) => (
              <p key={idx} className="max-w-[60ch] text-text-primary">
                <span className="mr-2 font-mono text-xs font-bold text-accent">
                  Hint {idx + 1}:
                </span>
                {hint}
              </p>
            ))}
          </div>
        )}

        <VariantNotes params={activeVariant.params} />
      </Panel>

      {/* Main layout: Playfield + ToolTray left/center, Ledger + Playback/Matrix right */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <Playfield
            state={currentState}
            params={activeVariant.params}
            showGlyphs={showGlyphs}
            showResidual={showResidual}
            highlightVertices={feedback?.valid === false ? feedback.highlightVertices : []}
            highlightEdges={feedback?.valid === false ? feedback.highlightEdges : []}
            playbackVertices={playbackVerts}
            playbackEdges={playbackEdges}
            onAction={handleAction}
            onUndo={handleUndo}
          />
          <ToolTray
            handler={handler}
            state={currentState}
            params={activeVariant.params}
            canUndo={cursor > 0}
            canRedo={cursor < history.length - 1}
            onAction={handleAction}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onReset={handleReset}
          />
        </div>

        <div className="space-y-4 lg:col-span-4">
          {hasPlayback && (
            <AlgorithmPlayback
              key={`pb-${phase}`}
              graph={activeVariant.graph}
              params={activeVariant.params}
              reducedMotion={reducedMotion}
              onHighlight={handlePlaybackHighlight}
            />
          )}

          {hasMatrix && (
            <InteractiveMatrix
              key={`mx-${phase}`}
              graph={activeVariant.graph}
              params={activeVariant.params}
              onHighlight={handlePlaybackHighlight}
            />
          )}

          <Ledger
            key={`ledger-${phase}`}
            state={currentState}
            params={activeVariant.params}
            feedback={feedback}
            onAction={handleAction}
            onSubmit={handleSubmit}
          />
        </div>
      </div>

      {/* Discovery Card slide-up panel */}
      <AnimatePresence>
        {phase === "discovery" && discovery && (
          <motion.div
            initial={reducedMotion ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION.revealMs / 1000, ease: [...MOTION.easingTuple] }}
            className="fixed inset-x-0 bottom-0 z-40 max-h-[85vh] overflow-y-auto p-4"
          >
            <Panel elevation={2} className="mx-auto max-w-2xl space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-accent">
                  Discovery #{discovery.number}
                </span>
                <span className="font-mono text-xs text-text-muted">Solved in {mainMoves} moves</span>
              </div>

              <h2 className="font-display text-2xl font-extrabold text-text-primary">
                {discovery.name}
              </h2>

              <p className="max-w-[60ch] text-base text-text-primary">{discovery.plain}</p>

              <div className="rounded-sm border-3 border-outline bg-surface-0 p-3 font-mono text-xs text-text-primary">
                {discovery.formal}
              </div>

              <p className="max-w-[60ch] text-sm text-text-muted">
                <strong className="text-text-primary">Why it holds: </strong>
                {discovery.why}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="primary" size="md" onClick={startChallenge}>
                  <Icon name="step" size={18} fillColor="var(--accent-text)" />
                  <span>Start Challenge Variant</span>
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => onNavigate(`/world/${level.world}`)}
                >
                  <span>Back to World Overview</span>
                </Button>
              </div>
            </Panel>
          </motion.div>
        )}

        {phase === "reward" && (
          <motion.div
            initial={reducedMotion ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION.revealMs / 1000, ease: [...MOTION.easingTuple] }}
            className="fixed inset-x-0 bottom-0 z-40 max-h-[85vh] overflow-y-auto p-4"
          >
            <Panel elevation={2} className="mx-auto max-w-xl space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon name="trophy" size={24} />
                  <h2 className="font-display text-2xl font-extrabold text-text-primary">
                    Level Complete
                  </h2>
                </div>
                <StarRow stars={earnedStars} size={24} />
              </div>

              {restoredBanner && (
                <div className="rounded-md border-3 border-outline bg-accent p-3 font-bold text-accent-text">
                  World color restored: {restoredBanner.toUpperCase()} is now active across the map.
                </div>
              )}

              <ul className="space-y-1 font-mono text-xs text-text-muted">
                <li>Solved puzzle and challenge: 1 star</li>
                <li>No hints used ({hintsShown} used): {hintsShown === 0 ? "1 star" : "0 stars"}</li>
                <li>
                  Within par ({mainMoves} / {level.par} moves):{" "}
                  {mainMoves <= level.par ? "1 star" : "0 stars"}
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                {nextLevel ? (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => onNavigate(`/play/${nextLevel.id}`)}
                  >
                    <Icon name="play" size={18} fillColor="var(--accent-text)" />
                    <span>Next: {nextLevel.title}</span>
                  </Button>
                ) : (
                  <Button variant="primary" size="md" onClick={() => onNavigate("/")}>
                    <span>Return to World Graph</span>
                  </Button>
                )}
                <Button variant="secondary" size="md" onClick={() => onNavigate(`/world/${level.world}`)}>
                  <span>World Overview</span>
                </Button>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
