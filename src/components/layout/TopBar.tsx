"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon, LogoMark } from "@/components/icons";
import { Button, Dialog } from "@/components/ui";
import { GAME_NAME } from "@/lib/design/tokens";
import { useProgressStore } from "@/lib/progress/store";

export function TopBar() {
  const {
    restoredWorlds,
    settings,
    updateSettings,
    resetProgress,
    exportProgressJson,
    importProgressJson,
  } = useProgressStore();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const restoredCount = Object.values(restoredWorlds).filter(Boolean).length;

  function handleExport() {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chromatic-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const res = importProgressJson(text);
      setImportStatus(res.ok ? "Progress imported." : res.error);
    };
    reader.onerror = () => setImportStatus("Could not read the selected file.");
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <header className="border-b-3 border-outline bg-surface-1">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:gap-3"
        >
          <LogoMark restoredWorlds={restoredWorlds} size={32} />
          <span className="font-display text-lg font-bold tracking-tight text-text-primary sm:text-xl">
            {GAME_NAME}
          </span>
          <span className="hidden font-mono text-xs text-text-muted sm:inline">
            {restoredCount}/11 restored
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Link
            href="/playground"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border-3 border-outline bg-surface-2 px-3 py-1.5 text-sm font-bold text-text-primary shadow-hard-sm transition-transform duration-150 ease-chromatic hover:-translate-y-0.5 hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon name="addEdge" size={18} />
            <span className="hidden md:inline">Playground</span>
          </Link>

          <Link
            href="/lab"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border-3 border-outline bg-surface-2 px-3 py-1.5 text-sm font-bold text-text-primary shadow-hard-sm transition-transform duration-150 ease-chromatic hover:-translate-y-0.5 hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon name="play" size={18} />
            <span className="hidden md:inline">Lab</span>
          </Link>

          <Link
            href="/collection"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border-3 border-outline bg-surface-2 px-3 py-1.5 text-sm font-bold text-text-primary shadow-hard-sm transition-transform duration-150 ease-chromatic hover:-translate-y-0.5 hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon name="collection" size={18} />
            <span className="hidden sm:inline">Collection</span>
          </Link>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setImportStatus(null);
              setSettingsOpen(true);
            }}
            aria-label="Open settings"
          >
            <Icon name="settings" size={18} />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </nav>
      </div>

      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Settings & Backup">
        <div className="space-y-5">
          <div className="space-y-3">
            <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 rounded-md border-3 border-outline bg-surface-1 px-4 py-2">
              <div>
                <div className="font-bold text-text-primary">Color-blind glyph mode</div>
                <div className="text-sm text-text-muted">
                  Always show distinct geometric glyphs on colored vertices and states.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.colorBlindGlyphs}
                onChange={(e) => updateSettings({ colorBlindGlyphs: e.target.checked })}
                className="h-5 w-5 accent-accent"
              />
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 rounded-md border-3 border-outline bg-surface-1 px-4 py-2">
              <div>
                <div className="font-bold text-text-primary">Reduced motion</div>
                <div className="text-sm text-text-muted">
                  Replace pulses and radial transitions with instant state changes.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="h-5 w-5 accent-accent"
              />
            </label>
          </div>

          <div className="border-t-3 border-outline pt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                updateSettings({ tutorialDismissed: false });
                setSettingsOpen(false);
              }}
            >
              <span>Replay control tutorial</span>
            </Button>
          </div>

          <div className="border-t-3 border-outline pt-4">
            <div className="mb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
              Local progress backup
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Icon name="export" size={18} />
                <span>Export progress</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Icon name="import" size={18} />
                <span>Import progress</span>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {importStatus && (
              <p role="status" className="mt-2 font-mono text-xs text-text-primary">
                {importStatus}
              </p>
            )}
          </div>

          <div className="border-t-3 border-outline pt-4">
            {!confirmReset ? (
              <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
                <Icon name="delete" size={18} fillColor="var(--bone)" />
                <span>Reset progress</span>
              </Button>
            ) : (
              <div className="space-y-2 rounded-md border-3 border-outline bg-surface-0 p-3">
                <p className="text-sm text-text-primary">
                  Erase all stars, discoveries, and restored colors on this device?
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      resetProgress();
                      setConfirmReset(false);
                      setSettingsOpen(false);
                    }}
                  >
                    <span>Confirm reset</span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                    <span>Cancel</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </header>
  );
}
