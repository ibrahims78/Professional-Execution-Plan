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
      id   : uuid(),
      title: `الخطوة ${i + 1}`,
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
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      {/* شرح النظام */}
      <div style={{
        background: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)',
        borderRadius: 14,
        padding: '28px 32px',
        color: '#fff',
        marginBottom: 28,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span style={{ fontSize: 36 }}>⚡</span>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>
                مولّد نماذج الطلبات الذكي
              </h1>
              <div style={{
                display: 'inline-block',
                background: '#FF6D5A',
                borderRadius: 6,
                padding: '2px 10px',
                fontSize: 12,
                fontWeight: 700,
                marginTop: 4,
              }}>
                n8n Edition — بدون كود
              </div>
            </div>
          </div>
          <p style={{ opacity: .85, lineHeight: 1.8, marginBottom: 20, fontSize: 15 }}>
            حوّل ملف Excel إلى نموذج احترافي + workflow جاهز لـ n8n في أقل من 20 دقيقة.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 16,
          }}>
            {[
              { icon: '📂', label: 'Excel', arrow: '→' },
              { icon: '⚡', label: 'المولّد', arrow: '→' },
              { icon: '📄', label: 'form.html', arrow: '' },
            ].map((item, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,.12)',
                borderRadius: 10,
                padding: '14px 16px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 28 }}>{item.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{item.label}</div>
                {item.arrow && <div style={{ fontSize: 20, opacity: .7 }}>{item.arrow}</div>}
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 16,
            background: 'rgba(255,255,255,.1)',
            borderRadius: 10,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}>
            <span style={{ fontSize: 20 }}>📋</span>
            <div>
              <strong>workflow.json</strong> جاهز للاستيراد مباشرة في n8n<br/>
              <span style={{ opacity: .75, fontSize: 13 }}>
                يحفظ في Google Sheets + يرسل إيميلات + يدعم CORS الكامل
              </span>
            </div>
          </div>

          <div style={{
            marginTop: 12,
            display: 'flex', alignItems: 'center', gap: 8,
            opacity: .75, fontSize: 13,
          }}>
            <span>⚙️</span>
            <span>متطلب واحد فقط: n8n instance جاهز (ذاتي أو n8n.cloud)</span>
          </div>
        </div>

        {/* زخرفة خلفية */}
        <div style={{
          position: 'absolute', top: -40, left: -40,
          width: 200, height: 200,
          borderRadius: '50%',
          background: 'rgba(255,255,255,.05)',
        }} />
      </div>

      {/* قسم الاختيار */}
      <div style={{
        background: '#fff',
        borderRadius: 14,
        padding: '28px',
        boxShadow: '0 4px 24px rgba(21,101,192,.10)',
        marginBottom: 20,
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1A1A2E', marginBottom: 8 }}>
          📂 استورد ملف Excel
        </h2>
        <p style={{ color: '#555577', fontSize: 14, marginBottom: 20 }}>
          سيتم استخراج أسماء الأعمدة وتحويلها إلى حقول نموذج تلقائياً
        </p>
        <button
          onClick={startBlank}
          style={{
            background: '#1565C0',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '13px 28px',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            width: '100%',
            transition: 'all .2s',
          }}
        >
          📂 استورد ملف Excel أو ابدأ يدوياً ←
        </button>
      </div>

      {/* القوالب الجاهزة */}
      <div style={{
        background: '#fff',
        borderRadius: 14,
        padding: '28px',
        boxShadow: '0 4px 24px rgba(21,101,192,.10)',
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1A1A2E', marginBottom: 6 }}>
          🗂️ أو ابدأ من قالب جاهز
        </h2>
        <p style={{ color: '#555577', fontSize: 14, marginBottom: 20 }}>
          4 قوالب مُعدَّة مسبقاً للجهات الأكثر شيوعاً
        </p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
        }}>
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => startWithTemplate(t.id)}
              style={{
                background: '#F4F6FB',
                border: '2px solid #DDE3EF',
                borderRadius: 12,
                padding: '18px 16px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all .2s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#1565C0';
                (e.currentTarget as HTMLButtonElement).style.background = '#E3F2FD';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#DDE3EF';
                (e.currentTarget as HTMLButtonElement).style.background = '#F4F6FB';
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>{t.icon}</div>
              <div style={{ fontWeight: 700, color: '#1A1A2E', fontSize: 14 }}>{t.name}</div>
              <div style={{ color: '#8888AA', fontSize: 12, marginTop: 4 }}>
                {t.fields.length} حقل
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* مزايا n8n */}
      <div style={{
        marginTop: 20,
        background: '#FFF0EE',
        border: '1px solid #FFCDC9',
        borderRadius: 12,
        padding: '16px 20px',
      }}>
        <div style={{
          fontWeight: 700, color: '#FF6D5A', marginBottom: 10,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>🔥</span> لماذا n8n؟
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 8,
        }}>
          {[
            'CORS كامل — قراءة رقم الطلب من الـ Backend',
            'لا حدود للبريد — إرسال غير محدود',
            'واجهة مرئية لتتبع كل execution',
            '400+ خدمة (Slack, Telegram, SMS...)',
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', gap: 8, alignItems: 'flex-start',
              fontSize: 13, color: '#555577',
            }}>
              <span style={{ color: '#FF6D5A', flexShrink: 0 }}>✦</span>
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
