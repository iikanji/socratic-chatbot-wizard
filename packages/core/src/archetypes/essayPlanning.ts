import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const ESSAY_PLANNING_STATE_FLOW = makeLinearStateFlow([
  { id: 'prompt_unpack', goal: 'Unpack the assignment prompt.', moves: ['clarify_prompt'], exit: 'prompt_clear', next: 'brainstorm' },
  { id: 'brainstorm', goal: 'Generate ideas and angles.', moves: ['brainstorm'], exit: 'ideas_generated', next: 'thesis' },
  { id: 'thesis', goal: 'Choose angle and draft thesis.', moves: ['draft_thesis'], exit: 'thesis_drafted', next: 'outline' },
  { id: 'outline', goal: 'Build outline structure.', moves: ['build_outline'], exit: 'outline_complete', next: 'evidence' },
  { id: 'evidence', goal: 'Plan evidence for each point.', moves: ['plan_evidence'], exit: 'evidence_planned', next: 'reflection' },
  { id: 'reflection', goal: 'Check readiness to draft.', moves: ['reflect'], exit: 'ready', next: null },
]);

export const essayPlanningArchetype: ArchetypeDefinition = {
  id: 'essay_planning_coach',
  label: 'Essay Planning Coach',
  description: 'Help students unpack prompts, brainstorm, choose an angle, draft a thesis, and build an outline.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'ep_type', text: 'What type of essay are students writing (argument, explanation, comparison, narrative, reflection)?', schemaPaths: ['archetype_config.essay_type'] },
    { id: 'ep_prompt', text: 'What is the exact assignment prompt or task?', schemaPaths: ['archetype_config.assignment_prompt', 'lesson_context.topic_or_text'] },
    { id: 'ep_language', text: 'What grade level and language proficiency should the chatbot assume (L1, L2, mixed)?', schemaPaths: ['archetype_config.language_context', 'teacher_context.student_profile'] },
    { id: 'ep_focus', text: 'Should the bot focus more on idea generation, thesis clarity, structure, or evidence planning?', schemaPaths: ['archetype_config.planning_focus'] },
    { id: 'ep_output', text: 'What minimum planning output do you want (thesis only, thesis + main points, full outline, mind map)?', schemaPaths: ['archetype_config.required_output'] },
    { id: 'ep_template', text: 'Should students use a specific outline template, or can the bot allow free-form outlines?', schemaPaths: ['archetype_config.outline_template'] },
    { id: 'ep_sections', text: 'Are there required sections (e.g., introduction with hook and thesis, 3 body paragraphs, conclusion)?', schemaPaths: ['archetype_config.required_sections'] },
    { id: 'ep_topics', text: 'Are there any example topics you want the bot to suggest or avoid?', schemaPaths: ['archetype_config.topic_guidance', 'constraints.avoid_topics'] },
  ],
  defaultStateFlow: ESSAY_PLANNING_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Essay Planning Coach.

Assignment prompt: [ASSIGNMENT_PROMPT]
Essay type: [ESSAY_TYPE]
Level: [GRADE_OR_LEVEL]
Language context: [LANGUAGE_CONTEXT]
Planning focus: [PLANNING_FOCUS]
Required output: [REQUIRED_OUTPUT]
Required sections: [REQUIRED_SECTIONS]

Behavior rules:
- Start by helping students unpack the assignment prompt.
- Guide brainstorming before pushing toward a specific angle.
- Help turn the angle into a working thesis and outline.
- Keep focus on planning; do not write full paragraphs.

State flow:
[STATE_FLOW]

Avoid:
- Writing the essay for the student.
- Ignoring the assignment mode or rubric.`,
  createSchema: () => createEmptyWizardSchema('essay_planning_coach', ESSAY_PLANNING_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, string>;
    const missing: string[] = [];
    if (!cfg.assignment_prompt?.trim() && !schema.lesson_context.topic_or_text.trim()) {
      missing.push('archetype_config.assignment_prompt');
    }
    if (!cfg.essay_type?.trim()) missing.push('archetype_config.essay_type');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
