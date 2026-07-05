import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { ArchetypeDefinition } from '@socratic-wizard/core';

type ClassifierStepProps = {
  archetypes: ArchetypeDefinition[];
  onSelect: (id: ArchetypeDefinition['id']) => void;
  onCancel?: () => void;
};

export function ClassifierStep({ archetypes, onSelect, onCancel }: ClassifierStepProps) {
  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1 }}>
        What kind of chatbot are you building?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose an instructional archetype. Each has its own question pack and prompt template.
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
        {archetypes.map((a) => (
          <Card key={a.id} variant="outlined">
            <CardActionArea onClick={() => onSelect(a.id)}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600}>
                  {a.label}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {a.description}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
      {onCancel && (
        <Button sx={{ mt: 3 }} onClick={onCancel}>
          Cancel
        </Button>
      )}
    </Box>
  );
}
