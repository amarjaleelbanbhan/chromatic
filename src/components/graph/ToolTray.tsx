"use client";

import { Icon, type UiIconName } from "@/components/icons";
import { Button, Panel } from "@/components/ui";
import type { MechanicAction, MechanicHandler, MechanicState } from "@/lib/mechanics";

interface ToolTrayProps {
  handler: MechanicHandler;
  state: MechanicState;
  params: Record<string, unknown>;
  canUndo: boolean;
  canRedo: boolean;
  onAction: (action: MechanicAction) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

const SWATCHES = [
  { id: 0, label: "1", color: "#E0413A", text: "#0A0B10" },
  { id: 1, label: "2", color: "#F2C12E", text: "#0A0B10" },
  { id: 2, label: "3", color: "#33B06B", text: "#0A0B10" },
  { id: 3, label: "4", color: "#2365BA", text: "#F5F2EA" },
];

export function ToolTray({
  handler,
  state,
  params,
  canUndo,
  canRedo,
  onAction,
  onUndo,
  onRedo,
  onReset,
}: ToolTrayProps) {
  const paletteSize = Number(params.paletteSize ?? 0);
  // "Connect" is only meaningful where the level actually accepts graph edits
  // (select-components); read-only counting levels must not let the drawing
  // diverge from the fixed expected answer.
  const allowConnect =
    handler.id !== "select-count" ||
    (params.validationKind === "select-components" && params.requireCountOnly !== true) ||
    params.allowEdgeTool === true;
  const showEdgeTool = params.disableEdgeTool !== true && allowConnect;
  const tools = handler.tools.filter((tool) => showEdgeTool || tool.id !== "add-edge");

  return (
    <Panel elevation={1} className="flex flex-wrap items-center justify-between gap-3 p-3">
      <div className="flex flex-wrap items-center gap-2">
        {tools.length === 1 ? (
          // A single-tool mechanic already uses that mode; rendering a button
          // that dispatches an unhandled set-tool action looked broken.
          <div className="inline-flex min-h-[38px] items-center gap-2 rounded-md border-3 border-outline bg-surface-2 px-3 py-1.5 font-body text-sm font-bold text-text-primary">
            <Icon name={tools[0].icon as UiIconName} size={18} />
            <span>{tools[0].label}</span>
          </div>
        ) : (
          tools.map((tool) => (
            <Button
              key={tool.id}
              variant={state.activeTool === tool.id ? "primary" : "secondary"}
              size="sm"
              title={tool.label}
              onClick={() => onAction({ type: "set-tool", tool: tool.id })}
            >
              <Icon name={tool.icon as UiIconName} size={18} />
              <span>{tool.label}</span>
            </Button>
          ))
        )}

        {paletteSize > 0 && (
          <div className="flex items-center gap-1.5 pl-2" role="radiogroup" aria-label="Color palette">
            {SWATCHES.slice(0, paletteSize).map((sw) => (
              <button
                key={sw.id}
                type="button"
                role="radio"
                aria-checked={state.activeColor === sw.id}
                title={`Color ${sw.label}`}
                onClick={() => onAction({ type: "set-color", color: sw.id })}
                style={{ backgroundColor: sw.color, color: sw.text }}
                className={`min-h-[40px] min-w-[40px] rounded-md border-3 border-outline font-mono text-sm font-bold shadow-hard-sm transition-transform duration-150 ease-chromatic ${
                  state.activeColor === sw.id ? "-translate-y-1 ring-2 ring-text-primary" : ""
                }`}
              >
                {sw.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onUndo} disabled={!canUndo} title="Undo (Z)">
          <Icon name="undo" size={18} />
          <span className="hidden sm:inline">Undo</span>
        </Button>
        <Button variant="secondary" size="sm" onClick={onRedo} disabled={!canRedo} title="Redo">
          <Icon name="redo" size={18} />
          <span className="hidden sm:inline">Redo</span>
        </Button>
        <Button variant="secondary" size="sm" onClick={onReset} title="Reset level">
          <Icon name="reset" size={18} />
          <span className="hidden sm:inline">Reset</span>
        </Button>
      </div>
    </Panel>
  );
}
