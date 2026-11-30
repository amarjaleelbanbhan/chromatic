import {
  INITIAL_PROGRESS_DATA,
  PROGRESS_SCHEMA_VERSION,
  validateImportedProgress,
  type ProgressStateData,
} from "./schema";

export function migrateProgressState(persisted: unknown, version: number): ProgressStateData {
  if (!persisted || typeof persisted !== "object") {
    return { ...INITIAL_PROGRESS_DATA };
  }

  const data = persisted as Record<string, unknown>;

  // Version 0 -> Version 1 migration (adds challengeCompleted and colorBlindGlyphs defaults)
  if (version < 1) {
    const candidate = {
      ...INITIAL_PROGRESS_DATA,
      ...data,
      version: PROGRESS_SCHEMA_VERSION,
    };
    const validated = validateImportedProgress(candidate);
    return validated.ok ? validated.data : { ...INITIAL_PROGRESS_DATA };
  }

  const validated = validateImportedProgress({ ...data, version: PROGRESS_SCHEMA_VERSION });
  return validated.ok ? validated.data : { ...INITIAL_PROGRESS_DATA };
}
