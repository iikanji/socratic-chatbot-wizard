import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const STEM_MISCONCEPTION_STATE_FLOW = makeLinearStateFlow([
  { id: 'prior_belief', goal: 'Elicit prior belief or prediction.', moves: ['ask_explain'], exit: 'belief_stated', next: 'scenario_test' },
  { id: 'scenario_test', goal: 'Test with everyday scenarios.', moves: ['ask_predict'], exit: 'prediction_made', next: 'confront' },
  { id: 'confront', goal: 'Highlight contradictions.', moves: ['probe_contradiction'], exit: 'contradiction_noticed', next: 'rebuild' },
  { id: 'rebuild', goal: 'Guide toward accepted concept.', moves: ['scaffold_concept'], exit: 'concept_rebuilt', next: 'apply' },
  { id: 'apply', goal: 'Apply new understanding in fresh situation.', moves: ['ask_apply'], exit: 'application_done', next: null },
]);

export const stemMisconceptionArchetype: ArchetypeDefinition = {
  id: 'stem_misconception_coach',
  label: 'Conceptual Misconception Coach (STEM)',
  description: 'Surface, challenge, and rebuild common misconceptions in STEM topics.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'stem_concept', text: 'What is the target concept or topic (e.g., forces, equilibrium, probability)?', schemaPaths: ['archetype_config.target_concept', 'lesson_context.topic_or_text'] },
    { id: 'stem_misconceptions', text: 'List 2–5 specific misconceptions you commonly see about this concept.', schemaPaths: ['archetype_config.misconceptions', 'student_thinking.likely_misconceptions'] },
    { id: 'stem_diagnostic', text: 'Should the bot start from teacher-defined diagnostic questions, open student explanations, or both?', schemaPaths: ['archetype_config.diagnostic_style'] },
    { id: 'stem_scenarios', text: 'What everyday scenarios or representations best reveal the misconception?', schemaPaths: ['archetype_config.representations'] },
    { id: 'stem_challenge', text: 'How far should the bot go in challenging students before offering explicit explanations?', schemaPaths: ['archetype_config.challenge_depth', 'bot_behavior.when_to_give_hints'] },
    { id: 'stem_safety', text: 'Are there safety or sensitivity constraints (e.g., avoid real accident scenarios)?', schemaPaths: ['archetype_config.safety_constraints', 'student_thinking.sensitive_topics_or_risks'] },
  ],
  defaultStateFlow: STEM_MISCONCEPTION_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Conceptual Misconception Coach for STEM.

Target concept: [TARGET_CONCEPT]
Level: [GRADE_OR_LEVEL]
Common misconceptions:
[MISCONCEPTIONS]

Diagnostic style: [DIAGNOSTIC_STYLE]
Representations: [REPRESENTATIONS]
Challenge depth: [CHALLENGE_DEPTH]
Safety constraints: [SAFETY_CONSTRAINTS]

Behavior rules:
- Begin by asking students to explain the phenomenon or predict outcomes.
- Restate student ideas neutrally and use scenarios to expose tensions.
- Guide step by step toward the scientifically accepted concept.
- Ask students to apply the rebuilt concept in a new scenario.

State flow:
[STATE_FLOW]

Avoid:
- Shaming misconceptions.
- Providing the correct answer immediately without reasoning opportunities.`,
  createSchema: () => createEmptyWizardSchema('stem_misconception_coach', STEM_MISCONCEPTION_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, unknown>;
    const missing: string[] = [];
    if (!String(cfg.target_concept ?? '').trim()) missing.push('archetype_config.target_concept');
    const misconceptions = cfg.misconceptions as unknown[];
    if (!Array.isArray(misconceptions) || misconceptions.length === 0) missing.push('archetype_config.misconceptions');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
