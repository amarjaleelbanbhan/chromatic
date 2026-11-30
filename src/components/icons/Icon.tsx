import type { SVGProps } from "react";
import type { WorldId } from "@/lib/design/tokens";

export type UiIconName =
  | "select"
  | "addVertex"
  | "addEdge"
  | "delete"
  | "undo"
  | "redo"
  | "hint"
  | "reset"
  | "step"
  | "play"
  | "pause"
  | "check"
  | "star"
  | "lock"
  | "trophy"
  | "collection"
  | "settings"
  | "queue"
  | "stack"
  | "menu"
  | "close"
  | "export"
  | "import";

export type IconName = UiIconName | `world-${WorldId}`;

export const ALL_ICON_NAMES: readonly IconName[] = [
  "world-red",
  "world-orange",
  "world-yellow",
  "world-green",
  "world-blue",
  "world-purple",
  "world-pink",
  "world-brown",
  "world-grey",
  "world-white",
  "world-black",
  "select",
  "addVertex",
  "addEdge",
  "delete",
  "undo",
  "redo",
  "hint",
  "reset",
  "step",
  "play",
  "pause",
  "check",
  "star",
  "lock",
  "trophy",
  "collection",
  "settings",
  "queue",
  "stack",
  "menu",
  "close",
  "export",
  "import",
] as const;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  fillColor?: string;
  strokeColor?: string;
}

export function Icon({
  name,
  size = 20,
  fillColor = "var(--accent)",
  strokeColor = "var(--outline)",
  className = "",
  ...rest
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {renderGlyph(name, fillColor)}
    </svg>
  );
}

