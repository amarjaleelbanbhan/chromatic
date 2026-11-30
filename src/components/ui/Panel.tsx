import type { HTMLAttributes, ReactNode } from "react";

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  elevation?: 1 | 2 | 3;
  chamfered?: boolean;
}

export function Panel({
  children,
  elevation = 1,
  chamfered = true,
  className = "",
  ...rest
}: PanelProps) {
  const bg =
    elevation === 3
      ? "bg-surface-3"
      : elevation === 2
        ? "bg-surface-2"
        : "bg-surface-1";

  return (
    <div
      className={`border-3 border-outline ${bg} shadow-hard ${chamfered ? "chamfer-panel" : "rounded-md"} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
