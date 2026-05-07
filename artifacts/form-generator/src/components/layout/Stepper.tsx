import { useUiStore, type AppStep } from '../../store/uiStore';
import { useProjectStore } from '../../store/projectStore';

const STEPS = [
  { label: 'الاستيراد',    icon: '📂' },
  { label: 'تعديل الحقول', icon: '✏️' },
  { label: 'إعدادات n8n',  icon: '⚙️' },
  { label: 'معاينة',       icon: '👁' },
];

export function Stepper() {
  const current = useUiStore(s => s.currentStep);
  const setStep = useUiStore(s => s.setStep);
  const config  = useProjectStore(s => s.config);

  return (
    <div style={{
      background: '#fff',
      borderBottom: '1px solid #DDE3EF',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'stretch',
      overflowX: 'auto',
    }}>
      {STEPS.map((step, i) => {
        const stepNum   = (i + 1) as AppStep;
        const isActive  = stepNum === current;
        const isDone    = stepNum < current;
        const canClick  = isDone || (stepNum <= current);

        // لا يمكن الانتقال لخطوة تحرير بدون مشروع
        const disabled = !config && stepNum > 1;

        return (
          <button
            key={i}
            onClick={() => !disabled && canClick && setStep(stepNum)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '12px 20px',
              border: 'none', background: 'none',
              cursor: canClick && !disabled ? 'pointer' : 'default',
              borderBottom: isActive ? '3px solid #1565C0' : '3px solid transparent',
              transition: 'all .2s', minWidth: 110, gap: 4,
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: isActive ? '#1565C0' : isDone ? '#2E7D32' : '#F0F2F8',
              color: (isActive || isDone) ? '#fff' : '#8888AA',
              fontSize: isDone ? 16 : 14, fontWeight: 700,
              transition: 'all .2s',
            }}>
              {isDone ? '✓' : i + 1}
            </div>
            <span style={{
              fontSize: 12, fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap',
              color: isActive ? '#1565C0' : isDone ? '#2E7D32' : '#8888AA',
            }}>
              {step.icon} {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
