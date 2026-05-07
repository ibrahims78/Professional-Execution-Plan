import { useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import {
  buildAndDownloadZip,
  downloadWorkflowJson,
  downloadFormHtml,
  downloadInstructions,
} from '../../lib/zipBuilder';

export function ExporterScreen() {
  const config    = useProjectStore(s => s.config);
  const resetProj = useProjectStore(s => s.resetProject);
  const setStep   = useUiStore(s => s.setStep);
  const setTab    = useUiStore(s => s.setPreviewTab);

  const [downloading, setDownloading] = useState<string | null>(null);

  if (!config) return null;

  const visibleFields = config.fields.filter(f => !f.hidden);
  const n8n = config.n8n;
  const channelCount = n8n.extraChannels.length;

  async function handleDownloadZip() {
    setDownloading('zip');
    try {
      await buildAndDownloadZip(config!);
    } catch (e) {
      alert('حدث خطأ: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div>
      {/* Success banner */}
      <div style={{
        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        borderRadius: 14, padding: '28px 32px',
        color: '#fff', marginBottom: 20,
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(5,150,105,.3)',
      }}>
        <div style={{ fontSize: 52, marginBottom: 10 }}>🎉</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
          مشروعك جاهز للتنزيل!
        </h2>
        <p style={{ opacity: .9, fontSize: 14, lineHeight: 1.7 }}>
          حمّل الحزمة الكاملة وابدأ الإعداد في أقل من 20 دقيقة
        </p>
      </div>

      {/* Package contents */}
      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
          📦 محتوى الحزمة
        </h3>
        {[
          { icon: '📄', file: 'form.html',           desc: 'النموذج الاحترافي — ارفعه على Netlify مباشرة',      c: '#EFF6FF', b: '#BFDBFE' },
          { icon: '📋', file: 'workflow.json',        desc: `ملف n8n جاهز — ${7 + channelCount} nodes مُعدَّة`, c: '#FFF4F2', b: '#FECACA' },
          { icon: '📖', file: 'تعليمات-الإعداد.md',  desc: 'دليل إعداد مُخصَّص لمشروعك خطوة بخطوة',            c: '#ECFDF5', b: '#A7F3D0' },
          { icon: '⚙️', file: 'project-config.json', desc: 'لاستئناف التعديل في التطبيق لاحقاً',               c: '#F8FAFC', b: '#E2E8F0' },
        ].map(item => (
          <div key={item.file} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 14px',
            background: item.c, border: `1px solid ${item.b}`,
            borderRadius: 9, marginBottom: 8,
          }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0F172A', fontFamily: 'monospace' }}>{item.file}</div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{item.desc}</div>
            </div>
            <span style={{ fontSize: 16, color: '#059669', flexShrink: 0 }}>✓</span>
          </div>
        ))}
      </div>

      {/* Project summary */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>
          📊 ملخص المشروع
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
          {[
            { label: 'الجهة',    value: config.orgName || '—' },
            { label: 'الحقول',   value: `${visibleFields.length} حقل` },
            { label: 'Webhook',  value: `/${n8n.webhookPath}`, mono: true },
            { label: 'الورقة',   value: n8n.sheetName },
            { label: 'القنوات',  value: `${channelCount + 1} إشعار`, color: '#059669' },
          ].map(item => (
            <div key={item.label} style={{
              background: '#F8FAFC', borderRadius: 9,
              padding: '10px 12px', border: '1px solid #E2E8F0',
            }}>
              <div style={{ fontSize: 10, color: '#94A3B8', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                {item.label}
              </div>
              <div style={{
                fontWeight: 700, fontSize: 13,
                color: item.color || '#0F172A',
                fontFamily: item.mono ? 'monospace' : 'inherit',
                wordBreak: 'break-all',
              }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Download buttons */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <button
          onClick={handleDownloadZip}
          disabled={downloading === 'zip'}
          className="btn-primary"
          style={{
            width: '100%', fontSize: 17, padding: '16px',
            marginBottom: 14, opacity: downloading === 'zip' ? .7 : 1,
          }}
        >
          {downloading === 'zip' ? '⏳ جارٍ الإنشاء...' : '⬇️ تحميل الحزمة الكاملة (.zip)'}
        </button>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: '📄 form.html',          action: () => downloadFormHtml(config!) },
            { label: '📋 workflow.json',       action: () => downloadWorkflowJson(config!) },
            { label: '📖 التعليمات',           action: () => downloadInstructions(config!) },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.action}
              className="btn-outline"
              style={{ flex: 1, minWidth: 100, fontSize: 12, padding: '9px 10px' }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Next steps */}
      <div style={{
        background: '#F8FAFC', borderRadius: 12, padding: '18px 20px',
        border: '1px solid #E2E8F0', marginBottom: 16,
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>
          🚀 الخطوات التالية
        </h3>
        {[
          'استورد workflow.json في n8n واربط الـ Credentials',
          'فعّل الـ Workflow واحصل على Webhook URL',
          'ضع Webhook URL في form.html (ابحث عن __N8N_WEBHOOK_URL__)',
          'ارفع form.html على Netlify — رابط شغّال خلال ثوانٍ',
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 2,
            }}>
              {i + 1}
            </span>
            <span style={{ fontSize: 13, color: '#475569', lineHeight: 1.7 }}>{item}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => setTab('form')} className="btn-outline" style={{ flex: 1 }}>
          ← معاينة النموذج
        </button>
        <button
          onClick={() => {
            if (confirm('هل تريد مشروعاً جديداً؟')) { resetProj(); setStep(0); }
          }}
          style={{
            flex: 1, background: '#F8FAFC', color: '#64748B',
            border: '1.5px solid #E2E8F0', borderRadius: 8,
            padding: '11px', fontFamily: 'inherit', fontSize: 13,
            fontWeight: 600, cursor: 'pointer',
          }}
        >
          🆕 مشروع جديد
        </button>
      </div>
    </div>
  );
}
