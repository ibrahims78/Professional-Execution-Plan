import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';

export function Header() {
  const config  = useProjectStore(s => s.config);
  const isDirty = useProjectStore(s => s.isDirty);
  const reset   = useProjectStore(s => s.resetProject);
  const setStep = useUiStore(s => s.setStep);

  return (
    <header style={{
      background: '#1A1A2E',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 2px 8px rgba(0,0,0,.3)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <button
        onClick={() => { setStep(0); }}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'none', border: 'none', cursor: 'pointer', color: '#fff',
        }}
      >
        <span style={{ fontSize: 22 }}>⚡</span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: '#fff' }}>مولّد النماذج</div>
          <div style={{
            fontSize: 11,
            background: '#FF6D5A',
            color: '#fff',
            borderRadius: 4,
            padding: '1px 6px',
            display: 'inline-block',
            fontWeight: 600,
          }}>n8n Edition</div>
        </div>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {config && (
          <>
            <div style={{
              fontSize: 13,
              color: isDirty ? '#FFD54F' : '#81C784',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <span>{isDirty ? '⚠️' : '✅'}</span>
              <span>{isDirty ? 'تغييرات غير محفوظة' : 'محفوظ'}</span>
            </div>
            <button
              onClick={() => {
                if (confirm('هل تريد إعادة تعيين المشروع؟ سيتم فقدان جميع البيانات.')) {
                  reset();
                  setStep(0);
                }
              }}
              style={{
                background: 'rgba(255,255,255,.08)',
                border: '1px solid rgba(255,255,255,.15)',
                borderRadius: 6,
                color: '#AAB', fontSize: 13,
                padding: '5px 12px',
                cursor: 'pointer',
              }}
            >
              🔄 إعادة تعيين
            </button>
          </>
        )}
      </div>
    </header>
  );
}
