import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { SocraticWizard } from '@socratic-wizard/react';
import type { WizardSessionRecord, WizardAnalyticsEvent } from '@socratic-wizard/core';

const theme = createTheme({ palette: { mode: 'light' } });

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SocraticWizard
        auth={{ uid: 'dev-user', organizationId: 'dev-org', displayName: 'Dev Teacher' }}
        onSave={async (session: WizardSessionRecord) => {
          console.log('Session saved:', session);
        }}
        onAnalytics={(event: WizardAnalyticsEvent) => {
          console.log('Analytics:', event);
        }}
        onUploadDocument={async (file: File) => ({
          storagePath: `orgKnowledge/dev-org/wizard/${Date.now()}_${file.name}`,
          fileName: file.name,
        })}
      />
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
