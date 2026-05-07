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

  async function handleDownloadZip() {
    setDownloading('zip');
    try {
      await buildAndDownloadZip(config!);
    } catch (e) {
      alert('حدث خطأ أثناء إنشاء الحزمة: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div>
      {/* رأس الصفحة */}
      <div style={{
        background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
        borderRadius: 14, padding: '28px 32px',
        color: '#fff', marginBottom: 20,
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 10 }}>🎉</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
          مشروعك جاهز للتنزيل!
        </h2>
        <p style={{ opacity: .85, fontSize: 14 }}>
          حمّل الحزمة الكاملة وابدأ الإعداد في أقل من 20 دقيقة
        </p>
      </div>

      {/* محتوى الحزمة */}
      <div style={{
        background: '#fff', borderRadius: 14,
        padding: '24px', boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        marginBottom: 16,
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1A1A2E', marginBottom: 14 }}>
          📦 محتوى الحزمة
        </h3>
        {([
          { icon: '📄', file: 'form.html',             desc: 'النموذج الاحترافي — ارفعه على Netlify مباشرة',       color: '#E3F2FD', border: '#90CAF9' },
          { icon: '📋', file: 'workflow.json',          desc: 'ملف n8n جاهز للاستيراد — 7 nodes مُعدَّة مسبقاً',   color: '#FFF0EE', border: '#FFCDC9' },
          { icon: '📖', file: 'تعليمات-الإعداد.md',    desc: 'دليل إعداد مُخصَّص لمشروعك خطوة بخطوة',            color: '#E8F5E9', border: '#A5D6A7' },
          { icon: '⚙️', file: 'project-config.json',   desc: 'لاستئناف التعديل في التطبيق لاحقاً',                color: '#F4F6FB', border: '#DDE3EF' },
        ] as const).map(item => (
          <div key={item.file} style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '10px 14px',
            background: item.color, border: `1px solid ${item.border}`,
            borderRadius: 8, marginBottom: 8,
          }}>
            <span style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>{item.file}</div>
              <div style={{ fontSize: 13, color: '#555577', marginTop: 2 }}>{item.desc}</div>
            </div>
            <span style={{ fontSize: 18, color: '#2E7D32', flexShrink: 0 }}>✅</span>
          </div>
        ))}
      </div>

      {/* ملخص المشروع */}
      <div style={{
        background: '#fff', borderRadius: 14,
        padding: '20px', boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        marginBottom: 16,
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1A1A2E', marginBottom: 12 }}>
          📊 ملخص المشروع
        </h3>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10,
        }}>
          {[
            { label: 'الجهة',   value: config.orgName || '—' },
            { label: 'الحقول',  value: `${visibleFields.length} حقل` },
            { label: 'Webhook', value: `/${n8n.webhookPath}`, mono: true },
            { label: 'الورقة',  value: n8n.sheetName },
            { label: 'Nodes',   value: '7+ nodes', color: '#FF6D5A' },
          ].map(item => (
            <div key={item.label} style={{
              background: '#F4F6FB', borderRadius: 8,
              padding: '10px 12px', border: '1px solid #DDE3EF',
            }}>
              <div style={{ fontSize: 11, color: '#8888AA', marginBottom: 3 }}>{item.label}</div>
              <div style={{
                fontWeight: 700, fontSize: 13,
                color: item.color || '#1A1A2E',
                fontFamily: item.mono ? 'monospace' : 'inherit',
                wordBreak: 'break-all',
              }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* أزرار التحميل */}
      <div style={{
        background: '#fff', borderRadius: 14,
        padding: '20px', boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        marginBottom: 16,
      }}>
        <button
          onClick={handleDownloadZip}
          disabled={downloading === 'zip'}
          style={{
            width: '100%',
            background: downloading === 'zip'
              ? '#8888AA'
              : 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)',
            color: '#fff', border: 'none', borderRadius: 10,
            padding: '16px 28px', fontFamily: 'inherit',
            fontSize: 18, fontWeight: 800,
            cursor: downloading === 'zip' ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 20px rgba(21,101,192,.3)',
            transition: 'all .2s', marginBottom: 14,
          }}
        >
          {downloading === 'zip' ? '⏳ جارٍ الإنشاء...' : '⬇️ تحميل الحزمة الكاملة (.zip)'}
        </button>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: '📄 form.html فقط',    action: () => downloadFormHtml(config!) },
            { label: '📋 workflow.json فقط', action: () => downloadWorkflowJson(config!) },
            { label: '📖 التعليمات فقط',    action: () => downloadInstructions(config!) },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.action}
              style={{
                flex: 1, minWidth: 120,
                background: '#F4F6FB', color: '#1565C0',
                border: '1.5px solid #DDE3EF', borderRadius: 8,
                padding: '10px 14px', fontFamily: 'inherit',
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
                transition: 'all .2s',
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* الخطوات التالية */}
      <div style={{
        background: '#F4F6FB', borderRadius: 12,
        padding: '18px', border: '1px solid #DDE3EF',
        marginBottom: 16,
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1A1A2E', marginBottom: 10 }}>
          🚀 الخطوات التالية
        </h3>
        {[
          'استورد workflow.json في n8n واربط الـ Credentials',
          'فعّل الـ Workflow واحصل على Webhook URL',
          'ضع Webhook URL في form.html (ابحث عن __N8N_WEBHOOK_URL__)',
          'ارفع form.html على Netlify → رابط شغّال خلال ثوانٍ',
        ].map((item, i) => (
          <div key={i} style={{
            display: 'flex', gap: 10, alignItems: 'flex-start',
            marginBottom: 8, fontSize: 14,
          }}>
            <span style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#1565C0', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 2,
            }}>
              {i + 1}
            </span>
            <span style={{ color: '#555577', lineHeight: 1.6 }}>{item}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={() => setTab('form')}
          style={{
            background: '#fff', color: '#1565C0',
            border: '1.5px solid #1565C0', borderRadius: 8,
            padding: '11px 22px', fontFamily: 'inherit',
            fontSize: 14, fontWeight: 600, cursor: 'pointer', flex: 1,
          }}
        >
          ← مراجعة المعاينة
        </button>
        <button
          onClick={() => {
            if (confirm('هل تريد البدء بمشروع جديد؟ سيتم مسح المشروع الحالي.')) {
              resetProj();
              setStep(0);
            }
          }}
          style={{
            background: '#F4F6FB', color: '#555577',
            border: '1.5px solid #DDE3EF', borderRadius: 8,
            padding: '11px 22px', fontFamily: 'inherit',
            fontSize: 14, fontWeight: 600, cursor: 'pointer', flex: 1,
          }}
        >
          🆕 مشروع جديد
        </button>
      </div>
    </div>
  );
}
