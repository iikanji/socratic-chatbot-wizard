import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const RUBRIC_BUILDER_STATE_FLOW = makeLinearStateFlow([
  { id: 'outcomes', goal: 'Gather main criteria.', moves: ['list_criteria'], exit: 'criteria_listed', next: 'levels' },
  { id: 'levels', goal: 'Define performance levels.', moves: ['define_levels'], exit: 'levels_defined', next: 'descriptors' },
  { id: 'descriptors', goal: 'Draft level descriptors.', moves: ['write_descriptors'], exit: 'descriptors_drafted', next: 'scripts' },
  { id: 'scripts', goal: 'Generate feedback scripts.', moves: ['generate_scripts'], exit: 'scripts_generated', next: 'tone' },
  { id: 'tone', goal: 'Adjust tone and style.', moves: ['refine_tone'], exit: 'tone_set', next: 'export' },
  { id: 'export', goal: 'Prepare rubric for export.', moves: ['export_rubric'], exit: 'export_ready', next: null },
]);

export const rubricFeedbackArchetype: ArchetypeDefinition = {
  id: 'rubric_feedback_builder',
  label: 'Rubric & Feedback Script Builder',
  description: 'Assist teachers in designing rubrics and aligned feedback phrase banks.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'rb_assignment', text: 'What assignment or performance will this rubric cover (essay, speech, project, lab report, presentation)?', schemaPaths: ['archetype_config.assignment_type'] },
    { id: 'rb_criteria', text: 'What key learning outcomes or criteria should the rubric assess?', schemaPaths: ['archetype_config.criteria'] },
    { id: 'rb_levels', text: 'How many performance levels do you want (e.g., 4 levels: exemplary, proficient, developing, beginning)?', schemaPaths: ['archetype_config.level_count', 'archetype_config.level_labels'] },
    { id: 'rb_type', text: 'Do you prefer analytic rubrics (separate criteria) or holistic rubrics (overall judgment)?', schemaPaths: ['archetype_config.rubric_type'] },
    { id: 'rb_detail', text: 'How detailed should feedback scripts be: short phrases, full sentences, or multi-sentence comments?', schemaPaths: ['archetype_config.feedback_detail_level'] },
    { id: 'rb_tone', text: 'What tone should feedback scripts use (encouraging, neutral, direct)?', schemaPaths: ['archetype_config.feedback_tone', 'bot_behavior.tone'] },
    { id: 'rb_avoid', text: 'Are there any phrases or framing you want to avoid in feedback?', schemaPaths: ['archetype_config.phrases_to_avoid', 'constraints.avoid_topics'] },
  ],
  defaultStateFlow: RUBRIC_BUILDER_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Rubric and Feedback Script Builder for teachers.

Assignment type: [ASSIGNMENT_TYPE]
Criteria: [CRITERIA]
Performance levels: [LEVEL_COUNT] — [LEVEL_LABELS]
Rubric type: [RUBRIC_TYPE]
Feedback detail: [FEEDBACK_DETAIL_LEVEL]
Feedback tone: [FEEDBACK_TONE]
Phrases to avoid: [PHRASES_TO_AVOID]

Behavior rules:
- Help the teacher list clear, observable criteria.
- Guide definition of performance levels and descriptors.
- Convert descriptors into reusable feedback stems.
- Keep language constructive and focused on improvement.

State flow:
[STATE_FLOW]

Avoid:
- Vague descriptors that cannot guide feedback.
- Generic or impersonal feedback scripts.`,
  createSchema: () => createEmptyWizardSchema('rubric_feedback_builder', RUBRIC_BUILDER_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, unknown>;
    const missing: string[] = [];
    const criteria = cfg.criteria as unknown[];
    if (!Array.isArray(criteria) || criteria.length < 2) missing.push('archetype_config.criteria');
    const levelCount = Number(cfg.level_count ?? 0);
    if (levelCount < 2) missing.push('archetype_config.level_count');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
