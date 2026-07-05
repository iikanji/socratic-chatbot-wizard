import type { RawResponse, WizardSchema } from '../types.js';
import type { QuestionDef } from '../types.js';

function setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object' || current[key] === null) {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  current[keys[keys.length - 1]] = value;
}

function parseValue(path: string, raw: string): unknown {
  const lower = raw.trim().toLowerCase();
  if (path.endsWith('should_give_direct_answers')) {
    return lower.includes('yes') || lower.includes('allow') || lower.includes('direct');
  }
  if (path.endsWith('stay_within_lesson_scope')) {
    return !lower.includes('no') && !lower.includes('open');
  }
  if (
    path.includes('misconceptions') ||
    path.includes('criteria') ||
    path.includes('source_materials') ||
    path.includes('avoid_topics') ||
    path.includes('non_negotiables') ||
    path.includes('sensitive_topics') ||
    path.includes('feedback_priority') ||
    path.includes('reading_lenses') ||
    path.includes('priority_dimensions') ||
    path.includes('document_types') ||
    path.includes('representations')
  ) {
    return raw.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  }
  return raw.trim();
}

export function applyAnswersToSchema(
  schema: WizardSchema,
  questions: QuestionDef[],
  responses: RawResponse[]
): WizardSchema {
  const responseMap = new Map(responses.map((r) => [r.questionId, r.rawText]));
  const clone = structuredClone(schema) as unknown as Record<string, unknown>;

  for (const q of questions) {
    const answer = responseMap.get(q.id);
    if (!answer?.trim()) continue;
    for (const path of q.schemaPaths) {
      setNestedValue(clone, path, parseValue(path, answer));
    }
  }

  return clone as unknown as WizardSchema;
}

export type NormalizeRequest = {
  archetype: string;
  responses: Array<{ questionId: string; questionText: string; rawText: string }>;
};

export type NormalizeResponse = {
  partialSchema: Partial<WizardSchema>;
};
