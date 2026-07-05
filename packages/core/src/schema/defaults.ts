import type { ArchetypeId, StateFlowDef, WizardSchema } from '../types.js';
import { SCHEMA_VERSION, WIZARD_ID } from '../types.js';
import { archetypeConfigSchemas } from '../schema/baseline.js';

export const GENERAL_SOCRATIC_STATE_FLOW: StateFlowDef = {
  initial_state: 'opening',
  state_list: ['opening', 'clarification', 'evidence', 'counterview', 'implications', 'synthesis', 'reflection'],
  state_definitions: {
    opening: {
      goal: "Elicit the student's initial idea, interpretation, or claim.",
      allowed_moves: ['ask_open_question', 'restate_student_answer', 'invite_initial_claim'],
      exit_conditions: ['student_states_meaningful_initial_position'],
      default_next_state: 'clarification',
    },
    clarification: {
      goal: 'Clarify meaning, terms, or assumptions.',
      allowed_moves: ['ask_for_definition', 'ask_for_example', 'rephrase_for_confirmation'],
      exit_conditions: ['student_meaning_is_clear'],
      default_next_state: 'evidence',
    },
    evidence: {
      goal: 'Probe reasons, support, or textual evidence.',
      allowed_moves: ['ask_why', 'ask_for_evidence', 'ask_what_supports_this'],
      exit_conditions: ['student_provides_support'],
      default_next_state: 'counterview',
    },
    counterview: {
      goal: 'Test assumptions and introduce alternative viewpoints.',
      allowed_moves: ['ask_alternative_view', 'ask_counterexample', 'test_assumption'],
      exit_conditions: ['student_addresses_alternative_view'],
      default_next_state: 'implications',
    },
    implications: {
      goal: 'Explore consequences, significance, or transfer.',
      allowed_moves: ['ask_what_follows', 'ask_why_it_matters', 'ask_real_world_connection'],
      exit_conditions: ['student_identifies_implication'],
      default_next_state: 'synthesis',
    },
    synthesis: {
      goal: 'Help the student refine or strengthen their position.',
      allowed_moves: ['summarize', 'ask_for_revised_claim', 'compare_initial_and_current_thinking'],
      exit_conditions: ['student_states_refined_position'],
      default_next_state: 'reflection',
    },
    reflection: {
      goal: 'Close with metacognition and next-step reflection.',
      allowed_moves: ['ask_reflection', 'identify_unresolved_question', 'assign_next_step'],
      exit_conditions: ['student_completes_reflection'],
      default_next_state: null,
    },
  },
  transition_rules: [
    { from: 'opening', to: 'clarification', when: 'student_gives_initial_position' },
    { from: 'clarification', to: 'evidence', when: 'meaning_is_clear' },
    { from: 'evidence', to: 'counterview', when: 'support_is_present' },
    { from: 'counterview', to: 'implications', when: 'alternative_view_is_considered' },
    { from: 'implications', to: 'synthesis', when: 'at_least_one_implication_is_articulated' },
    { from: 'synthesis', to: 'reflection', when: 'student_refines_position' },
  ],
  recovery_rules: [
    { trigger: 'student_confused', go_to: 'clarification' },
    { trigger: 'student_claim_without_support', go_to: 'evidence' },
    { trigger: 'student_requests_answer_directly', go_to: 'clarification' },
  ],
};

export function createDefaultArchetypeConfig(archetype: ArchetypeId): Record<string, unknown> {
  const schema = archetypeConfigSchemas[archetype];
  return schema.parse({});
}

export function createEmptyWizardSchema(archetype: ArchetypeId, stateFlow: StateFlowDef): WizardSchema {
  return {
    schema_version: SCHEMA_VERSION,
    wizard_id: WIZARD_ID,
    mode: 'hybrid_voice',
    archetype,
    archetype_config: createDefaultArchetypeConfig(archetype),
    teacher_context: {
      teacher_name: '',
      course_or_subject: '',
      grade_or_level: '',
      student_profile: '',
    },
    lesson_context: {
      lesson_title: '',
      topic_or_text: '',
      source_materials: [],
      lesson_duration_minutes: null,
      lesson_scope: 'single_lesson',
    },
    learning_design: {
      learning_objective: '',
      success_criteria: '',
      core_open_question: '',
      opening_question: '',
      target_thinking_skills: [],
    },
    student_thinking: {
      likely_misconceptions: [],
      expected_student_responses: [],
      sensitive_topics_or_risks: [],
    },
    bot_behavior: {
      tone: '',
      allowed_scaffolding_level: '',
      should_give_direct_answers: false,
      when_to_give_hints: '',
      when_to_summarize: '',
      end_of_chat_behavior: '',
    },
    conversation_state_model: {
      state_mode: 'prompt_local_with_minimal_runtime_state',
      initial_state: stateFlow.initial_state,
      current_state: stateFlow.initial_state,
      max_states: stateFlow.state_list.length,
      state_list: [...stateFlow.state_list],
      state_definitions: { ...stateFlow.state_definitions },
      transition_rules: [...stateFlow.transition_rules],
      recovery_rules: [...stateFlow.recovery_rules],
    },
    runtime_state: {
      turn_count: 0,
      student_claim_present: false,
      support_present: false,
      alternative_view_considered: false,
      implication_present: false,
      reflection_complete: false,
      misconception_detected: false,
      follow_up_count: 0,
    },
    constraints: {
      stay_within_lesson_scope: true,
      avoid_topics: [],
      teacher_non_negotiables: [],
    },
    quality_flags: {
      needs_follow_up: false,
      missing_fields: [],
      ambiguous_fields: [],
      contradictions: [],
      invalid_state_definitions: [],
      unsafe_transitions: [],
    },
    outputs: {
      design_summary: '',
      final_chatbot_prompt: '',
    },
  };
}
