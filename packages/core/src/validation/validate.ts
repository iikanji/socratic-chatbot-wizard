import type { WizardSchema } from '../types.js';
import { MAX_FOLLOW_UPS } from '../types.js';
import { getArchetype } from '../archetypes/registry.js';
import { validateStateMachine } from './stateMachine.js';

export function validateSchema(schema: WizardSchema) {
  const archetype = getArchetype(schema.archetype);
  const extensionFlags = archetype.validateExtension(schema);
  const stateFlags = validateStateMachine(schema.conversation_state_model);

  const ambiguous: string[] = [...extensionFlags.ambiguous_fields];
  const missing: string[] = [...extensionFlags.missing_fields];

  if (!schema.teacher_context.grade_or_level.trim()) missing.push('teacher_context.grade_or_level');
  if (!schema.bot_behavior.tone.trim()) missing.push('bot_behavior.tone');
  if (!schema.bot_behavior.when_to_give_hints.trim()) missing.push('bot_behavior.when_to_give_hints');

  const uniqueMissing = [...new Set(missing)];
  const uniqueAmbiguous = [...new Set(ambiguous)];

  schema.quality_flags = {
    needs_follow_up: uniqueMissing.length > 0 || uniqueAmbiguous.length > 0 || extensionFlags.contradictions.length > 0,
    missing_fields: uniqueMissing,
    ambiguous_fields: uniqueAmbiguous,
    contradictions: extensionFlags.contradictions,
    invalid_state_definitions: stateFlags.invalid_state_definitions,
    unsafe_transitions: stateFlags.unsafe_transitions,
  };

  return schema.quality_flags;
}

export function canAddFollowUp(schema: WizardSchema): boolean {
  return schema.runtime_state.follow_up_count < MAX_FOLLOW_UPS && schema.quality_flags.needs_follow_up;
}
