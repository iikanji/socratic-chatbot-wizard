import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { WizardResult } from '@socratic-wizard/core';

type ExportStepProps = {
  result: WizardResult;
  onStartOver: () => void;
};

export function ExportStep({ result, onStartOver }: ExportStepProps) {
  const [copied, setCopied] = useState(false);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(result.finalChatbotPrompt);
    setCopied(true);
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(result.schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socratic-wizard-${result.schema.archetype}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Your chatbot prompt is ready
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Copy this prompt into Desert Sage system instructions, or use the pre-fill option in Arizona AI tool creation.
      </Typography>
      <TextField fullWidth multiline minRows={14} value={result.finalChatbotPrompt} InputProps={{ readOnly: true }} sx={{ mb: 2, fontFamily: 'monospace', fontSize: 13 }} />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={copyPrompt}>
          Copy prompt
        </Button>
        <Button variant="outlined" onClick={downloadJson}>
          Download JSON
        </Button>
        <Button onClick={onStartOver}>Start over</Button>
      </Box>
      <Snackbar open={copied} autoHideDuration={3000} onClose={() => setCopied(false)}>
        <Alert severity="success">Prompt copied to clipboard</Alert>
      </Snackbar>
    </Box>
  );
}
