import type { WizardSchema } from '../types.js';

export function validateStateMachine(model: WizardSchema['conversation_state_model']) {
  const invalid_state_definitions: string[] = [];
  const unsafe_transitions: string[] = [];

  if (model.state_list.length > 8) {
    invalid_state_definitions.push('state_list exceeds max 8 states');
  }

  for (const stateId of model.state_list) {
    if (!model.state_definitions[stateId]) {
      invalid_state_definitions.push(`missing definition for state: ${stateId}`);
    }
    const def = model.state_definitions[stateId];
    if (def?.default_next_state && !model.state_list.includes(def.default_next_state)) {
      unsafe_transitions.push(`${stateId} -> ${def.default_next_state}`);
    }
  }

  for (const rule of model.recovery_rules) {
    if (!model.state_list.includes(rule.go_to)) {
      unsafe_transitions.push(`recovery ${rule.trigger} -> ${rule.go_to}`);
    }
  }

  return { invalid_state_definitions, unsafe_transitions };
}
