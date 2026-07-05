import { useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { WizardSchema } from '@socratic-wizard/core';

type UploadStepProps = {
  schema: WizardSchema;
  onUpload: (file: File) => Promise<void>;
  onSkip: () => void;
  onBack: () => void;
};

export function UploadStep({ schema, onUpload, onSkip, onBack }: UploadStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const refs = (schema.archetype_config as Record<string, unknown>).knowledge_document_refs as
    | Array<{ fileName: string }>
    | undefined;

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Upload test materials
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Upload test papers, answer keys, rubrics, or model explanations. Files are stored in orgKnowledge (same as Desert Sage).
      </Typography>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
        onChange={async (e) => {
          const files = e.target.files;
          if (!files) return;
          for (const file of Array.from(files)) {
            await onUpload(file);
          }
          e.target.value = '';
        }}
      />
      <Button variant="outlined" onClick={() => inputRef.current?.click()} sx={{ mb: 2 }}>
        Choose files
      </Button>
      {refs && refs.length > 0 && (
        <List dense>
          {refs.map((r, i) => (
            <ListItem key={i}>
              <ListItemText primary={r.fileName} />
            </ListItem>
          ))}
        </List>
      )}
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button onClick={onBack}>Back</Button>
        <Button onClick={onSkip}>{refs?.length ? 'Continue' : 'Skip for now'}</Button>
      </Box>
    </Box>
  );
}
