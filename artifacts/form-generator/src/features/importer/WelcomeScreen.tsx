import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { TEMPLATES } from '../../constants/templates';
import { v4 as uuid } from 'uuid';
import type { WizardStep } from '../../types/project';

export function WelcomeScreen() {
  const initProject = useProjectStore(s => s.initProject);
  const nextStep    = useUiStore(s => s.nextStep);

  function startWithTemplate(templateId: string) {
    const tpl = TEMPLATES.find(t => t.id === templateId);
    if (!tpl) return;
    const maxStep = Math.max(...tpl.fields.map(f => f.step), 1);
    const steps: WizardStep[] = Array.from({ length: maxStep }, (_, i) => ({
      id: uuid(), title: `الخطوة ${i + 1}`,
      fields: tpl.fields.filter(f => f.step === i + 1),
    }));
    initProject({ orgName: tpl.orgName, fields: tpl.fields, steps });
    nextStep();
  }

  function startBlank() {
    initProject({ orgName: '' });
    nextStep();
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 58px)', background: '#F1F5F9' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #0F2550 100%)',
        padding: '64px 24px 56px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: -100, right: -100, width: 380, height: 380, borderRadius: '50%', background: 'rgba(37,99,235,.1)' }} />
          <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,109,90,.07)' }} />
          <div style={{ position: 'absolute', top: '30%', left: '20%', width: 200, height: 200, borderRadius: '50%', background: 'rgba(37,99,235,.05)' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,109,90,.12)', border: '1px solid rgba(255,109,90,.25)',
            borderRadius: '9999px', padding: '6px 18px', marginBottom: 28,
          }}>
            <span style={{ fontSize: 13 }}>⚡</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#FF6D5A', letterSpacing: '.04em' }}>
              n8n EDITION — بدون كود
            </span>
          </div>

          <h1 style={{
            fontSize: 42, fontWeight: 900, color: '#F8FAFC',
            lineHeight: 1.15, marginBottom: 20, letterSpacing: '-.02em',
          }}>
            مولّد نماذج الطلبات
            <span style={{
              display: 'block',
              background: 'linear-gradient(90deg, #60A5FA 0%, #FF6D5A 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              الذكي
            </span>
          </h1>

          <p style={{
            fontSize: 16, color: '#94A3B8', lineHeight: 1.9, marginBottom: 36,
            maxWidth: 540, margin: '0 auto 36px',
          }}>
            حوّل ملف Excel إلى نموذج احترافي + Workflow جاهز لـ n8n في أقل من 20 دقيقة.
            يحفظ في Google Sheets ويرسل إشعارات لـ Gmail، Slack، Discord، SMS، WhatsApp.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={startBlank}
              style={{
                background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                color: '#fff', border: 'none', borderRadius: 10,
                padding: '14px 36px', fontSize: 16, fontWeight: 800,
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: '0 4px 20px rgba(37,99,235,.5)',
                display: 'flex', alignItems: 'center', gap: 8,
                transition: 'all .2s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'none'; }}
            >
              <span>📂</span> ابدأ — استورد Excel أو يدوياً
            </button>
          </div>

          {/* Mini stats */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 40, flexWrap: 'wrap' }}>
            {[
              { n: '20 دقيقة', label: 'من Excel لرابط شغّال' },
              { n: '7+ Nodes', label: 'workflow.json جاهز' },
              { n: '8 قنوات', label: 'إشعار متعددة' },
              { n: '4 قوالب', label: 'جاهزة للتخصيص' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#F8FAFC' }}>{s.n}</div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>
        {/* How it works */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 16, textAlign: 'center' }}>
            كيف يعمل؟
          </h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', overflowX: 'auto', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { icon: '📂', label: 'استيراد Excel', color: '#2563EB', bg: '#EFF6FF' },
              { icon: '✏️', label: 'تعديل الحقول', color: '#7C3AED', bg: '#F5F3FF' },
              { icon: '⚙️', label: 'إعداد n8n', color: '#059669', bg: '#ECFDF5' },
              { icon: '🔀', label: 'بناء Workflow', color: '#D97706', bg: '#FFFBEB' },
              { icon: '📦', label: 'تصدير', color: '#FF6D5A', bg: '#FFF4F2' },
            ].map((item, i, arr) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <div style={{
                  background: item.bg, border: `1.5px solid ${item.color}20`,
                  borderRadius: 10, padding: '12px 16px',
                  textAlign: 'center', minWidth: 100,
                }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{item.icon}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: item.color }}>{item.label}</div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ fontSize: 16, color: '#CBD5E1', fontWeight: 300 }}>←</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Templates */}
        <div className="card" style={{ padding: 28, marginBottom: 20 }}>
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A' }}>🗂️ ابدأ من قالب جاهز</h2>
            <p style={{ color: '#94A3B8', fontSize: 13, marginTop: 3 }}>4 قوالب مُعدَّة مسبقاً — اختر وعدّل وصدّر</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
            {TEMPLATES.map(t => (
              <button
                key={t.id}
                onClick={() => startWithTemplate(t.id)}
                style={{
                  background: '#F8FAFC', border: '1.5px solid #E2E8F0',
                  borderRadius: 12, padding: '20px 14px',
                  cursor: 'pointer', textAlign: 'center',
                  fontFamily: 'inherit', transition: 'all .2s',
                }}
                onMouseEnter={e => {
                  const b = e.currentTarget as HTMLButtonElement;
                  b.style.borderColor = '#2563EB';
                  b.style.background = '#EFF6FF';
                  b.style.transform = 'translateY(-3px)';
                  b.style.boxShadow = '0 6px 16px rgba(37,99,235,.15)';
                }}
                onMouseLeave={e => {
                  const b = e.currentTarget as HTMLButtonElement;
                  b.style.borderColor = '#E2E8F0';
                  b.style.background = '#F8FAFC';
                  b.style.transform = 'none';
                  b.style.boxShadow = 'none';
                }}
              >
                <div style={{ fontSize: 30, marginBottom: 8 }}>{t.icon}</div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{t.name}</div>
                <div style={{ color: '#94A3B8', fontSize: 11, marginTop: 4 }}>{t.fields.length} حقل</div>
              </button>
            ))}
          </div>
        </div>

        {/* Why n8n */}
        <div style={{
          background: 'linear-gradient(135deg, #FFF4F2 0%, #FFF8F7 100%)',
          border: '1px solid #FECACA',
          borderRadius: 12, padding: '20px 24px',
        }}>
          <div style={{ fontWeight: 800, color: '#FF6D5A', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            🔥 لماذا n8n؟
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            {[
              'CORS كامل — رقم الطلب يصل لصفحة النجاح',
              'إشعارات لـ Slack، Discord، Teams، SMS، WhatsApp',
              'واجهة مرئية لتتبع كل تنفيذ',
              'مفتوح المصدر — استضافة ذاتية مجانية أو n8n.cloud',
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#475569', alignItems: 'flex-start' }}>
                <span style={{ color: '#FF6D5A', fontWeight: 700, flexShrink: 0 }}>✦</span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
