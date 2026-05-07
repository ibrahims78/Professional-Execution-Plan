import { useUiStore, type AppStep } from '../../store/uiStore';
import { useProjectStore } from '../../store/projectStore';

const STEPS = [
  { label: 'الاستيراد',      step: 1 },
  { label: 'الحقول',         step: 2 },
  { label: 'إعدادات n8n',   step: 3 },
  { label: 'الـ Workflow',   step: 4 },
  { label: 'معاينة',         step: 5 },
];

export function Stepper() {
  const current = useUiStore(s => s.currentStep);
  const setStep = useUiStore(s => s.setStep);
  const config  = useProjectStore(s => s.config);

  if (current === 0) return null;

  return (
    <div style={{
      background: '#fff',
      borderBottom: '1px solid #E2E8F0',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      overflowX: 'auto',
      position: 'sticky',
      top: 58,
      zIndex: 100,
    }}>
      {STEPS.map((step, i) => {
        const stepNum  = step.step as AppStep;
        const isActive = stepNum === current;
        const isDone   = stepNum < current;
        const canClick = (isDone || stepNum <= current) && (!!config || stepNum <= 1);

        return (
          <div key={step.step} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : undefined }}>
            <button
              onClick={() => canClick && setStep(stepNum)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 5, padding: '13px 14px',
                border: 'none', background: 'none',
                cursor: canClick ? 'pointer' : 'default',
                borderBottom: isActive ? '2.5px solid #2563EB' : '2.5px solid transparent',
                marginBottom: '-1px',
                transition: 'all .2s',
                minWidth: 80,
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isActive
                  ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                  : isDone ? '#059669' : '#F1F5F9',
                color: (isActive || isDone) ? '#fff' : '#94A3B8',
                fontSize: isDone ? 12 : 11, fontWeight: 800,
                boxShadow: isActive ? '0 2px 8px rgba(37,99,235,.4)' : 'none',
                transition: 'all .25s',
                flexShrink: 0,
              }}>
                {isDone ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: 11, whiteSpace: 'nowrap',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#2563EB' : isDone ? '#059669' : '#94A3B8',
                transition: 'color .2s',
              }}>
                {step.label}
              </span>
            </button>

            {i < STEPS.length - 1 && (
              <div style={{
                flex: 1, height: 1.5, minWidth: 12,
                background: isDone
                  ? 'linear-gradient(90deg, #059669, #34D399)'
                  : '#E2E8F0',
                marginBottom: 4,
                transition: 'background .3s',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}
