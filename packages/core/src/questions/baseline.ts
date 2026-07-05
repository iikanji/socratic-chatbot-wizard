import type { QuestionDef } from '../types.js';

export const BASELINE_METADATA_QUESTIONS: QuestionDef[] = [
  {
    id: 'baseline_grade',
    text: 'What grade level, course, or learner profile is this for?',
    schemaPaths: ['teacher_context.grade_or_level', 'teacher_context.student_profile'],
  },
  {
    id: 'baseline_course',
    text: 'What course or subject is this chatbot for?',
    schemaPaths: ['teacher_context.course_or_subject'],
  },
  {
    id: 'baseline_tone',
    text: 'How should the chatbot sound: encouraging, neutral and probing, or more challenging?',
    schemaPaths: ['bot_behavior.tone'],
  },
  {
    id: 'baseline_hints',
    text: 'When should the chatbot give hints, and when should it avoid direct answers?',
    schemaPaths: ['bot_behavior.when_to_give_hints', 'bot_behavior.should_give_direct_answers'],
  },
  {
    id: 'baseline_constraints',
    text: 'Are there any non-negotiables, sensitive topics, or topics the chatbot should avoid?',
    schemaPaths: [
      'constraints.teacher_non_negotiables',
      'constraints.avoid_topics',
      'student_thinking.sensitive_topics_or_risks',
    ],
  },
];

export const GENERAL_SOCRATIC_QUESTIONS: QuestionDef[] = [
  {
    id: 'gs_topic',
    text: 'What lesson, text, concept, or problem should this chatbot help students explore?',
    schemaPaths: ['lesson_context.topic_or_text', 'lesson_context.lesson_title'],
  },
  {
    id: 'gs_objective',
    text: 'What should students understand, question, or be able to explain by the end?',
    schemaPaths: ['learning_design.learning_objective', 'learning_design.success_criteria'],
  },
  {
    id: 'gs_open_question',
    text: 'What is the big open-ended question students should wrestle with?',
    schemaPaths: ['learning_design.core_open_question'],
  },
  {
    id: 'gs_opening',
    text: 'What is the best opening question for the chatbot to begin the discussion?',
    schemaPaths: ['learning_design.opening_question'],
  },
  {
    id: 'gs_misconceptions',
    text: 'What misconceptions, weak arguments, or oversimplifications do you expect from students?',
    schemaPaths: ['student_thinking.likely_misconceptions'],
  },
  {
    id: 'gs_sources',
    text: 'What source materials or boundaries should the chatbot stay within?',
    schemaPaths: ['lesson_context.source_materials', 'constraints.stay_within_lesson_scope'],
  },
  {
    id: 'gs_end',
    text: 'How should the chatbot end: summary, reflection, revised claim, or next-step prompt?',
    schemaPaths: ['bot_behavior.end_of_chat_behavior', 'bot_behavior.when_to_summarize'],
  },
  {
    id: 'gs_state_aware',
    text: 'Does this chatbot need state-aware behavior across phases such as clarification, evidence, counterview, synthesis, and reflection?',
    schemaPaths: ['conversation_state_model.state_mode'],
  },
];
