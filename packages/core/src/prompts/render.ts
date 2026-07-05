import type { WizardSchema } from '../types.js';
import { getArchetype } from '../archetypes/registry.js';

function formatStateFlow(schema: WizardSchema): string {
  return schema.conversation_state_model.state_list
    .map((id, i) => {
      const def = schema.conversation_state_model.state_definitions[id];
      return `${i + 1}. ${id}: ${def?.goal ?? ''}`;
    })
    .join('\n');
}

function formatList(items: string[]): string {
  return items.length > 0 ? items.map((i) => `- ${i}`).join('\n') : '(none specified)';
}

function cfg(schema: WizardSchema): Record<string, unknown> {
  return schema.archetype_config;
}

export function renderPrompt(schema: WizardSchema): string {
  const archetype = getArchetype(schema.archetype);
  const stateFlow = formatStateFlow(schema);
  const c = cfg(schema);

  const replacements: Record<string, string> = {
    '[TOPIC_OR_TEXT]': schema.lesson_context.topic_or_text,
    '[LESSON_TITLE]': schema.lesson_context.lesson_title,
    '[LEARNING_OBJECTIVE]': schema.learning_design.learning_objective,
    '[SUCCESS_CRITERIA]': schema.learning_design.success_criteria,
    '[CORE_OPEN_QUESTION]': schema.learning_design.core_open_question,
    '[OPENING_QUESTION]': schema.learning_design.opening_question,
    '[GRADE_OR_LEVEL]': schema.teacher_context.grade_or_level,
    '[STUDENT_PROFILE]': schema.teacher_context.student_profile,
    '[LIKELY_MISCONCEPTIONS]': formatList(schema.student_thinking.likely_misconceptions),
    '[SOURCE_MATERIALS]': formatList(schema.lesson_context.source_materials),
    '[TONE]': schema.bot_behavior.tone,
    '[WHEN_TO_GIVE_HINTS]': schema.bot_behavior.when_to_give_hints,
    '[SHOULD_GIVE_DIRECT_ANSWERS]': String(schema.bot_behavior.should_give_direct_answers),
    '[END_OF_CHAT_BEHAVIOR]': schema.bot_behavior.end_of_chat_behavior,
    '[AVOID_TOPICS]': formatList(schema.constraints.avoid_topics),
    '[TEACHER_NON_NEGOTIABLES]': formatList(schema.constraints.teacher_non_negotiables),
    '[SENSITIVE_TOPICS]': formatList(schema.student_thinking.sensitive_topics_or_risks),
    '[STATE_FLOW]': stateFlow,
    '[SPEECH_TYPE]': String(c.speech_type ?? ''),
    '[CURRENT_STAGE]': String(c.current_stage ?? ''),
    '[TARGET_OUTPUT]': String(c.target_output ?? ''),
    '[AUDIENCE_TYPE]': String(c.audience_type ?? ''),
    '[HOOK_EXPECTATIONS]': String(c.hook_expectations ?? ''),
    '[FOCUS_PRIORITY]': String(c.focus_priority ?? ''),
    '[REVIEW_GRANULARITY]': String(c.review_granularity ?? ''),
    '[FEEDBACK_PRIORITY]': Array.isArray(c.feedback_priority) ? (c.feedback_priority as string[]).join(', ') : '',
    '[CORRECTION_STYLE]': String(c.correction_style ?? ''),
    '[SUFFICIENCY_RULE]': String(c.sufficiency_rule ?? ''),
    '[ESCALATION_POLICY]': String(c.escalation_policy ?? ''),
    '[DOCUMENT_TYPES]': Array.isArray(c.document_types) ? (c.document_types as string[]).join(', ') : '',
    '[SECTION_LABEL_SCHEME]': String(c.section_label_scheme ?? ''),
    '[QUESTION_LABEL_SCHEME]': String(c.question_label_scheme ?? ''),
    '[ANSWER_REVEAL_POLICY]': String(c.answer_reveal_policy ?? ''),
    '[SUFFICIENCY_MODE]': String(c.sufficiency_mode ?? ''),
    '[SUBJECT_REASONING_TYPE]': String(c.subject_reasoning_type ?? ''),
    '[KNOWLEDGE_DOCUMENT_REFS]': formatKnowledgeRefs(c.knowledge_document_refs),
    '[TEXT_TYPE]': String(c.text_type ?? ''),
    '[INSTRUCTIONAL_GOAL]': String(c.instructional_goal ?? ''),
    '[KEY_THEMES]': String(c.key_themes ?? ''),
    '[READING_LENSES]': Array.isArray(c.reading_lenses) ? (c.reading_lenses as string[]).join(', ') : '',
    '[REREADING_ROUNDS]': String(c.rereading_rounds ?? ''),
    '[QUESTION_MIX]': String(c.question_mix ?? ''),
    '[TARGET_CONCEPT]': String(c.target_concept ?? ''),
    '[MISCONCEPTIONS]': formatList(Array.isArray(c.misconceptions) ? (c.misconceptions as string[]) : schema.student_thinking.likely_misconceptions),
    '[DIAGNOSTIC_STYLE]': String(c.diagnostic_style ?? ''),
    '[REPRESENTATIONS]': Array.isArray(c.representations) ? (c.representations as string[]).join(', ') : '',
    '[CHALLENGE_DEPTH]': String(c.challenge_depth ?? ''),
    '[SAFETY_CONSTRAINTS]': String(c.safety_constraints ?? ''),
    '[ASSIGNMENT_PROMPT]': String(c.assignment_prompt ?? schema.lesson_context.topic_or_text),
    '[ESSAY_TYPE]': String(c.essay_type ?? ''),
    '[LANGUAGE_CONTEXT]': String(c.language_context ?? ''),
    '[PLANNING_FOCUS]': String(c.planning_focus ?? ''),
    '[REQUIRED_OUTPUT]': String(c.required_output ?? ''),
    '[REQUIRED_SECTIONS]': String(c.required_sections ?? ''),
    '[ARGUMENT_TYPE]': String(c.argument_type ?? ''),
    '[SUBJECT]': String(c.subject ?? schema.teacher_context.course_or_subject),
    '[PRIORITY_DIMENSIONS]': Array.isArray(c.priority_dimensions) ? (c.priority_dimensions as string[]).join(', ') : '',
    '[WEAK_REASONING_APPROACH]': String(c.weak_reasoning_approach ?? ''),
    '[EVIDENCE_GENERATION]': String(c.evidence_generation ?? ''),
    '[CONTROVERSIAL_TOPICS_POLICY]': String(c.controversial_topics_policy ?? ''),
    '[ASSIGNMENT_TYPE]': String(c.assignment_type ?? ''),
    '[CRITERIA]': Array.isArray(c.criteria) ? (c.criteria as string[]).join(', ') : '',
    '[LEVEL_COUNT]': String(c.level_count ?? ''),
    '[LEVEL_LABELS]': Array.isArray(c.level_labels) ? (c.level_labels as string[]).join(', ') : '',
    '[RUBRIC_TYPE]': String(c.rubric_type ?? ''),
    '[FEEDBACK_DETAIL_LEVEL]': String(c.feedback_detail_level ?? ''),
    '[FEEDBACK_TONE]': String(c.feedback_tone ?? schema.bot_behavior.tone),
    '[PHRASES_TO_AVOID]': String(c.phrases_to_avoid ?? ''),
  };

  let prompt = archetype.promptTemplate;
  for (const [key, value] of Object.entries(replacements)) {
    prompt = prompt.split(key).join(value);
  }
  return prompt.trim();
}

