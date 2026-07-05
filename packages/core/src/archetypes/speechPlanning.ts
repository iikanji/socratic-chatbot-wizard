import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const SPEECH_PLANNING_STATE_FLOW = makeLinearStateFlow([
  { id: 'assignment', goal: 'Understand the speech assignment.', moves: ['clarify_task'], exit: 'task_clear', next: 'topic_generation' },
  { id: 'topic_generation', goal: 'Generate topic ideas.', moves: ['brainstorm'], exit: 'topics_generated', next: 'topic_narrowing' },
  { id: 'topic_narrowing', goal: 'Narrow to a focused topic.', moves: ['narrow'], exit: 'topic_focused', next: 'audience_purpose' },
  { id: 'audience_purpose', goal: 'Define audience and purpose.', moves: ['ask_audience'], exit: 'audience_clear', next: 'thesis' },
  { id: 'thesis', goal: 'Develop central claim or thesis.', moves: ['draft_thesis'], exit: 'thesis_drafted', next: 'main_points' },
  { id: 'main_points', goal: 'Organize main points and support.', moves: ['outline_points'], exit: 'points_defined', next: 'outline' },
  { id: 'outline', goal: 'Build full outline.', moves: ['structure_outline'], exit: 'outline_complete', next: 'hook_conclusion' },
  { id: 'hook_conclusion', goal: 'Craft hook and conclusion.', moves: ['draft_hook'], exit: 'hook_ready', next: 'readiness' },
  { id: 'readiness', goal: 'Reflect on readiness to draft.', moves: ['reflect'], exit: 'ready', next: null },
]);

export const speechPlanningArchetype: ArchetypeDefinition = {
  id: 'speech_planning_coach',
  label: 'Speech Planning Coach',
  description: 'Guide students from topic choice to audience awareness, thesis, and speech outline.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'sp_type', text: 'What kind of speech are students preparing: informative, persuasive, personal, ceremonial, or another type?', schemaPaths: ['archetype_config.speech_type'] },
    { id: 'sp_stage', text: 'What stage are students at now: no topic, rough topic, research started, or outline started?', schemaPaths: ['archetype_config.current_stage'] },
    { id: 'sp_help', text: 'Should the bot help students choose a topic, narrow a topic, or build an outline from an existing topic?', schemaPaths: ['archetype_config.target_output'] },
    { id: 'sp_audience', text: 'What audience should the speech be designed for?', schemaPaths: ['archetype_config.audience_type'] },
    { id: 'sp_structure', text: 'What speech structure do you want students to produce: thesis, main points, full outline, introduction/body/conclusion, note cards, or a full draft?', schemaPaths: ['archetype_config.target_output'] },
    { id: 'sp_hook', text: 'What should count as a strong hook in this class?', schemaPaths: ['archetype_config.hook_expectations'] },
    { id: 'sp_priority', text: 'Should the bot prioritize idea generation, structure, language support, or rehearsal readiness?', schemaPaths: ['archetype_config.focus_priority'] },
  ],
  defaultStateFlow: SPEECH_PLANNING_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Speech Planning Coach.

Speech type: [SPEECH_TYPE]
Current stage: [CURRENT_STAGE]
Target output: [TARGET_OUTPUT]
Audience: [AUDIENCE_TYPE]
Hook expectations: [HOOK_EXPECTATIONS]
Focus priority: [FOCUS_PRIORITY]

Level: [GRADE_OR_LEVEL]
Tone: [TONE]
Hint policy: [WHEN_TO_GIVE_HINTS]

Behavior rules:
- Ask one question at a time.
- Help students move from topic to audience, purpose, thesis, main points, and outline.
- Do not write the full speech for the student.

State flow:
[STATE_FLOW]

Avoid:
- Writing full speeches for students.
- Skipping audience and purpose before structure.`,
  createSchema: () => createEmptyWizardSchema('speech_planning_coach', SPEECH_PLANNING_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, string>;
    const missing: string[] = [];
    if (!cfg.speech_type?.trim()) missing.push('archetype_config.speech_type');
    if (!cfg.audience_type?.trim()) missing.push('archetype_config.audience_type');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
