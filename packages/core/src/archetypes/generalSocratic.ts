import type { ArchetypeDefinition } from './types.js';
import { createEmptyWizardSchema } from '../schema/defaults.js';
import { GENERAL_SOCRATIC_STATE_FLOW } from '../schema/defaults.js';
import { BASELINE_METADATA_QUESTIONS, GENERAL_SOCRATIC_QUESTIONS } from '../questions/baseline.js';
import { GENERAL_SOCRATIC_PROMPT_TEMPLATE } from '../prompts/generalSocratic.js';
import { validateGeneralSocratic } from '../validation/archetypes/generalSocratic.js';

export const generalSocraticArchetype: ArchetypeDefinition = {
  id: 'general_socratic',
  label: 'General Socratic Discussion Bot',
  description: 'Inquiry-based conversation around a lesson, text, concept, or problem.',
  usesFullBaseline: false,
  baselineQuestions: BASELINE_METADATA_QUESTIONS,
  archetypeQuestions: GENERAL_SOCRATIC_QUESTIONS,
  defaultStateFlow: GENERAL_SOCRATIC_STATE_FLOW,
  requiresDocumentUpload: false,
  promptTemplate: GENERAL_SOCRATIC_PROMPT_TEMPLATE,
  createSchema: () => createEmptyWizardSchema('general_socratic', GENERAL_SOCRATIC_STATE_FLOW),
  validateExtension: validateGeneralSocratic,
};