function formatKnowledgeRefs(refs: unknown): string {
  if (!Array.isArray(refs) || refs.length === 0) return '(no documents uploaded)';
  return refs
    .map((r) => {
      if (r && typeof r === 'object' && 'fileName' in r) {
        return `- ${(r as { fileName: string; storagePath?: string }).fileName}`;
      }
      return `- ${String(r)}`;
    })
    .join('\n');
}

export function renderDesignSummary(schema: WizardSchema): string {
  const archetype = getArchetype(schema.archetype);
  const lines = [
    `# Design Summary: ${archetype.label}`,
    '',
    `**Grade/Level:** ${schema.teacher_context.grade_or_level || '(not set)'}`,
    `**Course:** ${schema.teacher_context.course_or_subject || '(not set)'}`,
    `**Tone:** ${schema.bot_behavior.tone || '(not set)'}`,
    `**Topic:** ${schema.lesson_context.topic_or_text || '(not set)'}`,
    `**Learning objective:** ${schema.learning_design.learning_objective || '(not set)'}`,
    `**Opening question:** ${schema.learning_design.opening_question || '(not set)'}`,
    '',
    '## Archetype configuration',
    '```json',
    JSON.stringify(schema.archetype_config, null, 2),
    '```',
    '',
    '## State flow',
    renderPrompt(schema).split('State flow:')[1]?.split('Avoid:')[0]?.trim() ?? formatStateFlow(schema),
  ];
  return lines.join('\n');
}

export function generateOutputs(schema: WizardSchema): WizardSchema {
  schema.outputs.design_summary = renderDesignSummary(schema);
  schema.outputs.final_chatbot_prompt = renderPrompt(schema);
  return schema;
}
