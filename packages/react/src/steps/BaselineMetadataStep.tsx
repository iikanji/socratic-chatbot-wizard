import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  EMPTY_BASELINE_FORM,
  GRADES,
  HINT_POLICY_OPTIONS,
  SCHOOL_LEVELS,
  TONE_OPTIONS,
  isBaselineFormValid,
  type BaselineMetadataForm,
} from '@socratic-wizard/core';

type BaselineMetadataStepProps = {
  initialForm?: BaselineMetadataForm;
  onSubmit: (form: BaselineMetadataForm) => void;
  onBack: () => void;
};

export function BaselineMetadataStep({ initialForm, onSubmit, onBack }: BaselineMetadataStepProps) {
  const [form, setForm] = useState<BaselineMetadataForm>(initialForm ?? EMPTY_BASELINE_FORM);

  const showGrade = form.schoolLevel !== '' && form.schoolLevel !== 'university';
  const valid = isBaselineFormValid(form);

  const update = <K extends keyof BaselineMetadataForm>(key: K, value: BaselineMetadataForm[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'schoolLevel' && value === 'university') {
        next.grade = '';
      }
      return next;
    });
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          Class & chatbot setup
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Quick basics for every chatbot — one card, then archetype-specific questions.
        </Typography>

        <Stack spacing={2.5}>
          <Typography variant="subtitle2">Grade level & learner profile</Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <FormControl fullWidth required>
              <InputLabel id="school-level-label">School level</InputLabel>
              <Select
                labelId="school-level-label"
                label="School level"
                value={form.schoolLevel}
                onChange={(e) => update('schoolLevel', e.target.value as BaselineMetadataForm['schoolLevel'])}
              >
                {SCHOOL_LEVELS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {showGrade && (
              <FormControl fullWidth required>
                <InputLabel id="grade-label">Grade</InputLabel>
                <Select
                  labelId="grade-label"
                  label="Grade"
                  value={form.grade}
                  onChange={(e) => update('grade', e.target.value)}
                >
                  {GRADES.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>

          <TextField
            label="Course / subject"
            value={form.courseOrSubject}
            onChange={(e) => update('courseOrSubject', e.target.value)}
            placeholder="e.g. US History, EFL Writing"
            fullWidth
            size="small"
          />

          <TextField
            label="Learner profile"
            value={form.learnerProfile}
            onChange={(e) => update('learnerProfile', e.target.value)}
            placeholder="e.g. mixed L1/L2, honors section"
            fullWidth
            size="small"
          />

          <Typography variant="subtitle2" sx={{ pt: 1 }}>
            Chatbot behavior
          </Typography>

          <FormControl fullWidth required>
            <InputLabel id="tone-label">Tone</InputLabel>
            <Select
              labelId="tone-label"
              label="Tone"
              value={form.tone}
              onChange={(e) => update('tone', e.target.value as BaselineMetadataForm['tone'])}
            >
              {TONE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth required>
            <InputLabel id="hint-policy-label">Hint policy</InputLabel>
            <Select
              labelId="hint-policy-label"
              label="Hint policy"
              value={form.hintPolicy}
              onChange={(e) => update('hintPolicy', e.target.value as BaselineMetadataForm['hintPolicy'])}
            >
              {HINT_POLICY_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Non-negotiables / sensitive topics"
            value={form.sensitiveTopics}
            onChange={(e) => update('sensitiveTopics', e.target.value)}
            placeholder="Topics to avoid or handle carefully"
            fullWidth
            size="small"
            multiline
            minRows={2}
          />
        </Stack>

        <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
          <Button onClick={onBack}>Back</Button>
          <Box sx={{ flex: 1 }} />
          <Button variant="contained" disabled={!valid} onClick={() => onSubmit(form)}>
            Continue
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
