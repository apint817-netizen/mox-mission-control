import { createContext, useContext } from 'react';
import type { MissionId, MissionState } from '../engine/types';
import type { EngineAction } from '../engine/reducer';

export type MissionsStateMap = Record<MissionId, MissionState>;

export interface MissionContextValue {
  states: MissionsStateMap;
  dispatch: (missionId: MissionId, action: EngineAction) => void;
  resetMission: (missionId: MissionId) => void;
}

export const MissionContext = createContext<MissionContextValue | null>(null);

export function useMissionContext(): MissionContextValue {
  const ctx = useContext(MissionContext);
  if (!ctx) {
    throw new Error('useMissionContext must be used inside MissionProvider');
  }
  return ctx;
}
