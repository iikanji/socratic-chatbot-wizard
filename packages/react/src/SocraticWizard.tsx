import { useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { buildWizardResult } from '@socratic-wizard/core';
import type { SocraticWizardHostProps } from './types.js';
import { useWizardSession } from './hooks/useWizardSession.js';
import { ClassifierStep } from './steps/ClassifierStep.js';
import { BaselineMetadataStep } from './steps/BaselineMetadataStep.js';
import { IntakeStep } from './steps/IntakeStep.js';
import { FollowUpStep } from './steps/FollowUpStep.js';
import { UploadStep } from './steps/UploadStep.js';
import { ConfirmStep } from './steps/ConfirmStep.js';
import { ExportStep } from './steps/ExportStep.js';

const STEPS = ['Archetype', 'Questions', 'Review', 'Export'];

function stepIndex(step: string): number {
  if (step === 'classifier') return 0;
  if (step === 'baseline' || step === 'intake' || step === 'upload' || step === 'normalize' || step === 'followup') return 1;
  if (step === 'confirm') return 2;
  return 3;
}

export function SocraticWizard(props: SocraticWizardHostProps) {
  const wizard = useWizardSession(props);
  const { state } = wizard;
  const isEmbed = props.variant === 'embed';

  useEffect(() => {
    if (state.step === 'classifier') {
      props.onAnalytics?.({ type: 'wizard_started' });
    }
  }, [state.step, props]);

  const exportResult = state.schema ? buildWizardResult(state.schema) : null;

  return (
    <Box sx={{ maxWidth: isEmbed ? 'none' : 900, mx: 'auto', p: isEmbed ? 0 : { xs: 2, md: 3 } }}>
      {!isEmbed && (
        <>
          <Typography variant="h4" sx={{ mb: 1 }}>
            Socratic ChatBot Wizard
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create a copy-paste-ready Desert Sage prompt for your classroom chatbot.
          </Typography>

          <Stepper activeStep={stepIndex(state.step)} sx={{ mb: 4 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </>
      )}

      {state.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {state.error}
        </Alert>
      )}

      {state.isProcessing && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <CircularProgress size={20} />
          <Typography variant="body2">Processing your answers...</Typography>
        </Box>
      )}

      {state.step === 'classifier' && (
        <ClassifierStep archetypes={wizard.archetypes} onSelect={wizard.selectArchetype} onCancel={props.onCancel} />
      )}

      {state.step === 'baseline' && (
        <BaselineMetadataStep
          initialForm={state.baselineForm ?? undefined}
          onSubmit={wizard.submitBaselineMetadata}
          onBack={wizard.goBack}
        />
      )}

      {state.step === 'intake' && state.archetypeId && wizard.currentQuestion && (
        <IntakeStep
          question={wizard.currentQuestion}
          index={state.intakeIndex}
          total={wizard.intakeQuestions.length}
          isProcessing={state.isProcessing}
          onSubmit={wizard.submitAnswer}
          onBack={wizard.goBack}
        />
      )}

      {state.step === 'followup' && state.followUpQuestion && (
        <FollowUpStep question={state.followUpQuestion} onSubmit={wizard.submitFollowUp} onBack={wizard.goBack} />
      )}

      {state.step === 'upload' && state.schema && (
        <UploadStep
          schema={state.schema}
          onUpload={wizard.uploadDocument}
          onSkip={wizard.skipUpload}
          onBack={wizard.goBack}
        />
      )}

      {state.step === 'confirm' && state.schema && (
        <ConfirmStep
          schema={state.schema}
          onSchemaChange={wizard.updateSchema}
          onGenerate={wizard.generateAndExport}
          onBack={wizard.goBack}
          isProcessing={state.isProcessing}
        />
      )}

      {state.step === 'export' && exportResult && !isEmbed && (
        <ExportStep
          result={exportResult}
          onStartOver={() => {
            window.location.reload();
          }}
        />
      )}
    </Box>
  );
}
