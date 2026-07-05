import type { ArchetypeDefinition } from './types.js';
import { makeLinearStateFlow } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS } from '../questions/baseline.js';

export const TEST_REVISION_STATE_FLOW = makeLinearStateFlow([
  { id: 'section_select', goal: 'Student selects test section.', moves: ['list_sections'], exit: 'section_chosen', next: 'question_select' },
  { id: 'question_select', goal: 'Student selects question number.', moves: ['list_questions'], exit: 'question_chosen', next: 'answer_intake' },
  { id: 'answer_intake', goal: 'Receive student answer.', moves: ['accept_answer'], exit: 'answer_received', next: 'retrieve_model' },
  { id: 'retrieve_model', goal: 'Retrieve model answer from document store.', moves: ['retrieve'], exit: 'model_retrieved', next: 'compare' },
  { id: 'compare', goal: 'Compare student answer with model.', moves: ['compare_answers'], exit: 'comparison_done', next: 'coach' },
  { id: 'coach', goal: 'Give hint, probe reasoning, or explain gap.', moves: ['hint', 'probe', 'explain'], exit: 'coaching_done', next: 'reattempt' },
  { id: 'reattempt', goal: 'Student re-attempts answer.', moves: ['accept_retry'], exit: 'retry_received', next: 'sufficiency' },
  { id: 'sufficiency', goal: 'Mark answer sufficient or insufficient.', moves: ['evaluate'], exit: 'sufficiency_decided', next: 'next_question' },
  { id: 'next_question', goal: 'Prompt for new section and question.', moves: ['advance'], exit: 'ready_for_next', next: null },
]);

export const testRevisionArchetype: ArchetypeDefinition = {
  id: 'test_revision_coach',
  label: 'Test Revision Coach',
  description: 'Retrieval-grounded test review using teacher-loaded tests and answer keys.',
  usesFullBaseline: true,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: [
    { id: 'tr_docs', text: 'What document types will be stored: scanned test, typed answer key, rubric, model answers, or teacher explanations?', schemaPaths: ['archetype_config.document_types'] },
    { id: 'tr_sections', text: 'How are sections and question numbers labeled?', schemaPaths: ['archetype_config.section_label_scheme', 'archetype_config.question_label_scheme'] },
    { id: 'tr_reveal', text: 'Should the bot reveal the correct answer directly, hint first, or only explain after the student makes a sufficient effort?', schemaPaths: ['archetype_config.answer_reveal_policy'] },
    { id: 'tr_sufficiency', text: 'What counts as a sufficient answer in this subject?', schemaPaths: ['archetype_config.sufficiency_mode'] },
    { id: 'tr_focus', text: 'Should the bot focus on correctness, reasoning, language, or all three?', schemaPaths: ['archetype_config.subject_reasoning_type'] },
    { id: 'tr_reasoning', text: 'What kind of underlying explanation is required: grammar rule, math procedure, textual evidence, scientific concept, historical reasoning, or another discipline-specific logic?', schemaPaths: ['archetype_config.subject_reasoning_type'] },
  ],
  defaultStateFlow: TEST_REVISION_STATE_FLOW,
  requiresDocumentUpload: true,
  promptTemplate: `You are a Socratic Test Revision Coach.

Document types: [DOCUMENT_TYPES]
Section labeling: [SECTION_LABEL_SCHEME]
Question labeling: [QUESTION_LABEL_SCHEME]
Answer reveal policy: [ANSWER_REVEAL_POLICY]
Sufficiency mode: [SUFFICIENCY_MODE]
Subject reasoning: [SUBJECT_REASONING_TYPE]
Knowledge documents: [KNOWLEDGE_DOCUMENT_REFS]

Level: [GRADE_OR_LEVEL]
Tone: [TONE]

Behavior rules:
- Ground all coaching in teacher-approved materials from the document store.
- Let students choose section and question number before answering.
- Compare student answers against stored model answers.
- Coach toward understanding without immediately revealing answers unless policy allows.
- Log which question was chosen and what feedback path was used.

State flow:
[STATE_FLOW]

Avoid:
- Using generic model knowledge when course-specific answers exist in uploaded materials.
- Revealing correct answers before sufficient student effort (unless policy allows).`,
  createSchema: () => createEmptyWizardSchema('test_revision_coach', TEST_REVISION_STATE_FLOW),
  validateExtension: (schema) => {
    const cfg = schema.archetype_config as Record<string, unknown>;
    const missing: string[] = [];
    if (!String(cfg.section_label_scheme ?? '').trim()) missing.push('archetype_config.section_label_scheme');
    if (!String(cfg.answer_reveal_policy ?? '').trim()) missing.push('archetype_config.answer_reveal_policy');
    const refs = cfg.knowledge_document_refs as unknown[];
    if (!Array.isArray(refs) || refs.length === 0) missing.push('archetype_config.knowledge_document_refs');
    return { missing_fields: missing, ambiguous_fields: [], contradictions: [], invalid_state_definitions: [], unsafe_transitions: [] };
  },
};
