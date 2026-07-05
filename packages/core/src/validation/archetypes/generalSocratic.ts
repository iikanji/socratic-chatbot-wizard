import type { WizardSchema } from '../../types.js';
import type { ValidationFlags } from '../../archetypes/types.js';

const VAGUE_TOKENS = ['stuff', 'things', 'idk', 'not sure', 'whatever'];

function isAmbiguous(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length < 20 && VAGUE_TOKENS.some((t) => trimmed.toLowerCase().includes(t));
}

export function validateGeneralSocratic(schema: WizardSchema): ValidationFlags {
  const missing: string[] = [];
  const ambiguous: string[] = [];

  if (!schema.lesson_context.topic_or_text.trim()) missing.push('lesson_context.topic_or_text');
  if (!schema.learning_design.learning_objective.trim()) missing.push('learning_design.learning_objective');
  if (!schema.learning_design.opening_question.trim()) missing.push('learning_design.opening_question');
  if (!schema.teacher_context.grade_or_level.trim()) missing.push('teacher_context.grade_or_level');

  if (isAmbiguous(schema.learning_design.core_open_question)) ambiguous.push('learning_design.core_open_question');

  const contradictions: string[] = [];
  if (schema.bot_behavior.should_give_direct_answers && schema.bot_behavior.when_to_give_hints.toLowerCase().includes('never')) {
    contradictions.push('Direct answers enabled but hints policy says never give hints');
  }

  return {
    missing_fields: missing,
    ambiguous_fields: ambiguous,
    contradictions,
    invalid_state_definitions: [],
    unsafe_transitions: [],
  };
}
