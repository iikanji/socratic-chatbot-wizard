import { describe, expect, it } from 'vitest';
import { getArchetype, ARCHETYPE_LIST, getIntakeQuestions } from '../archetypes/registry.js';
import { applyAnswersToSchema } from '../normalize/applyAnswers.js';
import { applyBaselineMetadataToSchema } from '../questions/baselineMetadata.js';
import { validateSchema } from '../validation/validate.js';
import { buildWizardResult } from '../desertSageAdapter.js';

describe('archetype registry', () => {
  it('has all 9 archetypes', () => {
    expect(ARCHETYPE_LIST).toHaveLength(9);
  });

  it('excludes baseline questions from intake stepper', () => {
    const archetype = getArchetype('speech_planning_coach');
    const questions = getIntakeQuestions(archetype);
    expect(questions.every((q) => !q.id.startsWith('baseline_'))).toBe(true);
  });
});

describe('prompt generation', () => {
  it('generates a general socratic prompt', () => {
    const archetype = getArchetype('general_socratic');
    let schema = archetype.createSchema();
    schema = applyBaselineMetadataToSchema(schema, {
      schoolLevel: 'junior_high',
      grade: '8',
      courseOrSubject: 'US History',
      learnerProfile: 'mixed L1/L2',
      tone: 'encouraging',
      hintPolicy: 'after_2',
      sensitiveTopics: 'violence',
    });
    const questions = getIntakeQuestions(archetype);
    schema = applyAnswersToSchema(schema, questions, [
      { questionId: 'gs_topic', questionText: '', rawText: 'Civil War primary sources', capturedAt: new Date().toISOString() },
      { questionId: 'gs_objective', questionText: '', rawText: 'Analyze causes of the war', capturedAt: new Date().toISOString() },
      { questionId: 'gs_open_question', questionText: '', rawText: 'Was the Civil War inevitable?', capturedAt: new Date().toISOString() },
      { questionId: 'gs_opening', questionText: '', rawText: 'What do you think caused the Civil War?', capturedAt: new Date().toISOString() },
      { questionId: 'gs_misconceptions', questionText: '', rawText: 'slavery was not a cause', capturedAt: new Date().toISOString() },
      { questionId: 'gs_sources', questionText: '', rawText: 'textbook chapter 10', capturedAt: new Date().toISOString() },
      { questionId: 'gs_end', questionText: '', rawText: 'reflection', capturedAt: new Date().toISOString() },
      { questionId: 'gs_state_aware', questionText: '', rawText: 'yes', capturedAt: new Date().toISOString() },
    ]);
    validateSchema(schema);
    const result = buildWizardResult(schema);
    expect(result.finalChatbotPrompt).toContain('Civil War primary sources');
    expect(result.finalChatbotPrompt).toContain('Socratic Discussion Coach');
    expect(result.finalChatbotPrompt).toContain('Encouraging');
    expect(result.desertSageConfigPatch.systemInstructions).toContain('Civil War');
    expect(result.desertSageConfigPatch.greetingMessage).toContain('caused the Civil War');
  });
});
