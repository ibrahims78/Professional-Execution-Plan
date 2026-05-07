import { create } from 'zustand';

export type AppStep = 0 | 1 | 2 | 3 | 4 | 5;

interface UiStore {
  currentStep    : AppStep;
  editingFieldId : string | null;
  previewDevice  : 'desktop' | 'mobile';
  previewTab     : 'form' | 'workflow' | 'export';
  showJsonModal  : boolean;

  setStep         : (step: AppStep) => void;
  nextStep        : () => void;
  prevStep        : () => void;
  setEditingField : (id: string | null) => void;
  setPreviewDevice: (device: 'desktop' | 'mobile') => void;
  setPreviewTab   : (tab: 'form' | 'workflow' | 'export') => void;
  setShowJsonModal: (show: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  currentStep    : 0,
  editingFieldId : null,
  previewDevice  : 'desktop',
  previewTab     : 'form',
  showJsonModal  : false,

  setStep : (step) => set({ currentStep: step }),
  nextStep: () => set((s) => ({ currentStep: Math.min(5, s.currentStep + 1) as AppStep })),
  prevStep: () => set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) as AppStep })),

  setEditingField : (id) => set({ editingFieldId: id }),
  setPreviewDevice: (device) => set({ previewDevice: device }),
  setPreviewTab   : (tab) => set({ previewTab: tab }),
  setShowJsonModal: (show) => set({ showJsonModal: show }),
}));
