import type { ArchetypeId, QuestionDef, StateFlowDef, WizardSchema } from '../types.js';

export type ValidationFlags = {
  missing_fields: string[];
  ambiguous_fields: string[];
  contradictions: string[];
  invalid_state_definitions: string[];
  unsafe_transitions: string[];
};

export type ArchetypeDefinition = {
  id: ArchetypeId;
  label: string;
  description: string;
  usesFullBaseline: boolean;
  baselineQuestions: QuestionDef[];
  archetypeQuestions: QuestionDef[];
  defaultStateFlow: StateFlowDef;
  requiresDocumentUpload: boolean;
  promptTemplate: string;
  createSchema: () => WizardSchema;
  validateExtension: (schema: WizardSchema) => ValidationFlags;
};

export function makeLinearStateFlow(
  states: Array<{ id: string; goal: string; moves: string[]; exit: string; next: string | null }>
): StateFlowDef {
  const state_list = states.map((s) => s.id);
  const state_definitions = Object.fromEntries(
    states.map((s) => [
      s.id,
      {
        goal: s.goal,
        allowed_moves: s.moves,
        exit_conditions: [s.exit],
        default_next_state: s.next,
      },
    ])
  );
  const transition_rules = states
    .filter((s) => s.next)
    .map((s) => ({ from: s.id, to: s.next!, when: s.exit }));
  return {
    initial_state: states[0].id,
    state_list,
    state_definitions,
    transition_rules,
    recovery_rules: [{ trigger: 'student_confused', go_to: states[0].id }],
  };
}
