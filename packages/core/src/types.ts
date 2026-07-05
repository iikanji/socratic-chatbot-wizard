export const SCHEMA_VERSION = '2.0' as const;
export const WIZARD_ID = 'socratic_chatbot_wizard' as const;
export const MAX_FOLLOW_UPS = 3 as const;

export const ARCHETYPE_IDS = [
  'general_socratic',
  'speech_planning_coach',
  'speech_revision_coach',
  'test_revision_coach',
  'close_reading_coach',
  'stem_misconception_coach',
  'essay_planning_coach',
  'argument_quality_coach',
  'rubric_feedback_builder',
] as const;

export type ArchetypeId = (typeof ARCHETYPE_IDS)[number];

export type QuestionDef = {
  id: string;
  text: string;
  schemaPaths: string[];
  helpText?: string;
};

export type StateDefinition = {
  goal: string;
  allowed_moves: string[];
  exit_conditions: string[];
  default_next_state: string | null;
};

export type TransitionRule = {
  from: string;
  to: string;
  when: string;
};

export type RecoveryRule = {
  trigger: string;
  go_to: string;
};

export type StateFlowDef = {
  initial_state: string;
  state_list: string[];
  state_definitions: Record<string, StateDefinition>;
  transition_rules: TransitionRule[];
  recovery_rules: RecoveryRule[];
};

export type RawResponse = {
  questionId: string;
  questionText: string;
  rawText: string;
  capturedAt: string;
};

export type WizardAnalyticsEvent =
  | { type: 'wizard_started' }
  | { type: 'archetype_selected'; archetype: ArchetypeId }
  | { type: 'question_answered'; questionId: string; archetype: ArchetypeId }
  | { type: 'follow_up_triggered'; field: string }
  | { type: 'wizard_completed'; archetype: ArchetypeId }
  | { type: 'desert_sage_prefilled'; archetype: ArchetypeId };

export type WizardSessionRecord = {
  sessionId: string;
  schema: WizardSchema;
  rawResponses: RawResponse[];
  organizationId: string;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
};

export type DesertSageConfigPatch = {
  systemInstructions: string;
  greetingMessage: string;
  stateMachine: Record<string, unknown>;
  knowledgeDocuments: Array<{ storagePath: string; fileName: string }>;
  feedbackLanguage: string;
  temperature: number;
};

export type WizardResult = {
  schema: WizardSchema;
  finalChatbotPrompt: string;
  designSummary: string;
  desertSageConfigPatch: DesertSageConfigPatch;
};

export type WizardSchema = {
  schema_version: typeof SCHEMA_VERSION;
  wizard_id: typeof WIZARD_ID;
  mode: 'hybrid_voice';
  archetype: ArchetypeId;
  archetype_config: Record<string, unknown>;
  teacher_context: {
    teacher_name: string;
    course_or_subject: string;
    grade_or_level: string;
    student_profile: string;
  };
  lesson_context: {
    lesson_title: string;
    topic_or_text: string;
    source_materials: string[];
    lesson_duration_minutes: number | null;
    lesson_scope: string;
  };
  learning_design: {
    learning_objective: string;
    success_criteria: string;
    core_open_question: string;
    opening_question: string;
    target_thinking_skills: string[];
  };
  student_thinking: {
    likely_misconceptions: string[];
    expected_student_responses: string[];
    sensitive_topics_or_risks: string[];
  };
  bot_behavior: {
    tone: string;
    allowed_scaffolding_level: string;
    should_give_direct_answers: boolean;
    when_to_give_hints: string;
    when_to_summarize: string;
    end_of_chat_behavior: string;
  };
  conversation_state_model: {
    state_mode: string;
    initial_state: string;
    current_state: string;
    max_states: number;
    state_list: string[];
    state_definitions: Record<string, StateDefinition>;
    transition_rules: TransitionRule[];
    recovery_rules: RecoveryRule[];
  };
  runtime_state: {
    turn_count: number;
    student_claim_present: boolean;
    support_present: boolean;
    alternative_view_considered: boolean;
    implication_present: boolean;
    reflection_complete: boolean;
    misconception_detected: boolean;
    follow_up_count: number;
  };
  constraints: {
    stay_within_lesson_scope: boolean;
    avoid_topics: string[];
    teacher_non_negotiables: string[];
  };
  quality_flags: {
    needs_follow_up: boolean;
    missing_fields: string[];
    ambiguous_fields: string[];
    contradictions: string[];
    invalid_state_definitions: string[];
    unsafe_transitions: string[];
  };
  outputs: {
    design_summary: string;
    final_chatbot_prompt: string;
  };
};
