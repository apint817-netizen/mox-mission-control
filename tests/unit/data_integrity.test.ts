import { describe, expect, it } from 'vitest';
import { MISSIONS, MISSION_BY_ID } from '../../src/data/missions';
import { EVIDENCE_BY_ID, EVIDENCE_REGISTER } from '../../src/data/evidence';
import { COMPETENCY_BY_ID } from '../../src/data/competencies';
import { STACK_ITEMS } from '../../src/data/stack';
import { WORKFLOW_STAGES } from '../../src/data/workflow';

describe('Data & Evidence Register integrity (Zero-Fake)', () => {
  it('contains 3 missions with 3 decision scenes x 3 options each (27 options, 81 combinations)', () => {
    expect(MISSIONS).toHaveLength(3);
    let totalOptions = 0;

    for (const mission of MISSIONS) {
      const decisionScenes = mission.scenes.filter((s) => s.id !== 'release');
      expect(decisionScenes).toHaveLength(3);
      for (const scene of decisionScenes) {
        expect(scene.options).toHaveLength(3);
        totalOptions += scene.options.length;
      }
    }
    expect(totalOptions).toBe(27);
  });

  it('references valid evidenceIds and competencyIds across missions, options, and risks', () => {
    for (const mission of MISSIONS) {
      expect(mission.competencyIds.length).toBeGreaterThanOrEqual(3);
      for (const compId of mission.competencyIds) {
        expect(COMPETENCY_BY_ID[compId]).toBeDefined();
      }
      for (const evId of mission.evidenceIds) {
        expect(EVIDENCE_BY_ID[evId]).toBeDefined();
        expect(EVIDENCE_BY_ID[evId]?.publicationApproved).toBe(true);
      }
      for (const scene of mission.scenes) {
        for (const opt of scene.options) {
          for (const compId of opt.competencyIds) {
            expect(COMPETENCY_BY_ID[compId]).toBeDefined();
          }
          for (const evId of opt.evidenceIds ?? []) {
            expect(EVIDENCE_BY_ID[evId]).toBeDefined();
          }
        }
      }
      for (const risk of mission.risks) {
        expect(risk.provenance).toBe('simulated');
        for (const evId of risk.evidenceIds) {
          expect(EVIDENCE_BY_ID[evId]).toBeDefined();
        }
      }
    }
  });

  it('keeps Hotel Control Center honestly marked not_verified and excluded from primary missions', () => {
    const hotel = EVIDENCE_REGISTER.find((e) => e.id === 'ev_hotel');
    expect(hotel).toBeDefined();
    expect(hotel?.verificationStatus).toBe('not_verified');
    for (const mission of MISSIONS) {
      expect(mission.evidenceIds).not.toContain('ev_hotel');
    }
  });

  it('covers mandatory Stack (used + intentionally omitted) and Workflow stages', () => {
    const omitted = STACK_ITEMS.filter((i) => i.status === 'intentionally_omitted');
    expect(omitted.length).toBeGreaterThanOrEqual(3);
    expect(WORKFLOW_STAGES.length).toBeGreaterThanOrEqual(3);
    expect(MISSION_BY_ID.intelligence.disclaimer).toContain('сценарной альтернативой');
  });
});
