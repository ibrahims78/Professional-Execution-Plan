import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';

export function Header() {
  const config  = useProjectStore(s => s.config);
  const isDirty = useProjectStore(s => s.isDirty);
  const reset   = useProjectStore(s => s.resetProject);
  const setStep = useUiStore(s => s.setStep);

  return (
    <header style={{
      background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      padding: '0 24px',
      height: 58,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 1px 3px rgba(0,0,0,.3), 0 4px 12px rgba(0,0,0,.12)',
      position: 'sticky',
      top: 0,
      zIndex: 200,
      borderBottom: '1px solid rgba(255,255,255,.05)',
    }}>
      {/* Logo */}
      <button
        onClick={() => setStep(0)}
        style={{
          display: 'flex', alignItems: 'center', gap: 11,
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '6px 0',
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 9,
          background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, flexShrink: 0,
          boxShadow: '0 2px 8px rgba(37,99,235,.5)',
        }}>
          ⚡
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#F8FAFC', letterSpacing: '-.01em' }}>
            مولّد النماذج الذكي
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <span style={{
              background: 'linear-gradient(135deg, #FF6D5A, #E55A47)',
              color: '#fff', borderRadius: 4,
              padding: '1px 7px', fontSize: 10, fontWeight: 800,
            }}>
              n8n v2
            </span>
          </div>
        </div>
      </button>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {config && (
          <>
            {config.orgName && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,.06)',
                border: '1px solid rgba(255,255,255,.1)',
                borderRadius: 7, padding: '4px 11px',
                fontSize: 12, color: '#94A3B8',
                maxWidth: 150,
              }}>
                <span>{config.logoEmoji}</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {config.orgName}
                </span>
              </div>
            )}

            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              fontSize: 11, color: isDirty ? '#FCD34D' : '#34D399',
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: isDirty ? '#FCD34D' : '#34D399',
                boxShadow: `0 0 5px ${isDirty ? '#FCD34D88' : '#34D39988'}`,
              }} />
              {isDirty ? 'معلّق' : 'محفوظ'}
            </div>

            <button
              onClick={() => {
                if (confirm('هل تريد البدء بمشروع جديد؟ ستُفقَد جميع البيانات الحالية.')) {
                  reset();
                  setStep(0);
                }
              }}
              style={{
                background: 'rgba(255,255,255,.05)',
                border: '1px solid rgba(255,255,255,.1)',
                borderRadius: 6, color: '#94A3B8',
                fontSize: 12, padding: '5px 12px',
                cursor: 'pointer', fontFamily: 'inherit',
                transition: 'all .2s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,.1)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,.05)'; }}
            >
              ↺ مشروع جديد
            </button>
          </>
        )}
      </div>
    </header>
  );
}
