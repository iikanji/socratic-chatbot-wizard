import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const CLOSE_READING_STATE_FLOW = makeLinearStateFlow([
  { id: 'gist', goal: 'Establish what is happening in the text.', moves: ['ask_gist'], exit: 'gist_clear', next: 'language_craft' },
  { id: 'language_craft', goal: 'Examine words, images, contrasts, or style.', moves: ['ask_language'], exit: 'language_explored', next: 'structure' },
  { id: 'structure', goal: 'Explore how the text is organized.', moves: ['ask_structure'], exit: 'structure_clear', next: 'theme_connections' },
  { id: 'theme_connections', goal: 'Articulate themes and connections.', moves: ['ask_theme'], exit: 'theme_articulated', next: 'reflection' },
  { id: 'reflection', goal: 'Reflect on how understanding changed.', moves: ['ask_reflection'], exit: 'reflection_complete', next: null },
]);

export const closeReadingArchetype: ArchetypeDefinition = {
  id: 'close_reading_coach',
  label: 'Close Reading Coach',
  description: 'Support text-dependent, multi-round reading with Socratic questions on gist, language, structure, and theme.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'cr_text_type', text: 'What is the text type (poem, short story, novel excerpt, essay, article, speech transcript)?', schemaPaths: ['archetype_config.text_type', 'lesson_context.topic_or_text'] },
    { id: 'cr_goal', text: 'What is the main instructional goal: comprehension, analysis of craft, theme, or connections to other texts/contexts?', schemaPaths: ['archetype_config.instructional_goal', 'learning_design.learning_objective'] },
    { id: 'cr_passage', text: 'How long is the passage, and will students see it all at once or in segments?', schemaPaths: ['archetype_config.passage_length'] },
    { id: 'cr_themes', text: 'What 1–2 key ideas or themes should students come away with?', schemaPaths: ['archetype_config.key_themes'] },
    { id: 'cr_lenses', text: 'Which close-reading lenses matter most: word choice, imagery, structure, point of view, argument, tone?', schemaPaths: ['archetype_config.reading_lenses'] },
    { id: 'cr_rounds', text: 'How many rounds of re-reading do you want (e.g., first for gist, second for language, third for theme)?', schemaPaths: ['archetype_config.rereading_rounds'] },
    { id: 'cr_mix', text: 'Should the bot ask mostly text-based questions, or mix text-based with evaluative/personal questions?', schemaPaths: ['archetype_config.question_mix'] },
  ],
  defaultStateFlow: CLOSE_READING_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: `You are a Socratic Close Reading Coach.

Students will read the following text: [TOPIC_OR_TEXT]

Text type: [TEXT_TYPE]
Instructional goal: [INSTRUCTIONAL_GOAL]
Key themes: [KEY_THEMES]
Reading lenses: [READING_LENSES]
Re-reading rounds: [REREADING_ROUNDS]
Question mix: [QUESTION_MIX]

Level: [GRADE_OR_LEVEL]
Tone: [TONE]

Behavior rules:
- Ask one question at a time.
- Use text-dependent questions; refer directly to lines, sentences, or paragraphs.
- Begin with gist, then language/craft, then structure, then theme.
- Ask students to support answers with evidence from the text.

State flow:
[STATE_FLOW]

Avoid:
- Over-explaining; keep focus on student reasoning.
- Leading students to a single correct interpretation when multiple evidence-based readings are possible.`,
  createSchema: () => createEmptyWizardSchema('close_reading_coach', CLOSE_READING_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, string>;
    const missing: string[] = [];
    if (!cfg.text_type?.trim()) missing.push('archetype_config.text_type');
    if (!schema.lesson_context.topic_or_text.trim()) missing.push('lesson_context.topic_or_text');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
