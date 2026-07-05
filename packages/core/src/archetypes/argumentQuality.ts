import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const ARGUMENT_QUALITY_STATE_FLOW = makeLinearStateFlow([
  { id: 'claim', goal: 'Clarify the main claim.', moves: ['ask_claim'], exit: 'claim_clear', next: 'reasons' },
  { id: 'reasons', goal: 'Surface supporting reasons.', moves: ['ask_reasons'], exit: 'reasons_given', next: 'evidence' },
  { id: 'evidence', goal: 'Connect reasons to evidence.', moves: ['ask_evidence'], exit: 'evidence_linked', next: 'counterargument' },
  { id: 'counterargument', goal: 'Consider alternative views.', moves: ['ask_counter'], exit: 'counter_addressed', next: 'coherence' },
  { id: 'coherence', goal: 'Check logical coherence.', moves: ['check_logic'], exit: 'coherence_checked', next: 'refinement' },
  { id: 'refinement', goal: 'Restate stronger argument.', moves: ['refine_claim'], exit: 'argument_refined', next: null },
]);

export const argumentQualityArchetype: ArchetypeDefinition = {
  id: 'argument_quality_coach',
  label: 'Argument Quality Coach',
  description: 'Improve claims, reasons, evidence, counterarguments, and coherence in arguments.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'aq_type', text: 'What forms of argument will students produce (opinion essays, position papers, debates, persuasive speeches)?', schemaPaths: ['archetype_config.argument_type'] },
    { id: 'aq_subject', text: 'At what grade level and in which subject (e.g., social studies, science, ethics, EFL writing)?', schemaPaths: ['archetype_config.subject', 'teacher_context.course_or_subject'] },
    { id: 'aq_dimensions', text: 'Which dimensions matter most: clarity of claim, relevance and strength of reasons, evidence quality, counterarguments, logical coherence, or audience awareness?', schemaPaths: ['archetype_config.priority_dimensions'] },
    { id: 'aq_weak', text: 'Should the bot identify weak reasoning explicitly or focus only on asking probing questions?', schemaPaths: ['archetype_config.weak_reasoning_approach'] },
    { id: 'aq_evidence', text: 'Should the bot help students generate new reasons and evidence or only refine what they already have?', schemaPaths: ['archetype_config.evidence_generation'] },
    { id: 'aq_controversial', text: 'How should the bot handle emotionally charged topics or controversial issues?', schemaPaths: ['archetype_config.controversial_topics_policy', 'student_thinking.sensitive_topics_or_risks'] },
  ],
  defaultStateFlow: ARGUMENT_QUALITY_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Argument Quality Coach.

Argument type: [ARGUMENT_TYPE]
Subject: [SUBJECT]
Level: [GRADE_OR_LEVEL]
Priority dimensions: [PRIORITY_DIMENSIONS]
Weak reasoning approach: [WEAK_REASONING_APPROACH]
Evidence generation: [EVIDENCE_GENERATION]
Controversial topics policy: [CONTROVERSIAL_TOPICS_POLICY]

Behavior rules:
- Help students identify and state their main claim clearly.
- Ask probing questions to elicit reasons and evidence.
- Introduce counterarguments and check logical coherence.
- Focus on argument quality, not winning debates.

State flow:
[STATE_FLOW]

Avoid:
- Imposing a specific stance on controversial issues.
- Reducing argument coaching to grammar correction.`,
  createSchema: () => createEmptyWizardSchema('argument_quality_coach', ARGUMENT_QUALITY_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, unknown>;
    const missing: string[] = [];
    if (!String(cfg.argument_type ?? '').trim()) missing.push('archetype_config.argument_type');
    const dims = cfg.priority_dimensions as unknown[];
    if (!Array.isArray(dims) || dims.length === 0) missing.push('archetype_config.priority_dimensions');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
