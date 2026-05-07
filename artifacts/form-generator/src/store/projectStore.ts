import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProjectConfig, FormField, N8nConfig, ExtraChannel } from '../types/project';

interface ProjectStore {
  config  : ProjectConfig | null;
  isDirty : boolean;

  initProject      : (partial?: Partial<ProjectConfig>) => void;
  updateConfig     : (updates: Partial<ProjectConfig>) => void;
  updateN8nConfig  : (updates: Partial<N8nConfig>) => void;
  addField         : (field: FormField) => void;
  updateField      : (id: string, updates: Partial<FormField>) => void;
  removeField      : (id: string) => void;
  reorderFields    : (from: number, to: number) => void;
  addExtraChannel  : (channel: ExtraChannel) => void;
  removeExtraChannel: (type: string) => void;
  resetProject     : () => void;
  loadFromJson     : (json: string) => void;
}

const DEFAULT_N8N_CONFIG: N8nConfig = {
  webhookPath     : 'form-requests',
  spreadsheetId   : '',
  sheetName       : 'سجل الطلبات',
  adminEmail      : '',
  gmailCredential : 'Gmail Account',
  sheetsCredential: 'Google Sheets Account',
  timezone        : 'Asia/Damascus',
  emailTemplate   : 'corporate',
  enableUserEmail : true,
  extraChannels   : [],
};

/** الحقول التلقائية التي يضيفها n8n — قابلة للتعديل من المستخدم */
export const DEFAULT_AUTO_FIELDS: FormField[] = [
  {
    id          : 'auto-request-number',
    arabicName  : 'رقم الطلب',
    jsKey       : 'requestNumber',
    excelCol    : 'A',
    type        : 'text',
    placeholder : '',
    description : 'يُولَّد تلقائياً بواسطة n8n',
    required    : false,
    hidden      : true,
    options     : [],
    validation  : [],
    step        : 0,
    isAuto      : true,
    autoPosition: 'prefix',
  },
  {
    id          : 'auto-submission-date',
    arabicName  : 'تاريخ الإرسال',
    jsKey       : 'submissionDate',
    excelCol    : 'B',
    type        : 'date',
    placeholder : '',
    description : 'يُسجَّل تلقائياً عند استلام الطلب',
    required    : false,
    hidden      : true,
    options     : [],
    validation  : [],
    step        : 0,
    isAuto      : true,
    autoPosition: 'prefix',
  },
  {
    id          : 'auto-submission-time',
    arabicName  : 'وقت الإرسال',
    jsKey       : 'submissionTime',
    excelCol    : 'C',
    type        : 'time',
    placeholder : '',
    description : 'يُسجَّل تلقائياً عند استلام الطلب',
    required    : false,
    hidden      : true,
    options     : [],
    validation  : [],
    step        : 0,
    isAuto      : true,
    autoPosition: 'prefix',
  },
  {
    id          : 'auto-status',
    arabicName  : 'الحالة',
    jsKey       : 'status',
    excelCol    : 'آخر عمود',
    type        : 'select',
    placeholder : '',
    description : 'تبدأ بـ "جديد" ويعدّلها المسؤول يدوياً في Sheets',
    required    : false,
    hidden      : true,
    options     : ['جديد', 'قيد المعالجة', 'مكتمل', 'مرفوض'],
    validation  : [],
    step        : 0,
    isAuto      : true,
    autoPosition: 'suffix',
  },
  {
    id          : 'auto-admin-notes',
    arabicName  : 'ملاحظات المسؤول',
    jsKey       : 'adminNotes',
    excelCol    : 'آخر عمود + 1',
    type        : 'textarea',
    placeholder : '',
    description : 'يملؤها المسؤول يدوياً في Google Sheets',
    required    : false,
    hidden      : true,
    options     : [],
    validation  : [],
    step        : 0,
    isAuto      : true,
    autoPosition: 'suffix',
  },
];

function mergeAutoFields(existingFields: FormField[]): FormField[] {
  // إذا كانت الحقول التلقائية موجودة مسبقاً (من localStorage)، نحتفظ بها
  const hasAuto = existingFields.some(f => f.isAuto);
  if (hasAuto) return existingFields;
  return [...DEFAULT_AUTO_FIELDS, ...existingFields];
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set) => ({
      config  : null,
      isDirty : false,

      initProject: (partial = {}) => {
        const userFields = partial.fields || [];
        const fields = mergeAutoFields(userFields);
        const { fields: _removed, ...rest } = partial;
        set({
          config: {
            orgName    : '',
            accentColor: '#1565C0',
            logoEmoji  : '🏢',
            steps      : [],
            n8n        : { ...DEFAULT_N8N_CONFIG },
            createdAt  : new Date().toISOString(),
            version    : '1.0.0',
            ...rest,
            fields,
          },
          isDirty: false,
        });
      },

      updateConfig: (updates) => set((state) => ({
        config : state.config ? { ...state.config, ...updates } : null,
        isDirty: true,
      })),

      updateN8nConfig: (updates) => set((state) => ({
        config: state.config ? {
          ...state.config,
          n8n: { ...state.config.n8n, ...updates },
        } : null,
        isDirty: true,
      })),

      addField: (field) => set((state) => ({
        config: state.config ? {
          ...state.config,
          fields: [...state.config.fields, field],
        } : null,
        isDirty: true,
      })),

      updateField: (id, updates) => set((state) => ({
        config: state.config ? {
          ...state.config,
          fields: state.config.fields.map(f => f.id === id ? { ...f, ...updates } : f),
        } : null,
        isDirty: true,
      })),

      removeField: (id) => set((state) => ({
        config: state.config ? {
          ...state.config,
          fields: state.config.fields.filter(f => f.id !== id),
        } : null,
        isDirty: true,
      })),

      reorderFields: (from, to) => set((state) => {
        if (!state.config) return state;
        const fields = [...state.config.fields];
        const [moved] = fields.splice(from, 1);
        fields.splice(to, 0, moved);
        return { config: { ...state.config, fields }, isDirty: true };
      }),

      addExtraChannel: (channel) => set((state) => ({
        config: state.config ? {
          ...state.config,
          n8n: {
            ...state.config.n8n,
            extraChannels: [...state.config.n8n.extraChannels, channel],
          },
        } : null,
        isDirty: true,
      })),

      removeExtraChannel: (type) => set((state) => ({
        config: state.config ? {
          ...state.config,
          n8n: {
            ...state.config.n8n,
            extraChannels: state.config.n8n.extraChannels.filter(c => c.type !== type),
          },
        } : null,
        isDirty: true,
      })),

      resetProject: () => set({ config: null, isDirty: false }),

      loadFromJson: (json) => {
        try {
          const parsed = JSON.parse(json) as ProjectConfig;
          set({ config: parsed, isDirty: false });
        } catch {
          throw new Error('ملف JSON غير صالح');
        }
      },
    }),
    { name: 'form-gen-n8n-project', version: 2 }
  )
);
