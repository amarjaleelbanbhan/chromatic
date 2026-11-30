"use client";

import { useState } from "react";
import { Button, Dialog } from "@/components/ui";

interface ControlTutorialProps {
  open: boolean;
  onDismiss: () => void;
}

const STEPS = [
  {
    title: "1. Interact directly with the graph",
    body: "Tap vertices or edges on the playfield to select, connect, color, or trace paths. On embedding levels, drag vertices with mouse or touch. You can also use Arrow keys and Enter to navigate by keyboard.",
  },
  {
    title: "2. Use the bottom Tool Tray",
    body: "Switch tools (such as Add Edge, Delete, or color swatches) in the tray below the board. Undo (Z), Redo, and Reset are always available if you want to test an idea and backtrack.",
  },
  {
    title: "3. Watch the live Ledger",
    body: "The Ledger updates live with degrees, crossings, sequences, and algorithm tables as you act. Use it to spot patterns, enter answers when prompted, and tap Check Answer to verify.",
  },
  {
    title: "4. Hints, Discovery Cards, and Challenges",
    body: "Hints only appear when requested (using none earns the second star; solving within par earns the third). After solving, a Discovery Card names the rule you found, followed by a quick Challenge variant to complete the level.",
  },
];

export function ControlTutorial({ open, onDismiss }: ControlTutorialProps) {
  const [idx, setIdx] = useState(0);
  const current = STEPS[idx];

  function handleClose() {
    setIdx(0);
    onDismiss();
  }

  return (
    <Dialog open={open} onClose={handleClose} title="How to Play Controls">
      <div className="space-y-4">
        <div className="font-mono text-xs text-text-muted">
          Step {idx + 1} of {STEPS.length}
        </div>
        <h3 className="font-display text-lg font-bold text-text-primary">{current.title}</h3>
        <p className="max-w-[60ch] text-base text-text-muted">{current.body}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <span>Skip tutorial</span>
          </Button>
          <div className="flex gap-2">
            {idx > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setIdx((i) => i - 1)}>
                <span>Back</span>
              </Button>
            )}
            {idx < STEPS.length - 1 ? (
              <Button variant="primary" size="sm" onClick={() => setIdx((i) => i + 1)}>
                <span>Next</span>
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={handleClose}>
                <span>Start Playing</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
