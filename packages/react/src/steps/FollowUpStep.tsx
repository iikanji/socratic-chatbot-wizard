import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

type FollowUpStepProps = {
  question: string;
  onSubmit: (answer: string) => void;
  onBack: () => void;
};

export function FollowUpStep({ question, onSubmit, onBack }: FollowUpStepProps) {
  const [answer, setAnswer] = useState('');

  return (
    <Box>
      <Typography variant="overline" color="text.secondary">
        Follow-up (quick clarification)
      </Typography>
      <Typography variant="h6" sx={{ mb: 3, mt: 1 }}>
        {question}
      </Typography>
      <TextField fullWidth multiline minRows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button onClick={onBack}>Back</Button>
        <Button variant="contained" onClick={() => onSubmit(answer)} disabled={!answer.trim()}>
          Continue
        </Button>
      </Box>
    </Box>
  );
}
