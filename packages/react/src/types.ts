import type {
  ArchetypeId,
  BaselineMetadataForm,
  RawResponse,
  WizardAnalyticsEvent,
  WizardResult,
  WizardSchema,
  WizardSessionRecord,
} from '@socratic-wizard/core';

export type SocraticWizardHostProps = {
  auth: { uid: string; organizationId: string; displayName?: string };
  onSave?: (session: WizardSessionRecord) => Promise<void>;
  onAnalytics?: (event: WizardAnalyticsEvent) => void;
  onComplete?: (result: WizardResult) => void;
  onCancel?: () => void;
  apiBaseUrl?: string;
  onUploadDocument?: (file: File) => Promise<{ storagePath: string; fileName: string }>;
  variant?: 'full' | 'embed';
  initialArchetypeId?: ArchetypeId;
  skipClassifier?: boolean;
};

export type WizardStep =
  | 'classifier'
  | 'baseline'
  | 'intake'
  | 'upload'
  | 'normalize'
  | 'followup'
  | 'confirm'
  | 'export';

export type WizardSessionState = {
  step: WizardStep;
  archetypeId: ArchetypeId | null;
  schema: WizardSchema | null;
  baselineForm: BaselineMetadataForm | null;
  rawResponses: RawResponse[];
  intakeIndex: number;
  followUpField: string | null;
  followUpQuestion: string | null;
  isProcessing: boolean;
  error: string | null;
};

export { SocraticWizard } from './SocraticWizard.js';
