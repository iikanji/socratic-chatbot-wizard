import type { DesertSageConfigPatch, WizardResult, WizardSchema } from './types.js';
import { generateOutputs } from './prompts/render.js';

type DesertSageState = {
  initialState: string;
  states: Record<string, { transitions?: Record<string, string>; terminal?: boolean; systemPromptOverride?: string }>;
};

export function transformStateMachine(schema: WizardSchema): Record<string, unknown> {
  const model = schema.conversation_state_model;
  const states: DesertSageState['states'] = {};

  for (const stateId of model.state_list) {
    const def = model.state_definitions[stateId];
    const transitions: Record<string, string> = {};
    for (const rule of model.transition_rules) {
      if (rule.from === stateId && rule.to) {
        transitions[rule.when] = rule.to;
      }
    }
    states[stateId] = {
      transitions,
      terminal: def?.default_next_state === null,
      systemPromptOverride: def?.goal ?? '',
    };
  }

  return {
    initialState: model.initial_state,
    states,
    recoveryRules: model.recovery_rules,
  };
}

export function toDesertSageConfigPatch(schema: WizardSchema): DesertSageConfigPatch {
  const cfg = schema.archetype_config as Record<string, unknown>;
  const refs = Array.isArray(cfg.knowledge_document_refs)
    ? (cfg.knowledge_document_refs as Array<{ storagePath: string; fileName: string }>)
    : [];

  const knowledgeDocuments = [
    ...refs,
    ...schema.lesson_context.source_materials.map((path: string) => ({ storagePath: path, fileName: path.split('/').pop() ?? path })),
  ];

  return {
    systemInstructions: schema.outputs.final_chatbot_prompt,
    greetingMessage: schema.learning_design.opening_question || 'What would you like to explore today?',
    stateMachine: transformStateMachine(schema),
    knowledgeDocuments,
    feedbackLanguage: 'en',
    temperature: 0.7,
  };
}

export function buildWizardResult(schema: WizardSchema): WizardResult {
  const withOutputs = generateOutputs({ ...schema });
  return {
    schema: withOutputs,
    finalChatbotPrompt: withOutputs.outputs.final_chatbot_prompt,
    designSummary: withOutputs.outputs.design_summary,
    desertSageConfigPatch: toDesertSageConfigPatch(withOutputs),
  };
}
