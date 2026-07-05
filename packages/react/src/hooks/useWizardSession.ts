import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARCHETYPE_LIST,
  applyAnswersToSchema,
  applyBaselineMetadataToSchema,
  baselineFormToRawResponses,
  buildWizardResult,
  canAddFollowUp,
  getArchetype,
  getIntakeQuestions,
  getNextFollowUp,
  recordFollowUpAnswer,
  validateSchema,
  type ArchetypeId,
  type BaselineMetadataForm,
  type RawResponse,
  type WizardSchema,
} from '@socratic-wizard/core';
import type { SocraticWizardHostProps, WizardSessionState } from '../types.js';

function createSessionId() {
  return `wiz_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function createInitialState(host: SocraticWizardHostProps): WizardSessionState {
  const skipClassifier = host.skipClassifier && host.initialArchetypeId;
  if (skipClassifier && host.initialArchetypeId) {
    const archetype = getArchetype(host.initialArchetypeId);
    const schema = archetype.createSchema();
    if (host.auth.displayName) {
      schema.teacher_context.teacher_name = host.auth.displayName;
    }
    return {
      step: 'baseline',
      archetypeId: host.initialArchetypeId,
      schema,
      baselineForm: null,
      rawResponses: [],
      intakeIndex: 0,
      followUpField: null,
      followUpQuestion: null,
      isProcessing: false,
      error: null,
    };
  }
  return {
    step: 'classifier',
    archetypeId: null,
    schema: null,
    baselineForm: null,
    rawResponses: [],
    intakeIndex: 0,
    followUpField: null,
    followUpQuestion: null,
    isProcessing: false,
    error: null,
  };
}

export function useWizardSession(host: SocraticWizardHostProps) {
  const [state, setState] = useState<WizardSessionState>(() => createInitialState(host));
  const initializedArchetypeRef = useRef(host.initialArchetypeId);

  const sessionId = useMemo(() => createSessionId(), []);

  useEffect(() => {
    if (!host.skipClassifier || !host.initialArchetypeId) return;
    if (initializedArchetypeRef.current === host.initialArchetypeId) return;
    initializedArchetypeRef.current = host.initialArchetypeId;
    const archetype = getArchetype(host.initialArchetypeId);
    const schema = archetype.createSchema();
    if (host.auth.displayName) {
      schema.teacher_context.teacher_name = host.auth.displayName;
    }
    setState({
      step: 'baseline',
      archetypeId: host.initialArchetypeId,
      schema,
      baselineForm: null,
      rawResponses: [],
      intakeIndex: 0,
      followUpField: null,
      followUpQuestion: null,
      isProcessing: false,
      error: null,
    });
  }, [host.skipClassifier, host.initialArchetypeId, host.auth.displayName]);

  const selectArchetype = useCallback(
    (id: ArchetypeId) => {
      const archetype = getArchetype(id);
      const schema = archetype.createSchema();
      if (host.auth.displayName) {
        schema.teacher_context.teacher_name = host.auth.displayName;
      }
      host.onAnalytics?.({ type: 'archetype_selected', archetype: id });
      setState((s) => ({
        ...s,
        archetypeId: id,
        schema,
        baselineForm: null,
        step: 'baseline',
        intakeIndex: 0,
        rawResponses: [],
      }));
    },
    [host]
  );

  const submitBaselineMetadata = useCallback(
    (form: BaselineMetadataForm) => {
      if (!state.archetypeId || !state.schema) return;
      const baselineResponses = baselineFormToRawResponses(form);
      const schema = applyBaselineMetadataToSchema(state.schema, form);
      host.onAnalytics?.({ type: 'question_answered', questionId: 'baseline_card', archetype: state.archetypeId });
      setState((s) => ({
        ...s,
        schema,
        baselineForm: form,
        rawResponses: baselineResponses,
        step: 'intake',
        intakeIndex: 0,
      }));
    },
    [state.archetypeId, state.schema, host]
  );

  const intakeQuestions = useMemo(() => {
    if (!state.archetypeId) return [];
    return getIntakeQuestions(getArchetype(state.archetypeId));
  }, [state.archetypeId]);

  const currentQuestion = intakeQuestions[state.intakeIndex] ?? null;

  const finishIntake = useCallback(
    async (schema: WizardSchema, rawResponses: RawResponse[]) => {
      if (!state.archetypeId) return;
      const archetype = getArchetype(state.archetypeId);

      setState((s) => ({ ...s, isProcessing: true, error: null }));

      try {
        let merged = schema;
        if (host.apiBaseUrl) {
          const res = await fetch(host.apiBaseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ archetype: state.archetypeId, responses: rawResponses }),
          });
          if (res.ok) {
            const data = (await res.json()) as { partialSchema?: Partial<WizardSchema> };
            if (data.partialSchema) {
              merged = {
                ...schema,
                ...data.partialSchema,
                teacher_context: { ...schema.teacher_context, ...data.partialSchema.teacher_context },
                bot_behavior: { ...schema.bot_behavior, ...data.partialSchema.bot_behavior },
                archetype_config: { ...schema.archetype_config, ...data.partialSchema.archetype_config },
              };
            }
          }
        }

        validateSchema(merged);
        const followUp = getNextFollowUp(merged);
        setState((s) => ({
          ...s,
          schema: merged,
          rawResponses,
          isProcessing: false,
          step: followUp ? 'followup' : archetype.requiresDocumentUpload ? 'upload' : 'confirm',
          followUpField: followUp?.field ?? null,
          followUpQuestion: followUp?.question ?? null,
        }));
      } catch (err) {
        setState((s) => ({
          ...s,
          isProcessing: false,
          error: err instanceof Error ? err.message : 'Normalization failed',
        }));
      }
    },
    [state.archetypeId, host]
  );

  const submitAnswer = useCallback(
    async (rawText: string) => {
      if (!state.archetypeId || !state.schema || !currentQuestion) return;
      const response: RawResponse = {
        questionId: currentQuestion.id,
        questionText: currentQuestion.text,
        rawText,
        capturedAt: new Date().toISOString(),
      };
      host.onAnalytics?.({ type: 'question_answered', questionId: currentQuestion.id, archetype: state.archetypeId });

      const rawResponses = [...state.rawResponses.filter((r) => r.questionId !== currentQuestion.id), response];
      const nextIndex = state.intakeIndex + 1;
      const isLast = nextIndex >= intakeQuestions.length;

      let schema = applyAnswersToSchema(state.schema, intakeQuestions, rawResponses);

      if (!isLast) {
        setState((s) => ({ ...s, schema, rawResponses, intakeIndex: nextIndex }));
        return;
      }

      await finishIntake(schema, rawResponses);
    },
    [state, currentQuestion, intakeQuestions, host, finishIntake]
  );

  const submitFollowUp = useCallback(
    (answer: string) => {
      if (!state.schema || !state.followUpField) return;
      host.onAnalytics?.({ type: 'follow_up_triggered', field: state.followUpField });
      const schema = recordFollowUpAnswer(state.schema, state.followUpField, answer);
      validateSchema(schema);
      const followUp = canAddFollowUp(schema) ? getNextFollowUp(schema) : null;
      const archetype = state.archetypeId ? getArchetype(state.archetypeId) : null;
      setState((s) => ({
        ...s,
        schema,
        step: followUp ? 'followup' : archetype?.requiresDocumentUpload && !hasUploads(schema) ? 'upload' : 'confirm',
        followUpField: followUp?.field ?? null,
        followUpQuestion: followUp?.question ?? null,
      }));
    },
    [state, host]
  );

  const uploadDocument = useCallback(
    async (file: File) => {
      if (!state.schema || !host.onUploadDocument) return;
      const ref = await host.onUploadDocument(file);
      const cfg = state.schema.archetype_config as Record<string, unknown>;
      const refs = Array.isArray(cfg.knowledge_document_refs) ? [...(cfg.knowledge_document_refs as unknown[])] : [];
      refs.push(ref);
      const schema = {
        ...state.schema,
        archetype_config: { ...cfg, knowledge_document_refs: refs },
      };
      validateSchema(schema);
      setState((s) => ({ ...s, schema, step: 'confirm' }));
    },
    [state, host]
  );

  const skipUpload = useCallback(() => {
    setState((s) => ({ ...s, step: 'confirm' }));
  }, []);

  const updateSchema = useCallback((schema: WizardSchema) => {
    setState((s) => ({ ...s, schema }));
  }, []);

  const generateAndExport = useCallback(async () => {
    if (!state.schema || !state.archetypeId) return;
    const result = buildWizardResult(state.schema);
    host.onAnalytics?.({ type: 'wizard_completed', archetype: state.archetypeId });
    if (host.onSave) {
      await host.onSave({
        sessionId,
        schema: result.schema,
        rawResponses: state.rawResponses,
        organizationId: host.auth.organizationId,
        createdBy: host.auth.uid,
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      });
    }
    host.onComplete?.(result);
    setState((s) => ({
      ...s,
      schema: result.schema,
      step: host.variant === 'embed' ? 'confirm' : 'export',
    }));
  }, [state, host, sessionId]);

  const goBack = useCallback(() => {
    setState((s) => {
      if (s.step === 'intake' && s.intakeIndex > 0) {
        return { ...s, intakeIndex: s.intakeIndex - 1 };
      }
      if (s.step === 'intake') return { ...s, step: 'baseline', intakeIndex: 0 };
      if (s.step === 'baseline') return { ...s, step: 'classifier', archetypeId: null, schema: null, baselineForm: null };
      if (s.step === 'upload' || s.step === 'followup') {
        const lastIndex = Math.max(0, (s.archetypeId ? getIntakeQuestions(getArchetype(s.archetypeId)).length : 1) - 1);
        return { ...s, step: 'intake', intakeIndex: lastIndex };
      }
      if (s.step === 'confirm') {
        return {
          ...s,
          step: s.archetypeId && getArchetype(s.archetypeId).requiresDocumentUpload ? 'upload' : 'followup',
        };
      }
      return s;
    });
  }, []);

  return {
    state,
    sessionId,
    archetypes: ARCHETYPE_LIST,
    intakeQuestions,
    currentQuestion,
    selectArchetype,
    submitBaselineMetadata,
    submitAnswer,
    submitFollowUp,
    uploadDocument,
    skipUpload,
    updateSchema,
    generateAndExport,
    goBack,
  };
}

function hasUploads(schema: WizardSchema): boolean {
  const refs = (schema.archetype_config as Record<string, unknown>).knowledge_document_refs;
  return Array.isArray(refs) && refs.length > 0;
}
