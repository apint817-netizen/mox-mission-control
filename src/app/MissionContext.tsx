import React, { useCallback, useState } from 'react';
import type { MissionId } from '../engine/types';
import type { EngineAction } from '../engine/reducer';
import { createInitialMissionState, reduceMissionState } from '../engine/reducer';
import { MISSION_BY_ID } from '../data/missions';
import { clearMissionState, loadMissionState, saveMissionState } from '../lib/persistence';
import { MissionContext, type MissionsStateMap } from './useMissionContext';

function loadAllInitialStates(): MissionsStateMap {
  return {
    operations: loadMissionState('operations', MISSION_BY_ID.operations),
    scale: loadMissionState('scale', MISSION_BY_ID.scale),
    intelligence: loadMissionState('intelligence', MISSION_BY_ID.intelligence),
  };
}

export function MissionProvider({ children }: { children: React.ReactNode }) {
  const [states, setStates] = useState<MissionsStateMap>(() => loadAllInitialStates());

  const dispatch = useCallback((missionId: MissionId, action: EngineAction) => {
    setStates((prev) => {
      const current = prev[missionId];
      const definition = MISSION_BY_ID[missionId];
      const next = reduceMissionState(current, action, definition);
      saveMissionState(next);
      return {
        ...prev,
        [missionId]: next,
      };
    });
  }, []);

  const resetMission = useCallback((missionId: MissionId) => {
    clearMissionState(missionId);
    setStates((prev) => {
      const fresh = createInitialMissionState(missionId);
      saveMissionState(fresh);
      return {
        ...prev,
        [missionId]: fresh,
      };
    });
  }, []);

  return (
    <MissionContext.Provider value={{ states, dispatch, resetMission }}>
      {children}
    </MissionContext.Provider>
  );
}
