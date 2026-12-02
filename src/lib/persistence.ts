import type { MissionDefinition, MissionId, MissionState } from '../engine/types';
import { createInitialMissionState } from '../engine/reducer';
import { validateStoredMissionState } from '../engine/validation';

const STORAGE_PREFIX = 'mox_mission_control_v1_';

function getStorageKey(missionId: MissionId): string {
  return `${STORAGE_PREFIX}${missionId}`;
}

export function loadMissionState(
  missionId: MissionId,
  definition: MissionDefinition,
): MissionState {
  const fallback = createInitialMissionState(missionId);
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const rawText = window.localStorage.getItem(getStorageKey(missionId));
    if (!rawText) return fallback;
    const parsed: unknown = JSON.parse(rawText);
    const validated = validateStoredMissionState(parsed, missionId, definition);
    if (!validated) {
      window.localStorage.removeItem(getStorageKey(missionId));
      return fallback;
    }
    return validated;
  } catch {
    return fallback;
  }
}

export function saveMissionState(state: MissionState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getStorageKey(state.missionId), JSON.stringify(state));
  } catch {
    // Graceful no-op when localStorage is blocked or quota is exceeded
  }
}

export function clearMissionState(missionId: MissionId): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(getStorageKey(missionId));
  } catch {
    // Graceful no-op
  }
}
