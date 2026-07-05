import type { WizardSchema } from '../types.js';
import { MAX_FOLLOW_UPS } from '../types.js';

const FOLLOW_UP_TEMPLATES: Record<string, string> = {
  'lesson_context.topic_or_text': 'Could you be more specific about the lesson, text, or concept students should explore?',
  'learning_design.learning_objective': 'What exactly should students understand or be able to explain by the end?',
  'learning_design.opening_question': 'What is a concrete opening question the chatbot could ask to start the discussion?',
  'teacher_context.grade_or_level': 'What grade level or learner profile should the chatbot assume?',
  'archetype_config.speech_type': 'What type of speech are students preparing?',
  'archetype_config.audience_type': 'Who is the intended audience for this speech?',
  'archetype_config.knowledge_document_refs': 'Please upload at least one test or answer key document.',
  'archetype_config.target_concept': 'What is the specific STEM concept students are learning?',
  'archetype_config.misconceptions': 'What misconceptions do you commonly see about this concept?',
  'archetype_config.assignment_prompt': 'What is the exact essay assignment prompt?',
  'archetype_config.criteria': 'What criteria should the rubric assess? Please list at least two.',
};

export type FollowUpQuestion = {
  field: string;
  question: string;
};

export function getNextFollowUp(schema: WizardSchema): FollowUpQuestion | null {
  if (schema.runtime_state.follow_up_count >= MAX_FOLLOW_UPS) return null;

  const fields = [
    ...schema.quality_flags.missing_fields,
    ...schema.quality_flags.ambiguous_fields,
  ];

  for (const field of fields) {
    const question = FOLLOW_UP_TEMPLATES[field] ?? `Could you clarify: ${field.replace(/\./g, ' → ')}?`;
    return { field, question };
  }

  if (schema.quality_flags.contradictions.length > 0) {
    return {
      field: 'contradictions',
      question: `There seems to be a conflict in your settings: ${schema.quality_flags.contradictions[0]}. How would you like to resolve this?`,
    };
  }

  return null;
}

export function recordFollowUpAnswer(schema: WizardSchema, field: string, answer: string): WizardSchema {
  schema.runtime_state.follow_up_count += 1;

  if (field === 'contradictions') {
    schema.quality_flags.contradictions = [];
  } else if (schema.quality_flags.missing_fields.includes(field)) {
    schema.quality_flags.missing_fields = schema.quality_flags.missing_fields.filter((f) => f !== field);
    setField(schema, field, answer);
  } else if (schema.quality_flags.ambiguous_fields.includes(field)) {
    schema.quality_flags.ambiguous_fields = schema.quality_flags.ambiguous_fields.filter((f) => f !== field);
    setField(schema, field, answer);
  }

  schema.quality_flags.needs_follow_up =
    schema.quality_flags.missing_fields.length > 0 ||
    schema.quality_flags.ambiguous_fields.length > 0 ||
    schema.quality_flags.contradictions.length > 0;

  return schema;
}

function setField(schema: WizardSchema, path: string, value: string): void {
  const keys = path.split('.');
  let current: Record<string, unknown> = schema as unknown as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  const lastKey = keys[keys.length - 1];
  if (lastKey.startsWith('likely_') || lastKey === 'criteria' || lastKey === 'misconceptions' || lastKey === 'reading_lenses' || lastKey === 'priority_dimensions' || lastKey === 'feedback_priority' || lastKey === 'document_types') {
    current[lastKey] = value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  } else {
    current[lastKey] = value;
  }
}
