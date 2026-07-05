# Socratic ChatBot Wizard

Teacher-facing setup flow for creating classroom chatbots that guide students through disciplined questioning. Produces copy-paste-ready Desert Sage prompts and structured schema v2 records.

## Monorepo structure

- `packages/core` — schema v2, 9 archetype packs, validation, prompt rendering, Desert Sage adapter
- `packages/react` — MUI wizard UI (`SocraticWizard` component)
- `apps/dev-shell` — local demo without Arizona AI

## Quick start

```bash
npm install
npm run dev          # dev shell at http://localhost:5180
npm test
npm run build
```

## Arizona AI integration

The wizard is linked into [Arizona AI v.2](https://github.com/iikanji/arizona-ai-v2) via Vite aliases:

- Route: `/dashboard/socratic-wizard`
- Cloud Function: `socraticWizardNormalize`
- Tool creation: **Use Socratic Wizard** on Desert Sage template pre-fills config

## Archetypes (9)

1. General Socratic Discussion Bot
2. Speech Planning Coach
3. Speech Draft Revision Coach
4. Test Revision Coach (orgKnowledge uploads)
5. Close Reading Coach
6. Conceptual Misconception Coach (STEM)
7. Essay Planning Coach
8. Argument Quality Coach
9. Rubric & Feedback Script Builder

## Host API

```tsx
<SocraticWizard
  auth={{ uid, organizationId, displayName }}
  onSave={saveSession}
  onAnalytics={track}
  onComplete={handleResult}
  apiBaseUrl="/api/socraticWizardNormalize"
  onUploadDocument={uploadToOrgKnowledge}
/>
```
