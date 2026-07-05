import type { RawResponse, WizardSchema } from '../types.js';

export const SCHOOL_LEVELS = [
  { value: 'elementary', label: 'Elementary' },
  { value: 'junior_high', label: 'Junior high' },
  { value: 'high_school', label: 'High school' },
  { value: 'secondary_school', label: 'Secondary school' },
  { value: 'university', label: 'University' },
] as const;

export const GRADES = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

export const TONE_OPTIONS = [
  { value: 'encouraging', label: 'Encouraging' },
  { value: 'neutral_probing', label: 'Neutral and probing' },
  { value: 'challenging', label: 'More challenging' },
] as const;

export const HINT_POLICY_OPTIONS = [
  { value: 'after_1', label: 'Reveal correct answer after 1 incorrect attempt' },
  { value: 'after_2', label: 'Reveal correct answer after 2 incorrect attempts' },
  { value: 'after_3', label: 'Reveal correct answer after 3 incorrect attempts' },
  { value: 'never_direct', label: 'Hints only — never give the direct answer' },
] as const;

export type SchoolLevel = (typeof SCHOOL_LEVELS)[number]['value'];
export type ToneOption = (typeof TONE_OPTIONS)[number]['value'];
export type HintPolicyOption = (typeof HINT_POLICY_OPTIONS)[number]['value'];

export type BaselineMetadataForm = {
  schoolLevel: SchoolLevel | '';
  grade: string;
  courseOrSubject: string;
  learnerProfile: string;
  tone: ToneOption | '';
  hintPolicy: HintPolicyOption | '';
  sensitiveTopics: string;
};

export const EMPTY_BASELINE_FORM: BaselineMetadataForm = {
  schoolLevel: '',
  grade: '',
  courseOrSubject: '',
  learnerProfile: '',
  tone: '',
  hintPolicy: '',
  sensitiveTopics: '',
};

function schoolLevelLabel(value: string): string {
  return SCHOOL_LEVELS.find((l) => l.value === value)?.label ?? value;
}

function toneLabel(value: string): string {
  return TONE_OPTIONS.find((t) => t.value === value)?.label ?? value;
}

function hintPolicyLabel(value: string): string {
  return HINT_POLICY_OPTIONS.find((h) => h.value === value)?.label ?? value;
}

export function formatGradeOrLevel(form: BaselineMetadataForm): string {
  const level = schoolLevelLabel(form.schoolLevel);
  if (form.schoolLevel === 'university') return level;
  if (form.grade) return `${level}, Grade ${form.grade}`;
  return level;
}

export function hintPolicyToSchema(hintPolicy: HintPolicyOption | ''): {
  when_to_give_hints: string;
  should_give_direct_answers: boolean;
} {
  const label = hintPolicyLabel(hintPolicy);
  if (hintPolicy === 'never_direct') {
    return {
      when_to_give_hints: 'Give hints and probing questions only; do not reveal the correct answer.',
      should_give_direct_answers: false,
    };
  }
  const attempts = hintPolicy === 'after_1' ? '1' : hintPolicy === 'after_2' ? '2' : '3';
  return {
    when_to_give_hints: label,
    should_give_direct_answers: true,
    ...(attempts ? {} : {}),
  };
}

export function applyBaselineMetadataToSchema(schema: WizardSchema, form: BaselineMetadataForm): WizardSchema {
  const hint = hintPolicyToSchema(form.hintPolicy);
  const topics = form.sensitiveTopics
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    ...schema,
    teacher_context: {
      ...schema.teacher_context,
      grade_or_level: formatGradeOrLevel(form),
      course_or_subject: form.courseOrSubject.trim(),
      student_profile: form.learnerProfile.trim(),
    },
    bot_behavior: {
      ...schema.bot_behavior,
      tone: toneLabel(form.tone),
      when_to_give_hints: hint.when_to_give_hints,
      should_give_direct_answers: hint.should_give_direct_answers,
    },
    constraints: {
      ...schema.constraints,
      teacher_non_negotiables: topics,
      avoid_topics: topics,
    },
    student_thinking: {
      ...schema.student_thinking,
      sensitive_topics_or_risks: topics,
    },
  };
}

export function baselineFormToRawResponses(form: BaselineMetadataForm): RawResponse[] {
  const capturedAt = new Date().toISOString();
  return [
    {
      questionId: 'baseline_school_level',
      questionText: 'School level',
      rawText: schoolLevelLabel(form.schoolLevel),
      capturedAt,
    },
    {
      questionId: 'baseline_grade',
      questionText: 'Grade',
      rawText: form.grade,
      capturedAt,
    },
    {
      questionId: 'baseline_course',
      questionText: 'Course or subject',
      rawText: form.courseOrSubject,
      capturedAt,
    },
    {
      questionId: 'baseline_learner_profile',
      questionText: 'Learner profile',
      rawText: form.learnerProfile,
      capturedAt,
    },
    {
      questionId: 'baseline_tone',
      questionText: 'Tone',
      rawText: toneLabel(form.tone),
      capturedAt,
    },
    {
      questionId: 'baseline_hints',
      questionText: 'Hint policy',
      rawText: hintPolicyLabel(form.hintPolicy),
      capturedAt,
    },
    {
      questionId: 'baseline_constraints',
      questionText: 'Non-negotiables / sensitive topics',
      rawText: form.sensitiveTopics,
      capturedAt,
    },
  ];
}

export function isBaselineFormValid(form: BaselineMetadataForm): boolean {
  if (!form.schoolLevel || !form.tone || !form.hintPolicy) return false;
  if (form.schoolLevel !== 'university' && !form.grade) return false;
  return true;
}
