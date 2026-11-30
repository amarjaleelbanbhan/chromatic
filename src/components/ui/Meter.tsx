interface MeterProps {
  value: number;
  max: number;
  label?: string;
}

export function Meter({ value, max, label }: MeterProps) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between font-mono text-xs text-text-muted">
          <span>{label}</span>
          <span>
            {value} / {max}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? "Progress"}
        className="h-3.5 w-full overflow-hidden rounded-sm border-3 border-outline bg-surface-0"
      >
        <div
          className="h-full bg-accent transition-all duration-200 ease-chromatic"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
