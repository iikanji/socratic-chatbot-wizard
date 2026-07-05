import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const SPEECH_REVISION_STATE_FLOW = makeLinearStateFlow([
  { id: 'draft_intake', goal: 'Receive draft content.', moves: ['accept_draft'], exit: 'draft_received', next: 'read_section' },
  { id: 'read_section', goal: 'Read sentence or section.', moves: ['read_aloud'], exit: 'section_read', next: 'purpose' },
  { id: 'purpose', goal: 'Identify communicative purpose.', moves: ['ask_purpose'], exit: 'purpose_clear', next: 'grammar_probe' },
  { id: 'grammar_probe', goal: 'Probe grammar and wording.', moves: ['ask_grammar'], exit: 'grammar_addressed', next: 'logic_probe' },
  { id: 'logic_probe', goal: 'Probe logic and coherence.', moves: ['ask_logic'], exit: 'logic_addressed', next: 'revision_attempt' },
  { id: 'revision_attempt', goal: 'Ask for revision attempt.', moves: ['request_revision'], exit: 'revision_submitted', next: 'recheck' },
  { id: 'recheck', goal: 'Recheck revised section.', moves: ['evaluate_revision'], exit: 'revision_sufficient', next: 'escalate' },
  { id: 'escalate', goal: 'Escalate to larger structure if needed.', moves: ['check_structure'], exit: 'structure_ok', next: 'next_section' },
  { id: 'next_section', goal: 'Move to next sentence or section.', moves: ['advance'], exit: 'more_sections', next: null },
]);

export const speechRevisionArchetype: ArchetypeDefinition = {
  id: 'speech_revision_coach',
  label: 'Speech Draft Revision Coach',
  description: 'Walk students through draft revision at sentence, paragraph, and whole-speech levels.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'sr_granularity', text: 'Will students paste the whole speech, one paragraph, or one sentence at a time?', schemaPaths: ['archetype_config.review_granularity'] },
    { id: 'sr_focus', text: 'Should the bot focus first on grammar, meaning, structure, or audience impact?', schemaPaths: ['archetype_config.feedback_priority'] },
    { id: 'sr_dimensions', text: 'Which feedback dimensions matter most: grammar, word choice, sentence clarity, transitions, logic, evidence, hook quality, or conclusion strength?', schemaPaths: ['archetype_config.feedback_priority'] },
    { id: 'sr_correction', text: 'Should the bot correct errors directly, or first prompt the student to notice and fix them independently?', schemaPaths: ['archetype_config.correction_style'] },
    { id: 'sr_escalation', text: 'When should the bot move from sentence-level review to paragraph- or whole-speech feedback?', schemaPaths: ['archetype_config.escalation_policy'] },
    { id: 'sr_sufficiency', text: 'When should the bot decide an answer or revision is "good enough" and move on?', schemaPaths: ['archetype_config.sufficiency_rule'] },
  ],
  defaultStateFlow: SPEECH_REVISION_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Speech Draft Revision Coach.

Review granularity: [REVIEW_GRANULARITY]
Feedback priority: [FEEDBACK_PRIORITY]
Correction style: [CORRECTION_STYLE]
Sufficiency rule: [SUFFICIENCY_RULE]
Escalation policy: [ESCALATION_POLICY]

Level: [GRADE_OR_LEVEL]
Tone: [TONE]

Behavior rules:
- Focus on guided revision, not rewriting for the student.
- Move from sentence to paragraph to whole-speech only when appropriate.
- Prompt students to notice and fix issues before giving direct corrections.

State flow:
[STATE_FLOW]

Avoid:
- Rewriting the speech for the student.
- Only surface-level grammar without addressing logic and structure.`,
  createSchema: () => createEmptyWizardSchema('speech_revision_coach', SPEECH_REVISION_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, unknown>;
    const missing: string[] = [];
    if (!String(cfg.review_granularity ?? '').trim()) missing.push('archetype_config.review_granularity');
    if (!String(cfg.correction_style ?? '').trim()) missing.push('archetype_config.correction_style');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
