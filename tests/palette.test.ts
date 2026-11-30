import { describe, expect, it } from "vitest";
import { contrastRatio, meetsWcagAA } from "@/lib/design/contrast";
import { WORLD_PALETTE } from "@/lib/design/palette";
import { SURFACES, WORLD_ORDER } from "@/lib/design/tokens";

describe("design system WCAG AA contrast", () => {
  for (const worldId of WORLD_ORDER) {
    it(`world "${worldId}" text-on-color meets WCAG AA (>= 4.5:1)`, () => {
      const tokens = WORLD_PALETTE[worldId];
      const ratio = contrastRatio(tokens.textOnColor, tokens.base);
      expect(
        meetsWcagAA(tokens.textOnColor, tokens.base, false),
        `World ${worldId}: ${tokens.textOnColor} on ${tokens.base} has ratio ${ratio.toFixed(2)} (< 4.5)`
      ).toBe(true);
    });
  }

  it("base surfaces and text meet WCAG AA", () => {
    expect(meetsWcagAA(SURFACES.textPrimary, SURFACES.surface0)).toBe(true);
    expect(meetsWcagAA(SURFACES.textPrimary, SURFACES.surface1)).toBe(true);
    expect(meetsWcagAA(SURFACES.textPrimary, SURFACES.surface2)).toBe(true);
    expect(meetsWcagAA(SURFACES.textMuted, SURFACES.surface0)).toBe(true);
    expect(meetsWcagAA(SURFACES.textMuted, SURFACES.surface1)).toBe(true);
  });
});
