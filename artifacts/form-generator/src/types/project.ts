export type FieldType =
  | 'text' | 'tel' | 'email' | 'number'
  | 'date' | 'textarea' | 'select' | 'checkbox';

export interface FormField {
  id          : string;
  arabicName  : string;
  jsKey       : string;
  excelCol    : string;
  type        : FieldType;
  placeholder : string;
  required    : boolean;
  hidden      : boolean;
  options     : string[];
  validation  : string[];
  step        : number;
  isAuto      ?: boolean;  // حقل تلقائي يُضاف بواسطة n8n
  autoPosition?: 'prefix' | 'suffix'; // prefix = أول الأعمدة، suffix = آخرها
}

export interface WizardStep {
  id      : string;
  title   : string;
  fields  : FormField[];
  isReview?: boolean;
}

export interface ExtraChannel {
  type       : 'slack' | 'telegram' | 'webhook';
  label      : string;
  credential : string;
  config     : Record<string, string>;
}

export interface N8nConfig {
  webhookPath     : string;
  spreadsheetId   : string;
  sheetName       : string;
  adminEmail      : string;
  gmailCredential : string;
  sheetsCredential: string;
  timezone        : string;
  emailTemplate   : 'corporate' | 'friendly' | 'minimal';
  enableUserEmail : boolean;
  extraChannels   : ExtraChannel[];
}

export interface ProjectConfig {
  orgName    : string;
  accentColor: string;
  logoEmoji  : string;
  fields     : FormField[];
  steps      : WizardStep[];
  n8n        : N8nConfig;
  createdAt  : string;
  version    : string;
}
