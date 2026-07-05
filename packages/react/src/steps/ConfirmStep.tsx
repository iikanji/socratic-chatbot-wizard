import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { WizardSchema } from '@socratic-wizard/core';

type ConfirmStepProps = {
  schema: WizardSchema;
  onSchemaChange: (schema: WizardSchema) => void;
  onGenerate: () => void;
  onBack: () => void;
  isProcessing?: boolean;
};

export function ConfirmStep({ schema, onSchemaChange, onGenerate, onBack, isProcessing }: ConfirmStepProps) {
  const summary = [
    `Archetype: ${schema.archetype}`,
    `Grade: ${schema.teacher_context.grade_or_level}`,
    `Topic: ${schema.lesson_context.topic_or_text}`,
    `Objective: ${schema.learning_design.learning_objective}`,
    `Tone: ${schema.bot_behavior.tone}`,
  ].join('\n');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Review your design
      </Typography>
      <TextField
        fullWidth
        multiline
        minRows={10}
        value={summary}
        onChange={(e) => {
          const lines = e.target.value.split('\n');
          const updated = { ...schema };
          for (const line of lines) {
            if (line.startsWith('Grade:')) updated.teacher_context.grade_or_level = line.replace('Grade:', '').trim();
            if (line.startsWith('Topic:')) updated.lesson_context.topic_or_text = line.replace('Topic:', '').trim();
            if (line.startsWith('Objective:')) updated.learning_design.learning_objective = line.replace('Objective:', '').trim();
            if (line.startsWith('Tone:')) updated.bot_behavior.tone = line.replace('Tone:', '').trim();
          }
          onSchemaChange(updated);
        }}
        sx={{ mb: 2, fontFamily: 'monospace' }}
      />
      {schema.quality_flags.missing_fields.length > 0 && (
        <Typography variant="body2" color="warning.main" sx={{ mb: 2 }}>
          Missing: {schema.quality_flags.missing_fields.join(', ')}
        </Typography>
      )}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button onClick={onBack} disabled={isProcessing}>
          Back
        </Button>
        <Button variant="contained" onClick={onGenerate} disabled={isProcessing}>
          Generate prompt
        </Button>
      </Box>
    </Box>
  );
}
