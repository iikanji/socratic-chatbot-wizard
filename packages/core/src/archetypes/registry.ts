import type { ArchetypeId } from '../types.js';
import type { ArchetypeDefinition } from './types.js';
import { generalSocraticArchetype } from './generalSocratic.js';
import { speechPlanningArchetype } from './speechPlanning.js';
import { speechRevisionArchetype } from './speechRevision.js';
import { testRevisionArchetype } from './testRevision.js';
import { closeReadingArchetype } from './closeReading.js';
import { stemMisconceptionArchetype } from './stemMisconception.js';
import { essayPlanningArchetype } from './essayPlanning.js';
import { argumentQualityArchetype } from './argumentQuality.js';
import { rubricFeedbackArchetype } from './rubricFeedback.js';

export const ARCHETYPE_REGISTRY: Record<ArchetypeId, ArchetypeDefinition> = {
  general_socratic: generalSocraticArchetype,
  speech_planning_coach: speechPlanningArchetype,
  speech_revision_coach: speechRevisionArchetype,
  test_revision_coach: testRevisionArchetype,
  close_reading_coach: closeReadingArchetype,
  stem_misconception_coach: stemMisconceptionArchetype,
  essay_planning_coach: essayPlanningArchetype,
  argument_quality_coach: argumentQualityArchetype,
  rubric_feedback_builder: rubricFeedbackArchetype,
};

export const ARCHETYPE_LIST = Object.values(ARCHETYPE_REGISTRY);

export function getArchetype(id: ArchetypeId): ArchetypeDefinition {
  return ARCHETYPE_REGISTRY[id];
}

/** Archetype-specific questions only — baseline metadata is collected on a single setup card. */
export function getIntakeQuestions(archetype: ArchetypeDefinition) {
  return [...archetype.archetypeQuestions];
}
