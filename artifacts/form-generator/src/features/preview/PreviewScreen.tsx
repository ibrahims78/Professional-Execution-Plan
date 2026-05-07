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
  'Has User Email?'       : '❓',
  'User Confirmation'     : '✉️',
  'Respond Success'       : '✅',
};

export function PreviewScreen() {
  const config       = useProjectStore(s => s.config);
  const prevStep     = useUiStore(s => s.prevStep);
  const nextStep     = useUiStore(s => s.nextStep);
  const previewDevice= useUiStore(s => s.previewDevice);
  const previewTab   = useUiStore(s => s.previewTab);
  const setDevice    = useUiStore(s => s.setPreviewDevice);
  const setTab       = useUiStore(s => s.setPreviewTab);
  const showJson     = useUiStore(s => s.showJsonModal);
  const setShowJson  = useUiStore(s => s.setShowJsonModal);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const formHtml = useMemo(() => config ? generateFormHtml(config) : '', [config]);
  const workflow = useMemo(() => config ? generateN8nWorkflow(config) : null, [config]);

  useEffect(() => {
    if (iframeRef.current && formHtml) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(formHtml);
        doc.close();
      }
    }
  }, [formHtml, previewDevice]);

  if (!config) return null;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E', marginBottom: 20 }}>
        👁 معاينة النتيجة
      </h2>

      {/* تبويبات */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: 20,
        borderRadius: 8, overflow: 'hidden', border: '1.5px solid #DDE3EF',
      }}>
        {([
          { key: 'form',     label: '📄 معاينة النموذج' },
          { key: 'workflow', label: '🔄 معاينة Workflow' },
          { key: 'export',   label: '📦 تصدير الحزمة' },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setTab(tab.key as 'form' | 'workflow')}
            style={{
              flex: 1, padding: '12px',
              border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', transition: 'all .2s',
              background: previewTab === tab.key ? '#1565C0' : '#fff',
              color: previewTab === tab.key ? '#fff' : '#555577',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {previewTab === 'export' && (
        <ExporterScreen />
      )}

      {previewTab === 'form' && (
        <div style={{
          background: '#fff', borderRadius: 14,
          boxShadow: '0 4px 24px rgba(21,101,192,.10)',
          overflow: 'hidden', marginBottom: 20,
        }}>
          <div style={{
            padding: '12px 20px',
            background: '#F4F6FB',
            borderBottom: '1px solid #DDE3EF',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            {([
              { key: 'desktop', label: '💻 كمبيوتر' },
              { key: 'mobile',  label: '📱 موبايل' },
            ] as const).map(d => (
              <button
                key={d.key}
                onClick={() => setDevice(d.key)}
                style={{
                  background: previewDevice === d.key ? '#1565C0' : '#fff',
                  color: previewDevice === d.key ? '#fff' : '#555577',
                  border: '1.5px solid #DDE3EF', borderRadius: 6,
                  padding: '6px 14px', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
                }}
              >
                {d.label}
              </button>
            ))}
            <span style={{ fontSize: 12, color: '#8888AA', marginRight: 'auto' }}>
              معاينة تفاعلية حية
            </span>
          </div>

          <div style={{
            display: 'flex', justifyContent: 'center',
            padding: '20px', background: '#E8EEFF',
            minHeight: 500,
          }}>
            <iframe
              ref={iframeRef}
              title="Form Preview"
              sandbox="allow-scripts allow-same-origin"
              style={{
                width: previewDevice === 'mobile' ? 375 : '100%',
                minHeight: 480,
                border: previewDevice === 'mobile' ? '8px solid #1A1A2E' : '1px solid #DDE3EF',
                borderRadius: previewDevice === 'mobile' ? 24 : 8,
                background: '#fff',
                boxShadow: previewDevice === 'mobile' ? '0 8px 32px rgba(0,0,0,.2)' : 'none',
                transition: 'all .3s',
              }}
            />
          </div>
        </div>
      )}

      {previewTab === 'workflow' && workflow && (
        <div style={{
          background: '#fff', borderRadius: 14,
          padding: '24px',
          boxShadow: '0 4px 24px rgba(21,101,192,.10)',
          marginBottom: 20,
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1A1A2E', marginBottom: 16 }}>
            رسم Workflow المُولَّد — {workflow.nodes.length} Nodes
          </h3>

          <div style={{
            display: 'flex', alignItems: 'center', flexWrap: 'wrap',
            gap: 6, padding: '20px', background: '#F4F6FB',
            borderRadius: 10, overflowX: 'auto', marginBottom: 16,
          }}>
            {workflow.nodes.map((node, i) => (
              <div key={node.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  background: '#fff', border: '2px solid #DDE3EF',
                  borderRadius: 10, padding: '10px 14px',
                  textAlign: 'center', minWidth: 100,
                  boxShadow: '0 2px 8px rgba(0,0,0,.06)',
                }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>
                    {NODE_ICONS[node.name] || '📦'}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#1A1A2E', lineHeight: 1.3 }}>
                    {node.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#FF6D5A', marginTop: 2 }}>
                    {String(node.type).split('.').pop()}
                  </div>
                </div>
                {i < workflow.nodes.length - 1 && (
                  <span style={{ color: '#8888AA', fontSize: 18 }}>→</span>
                )}
              </div>
            ))}
          </div>

          <div style={{
            background: '#FFF0EE', borderRadius: 8, padding: '12px 16px',
            border: '1px solid #FFCDC9', fontSize: 13, color: '#555577', marginBottom: 16,
          }}>
            <strong style={{ color: '#FF6D5A' }}>🔗 Webhook URL بعد التفعيل:</strong>
            {'  '}https://[عنوان-n8n-الخاص-بك]/webhook/{config.n8n.webhookPath}
          </div>

          <button
            onClick={() => setShowJson(true)}
            style={{
              background: '#1A1A2E', color: '#fff',
              border: 'none', borderRadius: 8,
              padding: '10px 20px', cursor: 'pointer',
              fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
            }}
          >
            {'</>  عرض workflow.json الكامل'}
          </button>
        </div>
      )}

      {showJson && workflow && (
        <div
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: 20,
          }}
          onClick={() => setShowJson(false)}
        >
          <div
            style={{
              background: '#1A1A2E', borderRadius: 14,
              width: '100%', maxWidth: 800,
              maxHeight: '80vh', overflow: 'hidden',
              display: 'flex', flexDirection: 'column',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,.1)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ color: '#fff', fontWeight: 700 }}>📋 workflow.json</span>
              <button onClick={() => setShowJson(false)} style={{
                background: 'none', border: 'none', color: '#8888AA', fontSize: 20, cursor: 'pointer',
              }}>✕</button>
            </div>
            <pre style={{
              color: '#81D4FA', fontSize: 12,
              padding: '16px 20px', overflowY: 'auto', flex: 1,
              lineHeight: 1.6, direction: 'ltr', textAlign: 'left',
            }}>
              {JSON.stringify(workflow, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {previewTab !== 'export' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <button onClick={prevStep} style={outlineBtn}>← السابق</button>
          <button
            onClick={() => setTab('export' as 'form' | 'workflow')}
            style={primaryBtn}
          >
            التالي: تصدير الحزمة ←
          </button>
        </div>
      )}
    </div>
  );
}

const outlineBtn: React.CSSProperties = {
  background: '#fff', color: '#1565C0',
  border: '1.5px solid #1565C0', borderRadius: 8,
  padding: '12px 24px', fontFamily: 'inherit',
  fontSize: 15, fontWeight: 600, cursor: 'pointer',
};

const primaryBtn: React.CSSProperties = {
  background: '#1565C0', color: '#fff',
  border: 'none', borderRadius: 8,
  padding: '12px 28px', fontFamily: 'inherit',
  fontSize: 15, fontWeight: 700, cursor: 'pointer',
};
