import type { MissionDefinition, MissionId } from '../../engine/types';
import { OPERATIONS_MISSION } from './operations';
import { SCALE_MISSION } from './scale';
import { INTELLIGENCE_MISSION } from './intelligence';

export const MISSIONS: MissionDefinition[] = [
  OPERATIONS_MISSION,
  SCALE_MISSION,
  INTELLIGENCE_MISSION,
];

export const MISSION_BY_ID: Record<MissionId, MissionDefinition> = {
  operations: OPERATIONS_MISSION,
  scale: SCALE_MISSION,
  intelligence: INTELLIGENCE_MISSION,
};

export function isMissionId(value: string | undefined): value is MissionId {
  return value === 'operations' || value === 'scale' || value === 'intelligence';
}