function renderGlyph(name: IconName, fill: string) {
  switch (name) {
    // 11 World Icons built from graph primitives
    case "world-red":
      return (
        <>
          <line x1="6" y1="18" x2="18" y2="6" />
          <circle cx="6" cy="18" r="3.5" fill={fill} />
          <circle cx="18" cy="6" r="3.5" fill={fill} />
        </>
      );
    case "world-orange":
      return (
        <>
          <path d="M5 12h14M12 5v14" />
          <circle cx="12" cy="12" r="3.5" fill={fill} />
          <circle cx="5" cy="12" r="2" fill={fill} />
          <circle cx="19" cy="12" r="2" fill={fill} />
          <circle cx="12" cy="5" r="2" fill={fill} />
          <circle cx="12" cy="19" r="2" fill={fill} />
        </>
      );
    case "world-yellow":
      return (
        <>
          <path d="M12 5v7m0 0l-6 6m6-6l6 6" />
          <circle cx="12" cy="5" r="3" fill={fill} />
          <circle cx="6" cy="18" r="2.5" fill={fill} />
          <circle cx="18" cy="18" r="2.5" fill={fill} />
        </>
      );
    case "world-green":
      return (
        <>
          <path d="M5 18L11 9l8-3" />
          <circle cx="5" cy="18" r="2.5" fill={fill} />
          <circle cx="11" cy="9" r="2.5" fill={fill} />
          <circle cx="19" cy="6" r="3" fill={fill} />
        </>
      );
    case "world-blue":
      return (
        <>
          <path d="M4 12h14m-4-4l4 4-4 4" />
          <circle cx="5" cy="12" r="3" fill={fill} />
          <circle cx="19" cy="12" r="2.5" fill={fill} />
        </>
      );
    case "world-purple":
      return (
        <>
          <line x1="6" y1="7" x2="18" y2="7" />
          <line x1="6" y1="17" x2="18" y2="17" />
          <circle cx="6" cy="7" r="2.8" fill={fill} />
          <circle cx="18" cy="7" r="2.8" fill={fill} />
          <circle cx="6" cy="17" r="2.8" fill={fill} />
          <circle cx="18" cy="17" r="2.8" fill={fill} />
        </>
      );
    case "world-pink":
      return (
        <>
          <polygon points="12,4 20,19 4,19" fill="none" />
          <circle cx="12" cy="5" r="3" fill={fill} />
          <circle cx="5" cy="18" r="2.5" fill="var(--surface-2)" />
          <circle cx="19" cy="18" r="2.5" fill={fill} />
        </>
      );
    case "world-brown":
      return (
        <>
          <path d="M4 12a4 4 0 1 1 8 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0a4 4 0 1 1-8 0" />
          <circle cx="12" cy="12" r="2.8" fill={fill} />
        </>
      );
    case "world-grey":
      return (
        <>
          <path d="M5 17L17 7m-6-1h7v7" />
          <circle cx="5" cy="17" r="3" fill={fill} />
        </>
      );
    case "world-white":
      return (
        <>
          <polygon points="12,4 20,12 12,20 4,12" fill={fill} />
          <line x1="12" y1="4" x2="12" y2="20" />
        </>
      );
    case "world-black":
      return (
        <>
          <polygon points="12,3 20,9 17,19 7,19 4,9" fill={fill} />
          <line x1="12" y1="3" x2="17" y2="19" />
          <line x1="12" y1="3" x2="7" y2="19" />
        </>
      );

    // 23 Required UI Icons
    case "select":
      return <polygon points="5,3 19,12 12,14 9,20" fill={fill} />;
    case "addVertex":
      return (
        <>
          <circle cx="11" cy="13" r="6" fill={fill} />
          <path d="M18 4v6M15 7h6" />
        </>
      );
    case "addEdge":
      return (
        <>
          <line x1="6" y1="18" x2="18" y2="6" />
          <circle cx="6" cy="18" r="3" fill={fill} />
          <circle cx="18" cy="6" r="3" fill={fill} />
          <path d="M16 15v5M13.5 17.5h5" />
        </>
      );
    case "delete":
      return (
        <>
          <rect x="6" y="7" width="12" height="13" fill={fill} />
          <path d="M4 7h16M9 4h6M10 11v5M14 11v5" />
        </>
      );
    case "undo":
      return (
        <>
          <path d="M8 7H4v4" />
          <path d="M4 11a8 8 0 1 1 3 6.5" />
          <circle cx="17" cy="14" r="2.2" fill={fill} />
        </>
      );
    case "redo":
      return (
        <>
          <path d="M16 7h4v4" />
          <path d="M20 11a8 8 0 1 0-3 6.5" />
          <circle cx="7" cy="14" r="2.2" fill={fill} />
        </>
      );
    case "hint":
      return (
        <>
          <circle cx="12" cy="10" r="5.5" fill={fill} />
          <path d="M9.5 16h5M10 19.5h4" />
        </>
      );
    case "reset":
      return (
        <>
          <path d="M4 12a8 8 0 1 1 2.3 5.6" />
          <path d="M4 17v-5h5" />
          <circle cx="12" cy="12" r="2.5" fill={fill} />
        </>
      );
    case "step":
      return (
        <>
          <polygon points="5,6 15,12 5,18" fill={fill} />
          <line x1="18" y1="6" x2="18" y2="18" />
        </>
      );
    case "play":
      return <polygon points="6,5 20,12 6,19" fill={fill} />;
    case "pause":
      return (
        <>
          <rect x="6" y="5" width="4" height="14" fill={fill} />
          <rect x="14" y="5" width="4" height="14" fill={fill} />
        </>
      );
    case "check":
      return (
        <>
          <circle cx="12" cy="12" r="8" fill={fill} />
          <path d="M8.5 12.5l2.5 2.5 4.8-5.5" />
        </>
      );
    case "star":
      return (
        <polygon
          points="12,3 14.9,9 21.5,9.8 16.6,14.3 17.9,20.8 12,17.5 6.1,20.8 7.4,14.3 2.5,9.8 9.1,9"
          fill={fill}
        />
      );
    case "lock":
      return (
        <>
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          <rect x="5" y="11" width="14" height="9" fill={fill} />
        </>
      );
    case "trophy":
      return (
        <>
          <path d="M7 5h10v5a5 5 0 0 1-10 0V5z" fill={fill} />
          <path d="M7 7H4v2a3 3 0 0 0 3 3M17 7h3v2a3 3 0 0 1-3 3M12 15v4M8 19h8" />
        </>
      );
    case "collection":
      return (
        <>
          <rect x="4" y="4" width="6.5" height="6.5" fill={fill} />
          <rect x="13.5" y="4" width="6.5" height="6.5" fill="var(--surface-2)" />
          <rect x="4" y="13.5" width="6.5" height="6.5" fill="var(--surface-2)" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" fill={fill} />
        </>
      );
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="4" fill={fill} />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        </>
      );
    case "queue":
      return (
        <>
          <rect x="4" y="8" width="4" height="8" fill={fill} />
          <rect x="10" y="8" width="4" height="8" fill={fill} />
          <rect x="16" y="8" width="4" height="8" fill="var(--surface-2)" />
        </>
      );
    case "stack":
      return (
        <>
          <rect x="5" y="5" width="14" height="4" fill={fill} />
          <rect x="5" y="10.5" width="14" height="4" fill="var(--surface-2)" />
          <rect x="5" y="16" width="14" height="4" fill={fill} />
        </>
      );
    case "menu":
      return (
        <>
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="7" cy="7" r="1.5" fill={fill} />
        </>
      );
    case "close":
      return (
        <>
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </>
      );
    case "export":
      return (
        <>
          <path d="M12 15V4m0 0l-4 4m4-4l4 4" />
          <path d="M5 14v5h14v-5" fill={fill} />
        </>
      );
    case "import":
      return (
        <>
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" />
          <path d="M5 15v4h14v-4" fill={fill} />
        </>
      );
  }
}
