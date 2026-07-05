import { z } from 'zod';
import { ARCHETYPE_IDS } from '../types.js';

export const stateDefinitionSchema = z.object({
  goal: z.string(),
  allowed_moves: z.array(z.string()),
  exit_conditions: z.array(z.string()),
  default_next_state: z.string().nullable(),
});

export const transitionRuleSchema = z.object({
  from: z.string(),
  to: z.string(),
  when: z.string(),
});

export const recoveryRuleSchema = z.object({
  trigger: z.string(),
  go_to: z.string(),
});

const speechPlanningConfigSchema = z.object({
  speech_type: z.string().default(''),
  current_stage: z.string().default(''),
  target_output: z.string().default(''),
  audience_type: z.string().default(''),
  hook_expectations: z.string().default(''),
  focus_priority: z.string().default(''),
});

const speechRevisionConfigSchema = z.object({
  review_granularity: z.string().default(''),
  feedback_priority: z.array(z.string()).default([]),
  correction_style: z.string().default(''),
  sufficiency_rule: z.string().default(''),
  escalation_policy: z.string().default(''),
});

const knowledgeDocRefSchema = z.object({
  storagePath: z.string(),
  fileName: z.string(),
});

const testRevisionConfigSchema = z.object({
  document_store_enabled: z.boolean().default(true),
  document_types: z.array(z.string()).default([]),
  section_label_scheme: z.string().default(''),
  question_label_scheme: z.string().default(''),
  answer_reveal_policy: z.string().default(''),
  sufficiency_mode: z.string().default(''),
  subject_reasoning_type: z.string().default(''),
  knowledge_document_refs: z.array(knowledgeDocRefSchema).default([]),
});

const closeReadingConfigSchema = z.object({
  text_type: z.string().default(''),
  instructional_goal: z.string().default(''),
  passage_length: z.string().default(''),
  key_themes: z.string().default(''),
  reading_lenses: z.array(z.string()).default([]),
  rereading_rounds: z.string().default(''),
  question_mix: z.string().default(''),
});

const stemMisconceptionConfigSchema = z.object({
  target_concept: z.string().default(''),
  misconceptions: z.array(z.string()).default([]),
  diagnostic_style: z.string().default(''),
  representations: z.array(z.string()).default([]),
  challenge_depth: z.string().default(''),
  safety_constraints: z.string().default(''),
});

const essayPlanningConfigSchema = z.object({
  essay_type: z.string().default(''),
  assignment_prompt: z.string().default(''),
  language_context: z.string().default(''),
  planning_focus: z.string().default(''),
  required_output: z.string().default(''),
  outline_template: z.string().default(''),
  required_sections: z.string().default(''),
  topic_guidance: z.string().default(''),
});

const argumentQualityConfigSchema = z.object({
  argument_type: z.string().default(''),
  subject: z.string().default(''),
  priority_dimensions: z.array(z.string()).default([]),
  weak_reasoning_approach: z.string().default(''),
  evidence_generation: z.string().default(''),
  controversial_topics_policy: z.string().default(''),
});

const rubricFeedbackConfigSchema = z.object({
  assignment_type: z.string().default(''),
  criteria: z.array(z.string()).default([]),
  level_count: z.number().int().min(0).default(0),
  level_labels: z.array(z.string()).default([]),
  rubric_type: z.string().default(''),
  feedback_detail_level: z.string().default(''),
  feedback_tone: z.string().default(''),
  phrases_to_avoid: z.string().default(''),
});

const generalSocraticConfigSchema = z.object({
  state_aware_enabled: z.boolean().default(true),
});

export const archetypeConfigSchemas = {
  general_socratic: generalSocraticConfigSchema,
  speech_planning_coach: speechPlanningConfigSchema,
  speech_revision_coach: speechRevisionConfigSchema,
  test_revision_coach: testRevisionConfigSchema,
  close_reading_coach: closeReadingConfigSchema,
  stem_misconception_coach: stemMisconceptionConfigSchema,
  essay_planning_coach: essayPlanningConfigSchema,
  argument_quality_coach: argumentQualityConfigSchema,
  rubric_feedback_builder: rubricFeedbackConfigSchema,
} as const;

export const baselineSchema = z.object({
  schema_version: z.literal('2.0'),
  wizard_id: z.literal('socratic_chatbot_wizard'),
  mode: z.literal('hybrid_voice'),
  archetype: z.enum(ARCHETYPE_IDS),
  archetype_config: z.record(z.unknown()),
  teacher_context: z.object({
    teacher_name: z.string(),
    course_or_subject: z.string(),
    grade_or_level: z.string(),
    student_profile: z.string(),
  }),
  lesson_context: z.object({
    lesson_title: z.string(),
    topic_or_text: z.string(),
    source_materials: z.array(z.string()),
    lesson_duration_minutes: z.number().nullable(),
    lesson_scope: z.string(),
  }),
  learning_design: z.object({
    learning_objective: z.string(),
    success_criteria: z.string(),
    core_open_question: z.string(),
    opening_question: z.string(),
    target_thinking_skills: z.array(z.string()),
  }),
  student_thinking: z.object({
    likely_misconceptions: z.array(z.string()),
    expected_student_responses: z.array(z.string()),
    sensitive_topics_or_risks: z.array(z.string()),
  }),
  bot_behavior: z.object({
    tone: z.string(),
    allowed_scaffolding_level: z.string(),
    should_give_direct_answers: z.boolean(),
    when_to_give_hints: z.string(),
    when_to_summarize: z.string(),
    end_of_chat_behavior: z.string(),
  }),
  conversation_state_model: z.object({
    state_mode: z.string(),
    initial_state: z.string(),
    current_state: z.string(),
    max_states: z.number(),
    state_list: z.array(z.string()),
    state_definitions: z.record(stateDefinitionSchema),
    transition_rules: z.array(transitionRuleSchema),
    recovery_rules: z.array(recoveryRuleSchema),
  }),
  runtime_state: z.object({
    turn_count: z.number(),
    student_claim_present: z.boolean(),
    support_present: z.boolean(),
    alternative_view_considered: z.boolean(),
    implication_present: z.boolean(),
    reflection_complete: z.boolean(),
    misconception_detected: z.boolean(),
    follow_up_count: z.number(),
  }),
  constraints: z.object({
    stay_within_lesson_scope: z.boolean(),
    avoid_topics: z.array(z.string()),
    teacher_non_negotiables: z.array(z.string()),
  }),
  quality_flags: z.object({
    needs_follow_up: z.boolean(),
    missing_fields: z.array(z.string()),
    ambiguous_fields: z.array(z.string()),
    contradictions: z.array(z.string()),
    invalid_state_definitions: z.array(z.string()),
    unsafe_transitions: z.array(z.string()),
  }),
  outputs: z.object({
    design_summary: z.string(),
    final_chatbot_prompt: z.string(),
  }),
});

export type BaselineSchema = z.infer<typeof baselineSchema>;

export function validateArchetypeConfig(archetype: keyof typeof archetypeConfigSchemas, config: unknown) {
  return archetypeConfigSchemas[archetype].safeParse(config);
}

export function validateWizardSchema(data: unknown) {
  return baselineSchema.safeParse(data);
}
