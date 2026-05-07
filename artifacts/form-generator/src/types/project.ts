export type FieldType =
  | 'text' | 'tel' | 'email' | 'number' | 'url'
  | 'date' | 'time' | 'textarea'
  | 'select' | 'radio' | 'checkbox' | 'multiselect' | 'rating';

export interface ValidationRule {
  type   : 'required' | 'min' | 'max' | 'minLength' | 'maxLength' | 'pattern';
  value ?: string | number;
  message: string;
}

export interface FormField {
  id          : string;
  arabicName  : string;
  jsKey       : string;
  excelCol    : string;
  type        : FieldType;
  placeholder : string;
  description : string;        // نص مساعد يظهر تحت الحقل
  required    : boolean;
  hidden      : boolean;
  options     : string[];
  validation  : string[];
  step        : number;
  minValue   ?: string;        // للأرقام والتواريخ والوقت
  maxValue   ?: string;
  maxRating  ?: number;        // لحقل التقييم (افتراضي 5)
  isAuto     ?: boolean;
  autoPosition?: 'prefix' | 'suffix';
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
