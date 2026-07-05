import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import type { QuestionDef } from '@socratic-wizard/core';
import { useSpeechInput } from '../hooks/useSpeechInput.js';

type IntakeStepProps = {
  question: QuestionDef;
  index: number;
  total: number;
  isProcessing: boolean;
  onSubmit: (answer: string) => void;
  onBack: () => void;
};

export function IntakeStep({ question, index, total, isProcessing, onSubmit, onBack }: IntakeStepProps) {
  const [answer, setAnswer] = useState('');
  const { isListening, isSupported, startListening, stopListening } = useSpeechInput();

  const handleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((text) => setAnswer((prev) => (prev ? `${prev} ${text}` : text)));
    }
  };

  return (
    <Box>
      <LinearProgress variant="determinate" value={((index + 1) / total) * 100} sx={{ mb: 3 }} />
      <Typography variant="overline" color="text.secondary">
        Question {index + 1} of {total}
      </Typography>
      <Typography variant="h6" sx={{ mb: 3, mt: 1 }}>
        {question.text}
      </Typography>
      <TextField
        fullWidth
        multiline
        minRows={3}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Type your answer or use the microphone..."
        disabled={isProcessing}
      />
      <Box sx={{ display: 'flex', gap: 1, mt: 2, alignItems: 'center' }}>
        {isSupported && (
          <IconButton color={isListening ? 'error' : 'primary'} onClick={handleMic} disabled={isProcessing}>
            {isListening ? <MicOffIcon /> : <MicIcon />}
          </IconButton>
        )}
        <Box sx={{ flex: 1 }} />
        <Button onClick={onBack} disabled={isProcessing}>
          Back
        </Button>
        <Button variant="contained" onClick={() => onSubmit(answer)} disabled={!answer.trim() || isProcessing}>
          {index + 1 >= total ? 'Continue' : 'Next'}
        </Button>
      </Box>
    </Box>
  );
}
