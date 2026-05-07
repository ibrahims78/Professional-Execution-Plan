import { useMemo, useRef, useEffect } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { generateFormHtml } from '../../lib/generators/formHtmlGenerator';
import { generateN8nWorkflow } from '../../lib/generators/n8nWorkflowGenerator';
import { ExporterScreen } from '../exporter/ExporterScreen';

const NODE_ICONS: Record<string, string> = {
  'Webhook Trigger'       : '🔗',
  'Validate & Enrich'     : '⚙️',
  'Save to Google Sheets' : '📊',
  'Admin Notification'    : '📧',
  'Has User Email?'       : '🔀',
  'User Confirmation'     : '✉️',
  'Respond Success'       : '✅',
};

const NODE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Webhook Trigger'       : { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
  'Validate & Enrich'     : { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  'Save to Google Sheets' : { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
  'Admin Notification'    : { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' },
  'Has User Email?'       : { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0' },
  'User Confirmation'     : { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  'Respond Success'       : { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
};

export function PreviewScreen() {
  const config      = useProjectStore(s => s.config);
  const prevStep    = useUiStore(s => s.prevStep);
  const previewDevice = useUiStore(s => s.previewDevice);
  const previewTab  = useUiStore(s => s.previewTab);
  const setDevice   = useUiStore(s => s.setPreviewDevice);
  const setTab      = useUiStore(s => s.setPreviewTab);
  const showJson    = useUiStore(s => s.showJsonModal);
  const setShowJson = useUiStore(s => s.setShowJsonModal);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const formHtml = useMemo(() => config ? generateFormHtml(config) : '', [config]);
  const workflow = useMemo(() => config ? generateN8nWorkflow(config) : null, [config]);

  useEffect(() => {
    if (iframeRef.current && formHtml) {
      const doc = iframeRef.current.contentDocument;
      if (doc) { doc.open(); doc.write(formHtml); doc.close(); }
    }
  }, [formHtml, previewDevice]);

  if (!config) return null;

  return (
    <div style={{ maxWidth: 940, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>👁 معاينة النتيجة</h2>
        <p style={{ color: '#94A3B8', fontSize: 14, marginTop: 4 }}>
          معاينة النموذج والـ Workflow قبل التصدير
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: 20,
        borderRadius: 10, overflow: 'hidden',
        border: '1.5px solid #E2E8F0',
        background: '#F8FAFC',
      }}>
        {([
          { key: 'form',     label: '📄 معاينة النموذج' },
          { key: 'workflow', label: '🔀 Workflow' },
          { key: 'export',   label: '📦 تصدير الحزمة' },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setTab(tab.key)}
            style={{
              flex: 1, padding: '12px 10px',
              border: 'none', fontFamily: 'inherit', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', transition: 'all .2s',
              background: previewTab === tab.key
                ? 'linear-gradient(135deg, #2563EB, #1D4ED8)'
                : 'transparent',
              color: previewTab === tab.key ? '#fff' : '#64748B',
              borderBottom: previewTab === tab.key ? 'none' : '1.5px solid #E2E8F0',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Export tab */}
      {previewTab === 'export' && <ExporterScreen />}

      {/* Form Preview */}
      {previewTab === 'form' && (
        <div className="card" style={{ overflow: 'hidden', marginBottom: 20 }}>
          <div style={{
            padding: '12px 20px',
            background: '#F8FAFC', borderBottom: '1px solid #E2E8F0',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {([
              { key: 'desktop', label: '💻 كمبيوتر' },
              { key: 'mobile',  label: '📱 موبايل' },
            ] as const).map(d => (
              <button
                key={d.key}
                onClick={() => setDevice(d.key)}
                style={{
                  background: previewDevice === d.key ? '#2563EB' : '#fff',
                  color: previewDevice === d.key ? '#fff' : '#64748B',
                  border: '1.5px solid #E2E8F0',
                  borderRadius: 7, padding: '6px 16px',
                  cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 12, fontWeight: 600, transition: 'all .2s',
                }}
              >
                {d.label}
              </button>
            ))}
            <span style={{ fontSize: 12, color: '#94A3B8', marginRight: 'auto' }}>
              معاينة تفاعلية حية
            </span>
          </div>

          <div style={{
            display: 'flex', justifyContent: 'center', padding: '24px',
            background: 'linear-gradient(135deg, #F1F5F9 0%, #EFF6FF 100%)',
            minHeight: 520,
          }}>
            <iframe
              ref={iframeRef}
              title="Form Preview"
              sandbox="allow-scripts allow-same-origin"
              style={{
                width: previewDevice === 'mobile' ? 375 : '100%',
                minHeight: 500,
                border: previewDevice === 'mobile' ? '10px solid #0F172A' : '1px solid #E2E8F0',
                borderRadius: previewDevice === 'mobile' ? 28 : 10,
                background: '#fff',
                boxShadow: previewDevice === 'mobile'
                  ? '0 12px 40px rgba(0,0,0,.25)'
                  : '0 4px 12px rgba(0,0,0,.08)',
                transition: 'all .3s',
              }}
            />
          </div>
        </div>
      )}

      {/* Workflow Preview */}
      {previewTab === 'workflow' && workflow && (
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
                رسم الـ Workflow — {workflow.nodes.length} Nodes
              </h3>
              <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 3 }}>
                الـ Workflow المُولَّد جاهز للاستيراد في n8n
              </p>
            </div>
            <button
              onClick={() => setShowJson(true)}
              style={{
                background: '#0F172A', color: '#fff', border: 'none',
                borderRadius: 8, padding: '9px 18px',
                cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 13, fontWeight: 600,
              }}
            >
              {'</>'} عرض JSON
            </button>
          </div>

          {/* Node flow diagram */}
          <div style={{
            display: 'flex', alignItems: 'center', flexWrap: 'wrap',
            gap: 8, padding: '20px', background: '#F8FAFC',
            borderRadius: 10, overflowX: 'auto', marginBottom: 16,
            border: '1px solid #E2E8F0',
          }}>
            {workflow.nodes.map((node, i) => {
              const colors = NODE_COLORS[node.name] || { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0' };
              return (
                <div key={node.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    background: colors.bg,
                    border: `1.5px solid ${colors.border}`,
                    borderRadius: 10, padding: '10px 14px',
                    textAlign: 'center', minWidth: 100,
                    boxShadow: '0 1px 3px rgba(0,0,0,.06)',
                  }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>
                      {NODE_ICONS[node.name] || '📦'}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: colors.text, lineHeight: 1.3 }}>
                      {node.name}
                    </div>
                    <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>
                      {String(node.type).split('.').pop()}
                    </div>
                  </div>
                  {i < workflow.nodes.length - 1 && (
                    <span style={{ color: '#CBD5E1', fontSize: 16 }}>→</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Webhook URL */}
          <div style={{
            background: '#FFF4F2', borderRadius: 8, padding: '13px 16px',
            border: '1px solid #FECACA', fontSize: 13, color: '#475569',
          }}>
            <strong style={{ color: '#FF6D5A' }}>🔗 Webhook URL بعد التفعيل: </strong>
            <code style={{ fontSize: 12, background: '#FFF8F7', padding: '2px 8px', borderRadius: 4 }}>
              https://[n8n-instance]/webhook/{config.n8n.webhookPath}
            </code>
          </div>
        </div>
      )}

      {/* JSON Modal */}
      {showJson && workflow && (
        <div
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: 20,
          }}
          onClick={() => setShowJson(false)}
        >
          <div
            style={{
              background: '#0F172A', borderRadius: 14,
              width: '100%', maxWidth: 840, maxHeight: '80vh',
              overflow: 'hidden', display: 'flex', flexDirection: 'column',
              boxShadow: '0 25px 50px rgba(0,0,0,.5)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,.1)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ color: '#F8FAFC', fontWeight: 700 }}>
                📋 workflow.json — {workflow.nodes.length} nodes
              </span>
              <button
                onClick={() => setShowJson(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', fontSize: 20, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <pre style={{
              color: '#81D4FA', fontSize: 12, lineHeight: 1.7,
              padding: '16px 20px', overflowY: 'auto', flex: 1,
              direction: 'ltr', textAlign: 'left',
              fontFamily: "'Fira Code', 'Cascadia Code', monospace",
            }}>
              {JSON.stringify(workflow, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Navigation */}
      {previewTab !== 'export' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <button onClick={prevStep} className="btn-outline">← السابق</button>
          <button onClick={() => setTab('export')} className="btn-primary">
            التالي: تصدير الحزمة ←
          </button>
        </div>
      )}
    </div>
  );
}
