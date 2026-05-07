import { useState, useRef, useCallback } from 'react';
import { readExcelFile, type ExcelReadResult } from '../../lib/excelReader';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { TEMPLATES } from '../../constants/templates';
import { v4 as uuid } from 'uuid';
import type { WizardStep } from '../../types/project';

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: '📝 نص', tel: '📱 هاتف', email: '📧 بريد',
  number: '🔢 رقم', date: '📅 تاريخ', textarea: '📄 نص طويل',
  select: '📋 قائمة', radio: '🔘 اختيار', multiselect: '☑️ متعدد', rating: '⭐ تقييم',
};

export function ImporterScreen() {
  const [result,   setResult]   = useState<ExcelReadResult | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileInput   = useRef<HTMLInputElement>(null);
  const initProject = useProjectStore(s => s.initProject);
  const nextStep    = useUiStore(s => s.nextStep);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError('يرجى اختيار ملف Excel صالح (.xlsx أو .xls أو .csv)');
      return;
    }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await readExcelFile(file);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في قراءة الملف');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  function confirmImport() {
    if (!result) return;
    const steps: WizardStep[] = [{ id: uuid(), title: 'بيانات الطلب', fields: result.fields }];
    initProject({
      fields: result.fields, steps,
      n8n: {
        webhookPath: 'form-requests', spreadsheetId: '',
        sheetName: result.suggestedSheetName, adminEmail: '',
        gmailCredential: 'Gmail Account', sheetsCredential: 'Google Sheets Account',
        timezone: 'Asia/Damascus', emailTemplate: 'corporate',
        enableUserEmail: true, extraChannels: [],
      },
    });
    nextStep();
  }

  function startBlank() {
    initProject({ orgName: '', fields: [], steps: [] });
    nextStep();
  }

  function startWithTemplate(id: string) {
    const tpl = TEMPLATES.find(t => t.id === id);
    if (!tpl) return;
    const maxStep = Math.max(...tpl.fields.map(f => f.step), 1);
    const steps: WizardStep[] = Array.from({ length: maxStep }, (_, i) => ({
      id: uuid(), title: `الخطوة ${i + 1}`,
      fields: tpl.fields.filter(f => f.step === i + 1),
    }));
    initProject({ orgName: tpl.orgName, fields: tpl.fields, steps });
    nextStep();
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '36px 24px' }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>📂 استيراد البيانات</h2>
        <p style={{ color: '#94A3B8', fontSize: 14, marginTop: 4 }}>
          ارفع ملف Excel واستخرج الحقول تلقائياً، أو ابدأ من قالب جاهز
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInput.current?.click()}
        style={{
          border: `2px dashed ${dragging ? '#2563EB' : '#CBD5E1'}`,
          borderRadius: 14,
          padding: '56px 24px',
          textAlign: 'center',
          background: dragging ? '#EFF6FF' : '#fff',
          cursor: 'pointer',
          transition: 'all .2s',
          marginBottom: 24,
          boxShadow: dragging ? '0 0 0 4px rgba(37,99,235,.12)' : 'none',
        }}
      >
        <div style={{ fontSize: 52, marginBottom: 14 }}>
          {loading ? '⏳' : dragging ? '📂' : '📁'}
        </div>
        <p style={{ fontWeight: 700, color: '#0F172A', fontSize: 16, marginBottom: 6 }}>
          {loading ? 'جارٍ قراءة الملف...' : dragging ? 'أفلت الملف هنا' : 'اسحب ملف Excel هنا أو انقر للاختيار'}
        </p>
        {!loading && (
          <p style={{ color: '#94A3B8', fontSize: 13 }}>
            يدعم: .xlsx .xls .csv — يُستخرَج الصف الأول كأسماء حقول
          </p>
        )}
        {!loading && (
          <div style={{
            display: 'inline-block', marginTop: 16,
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            color: '#fff', borderRadius: 8, padding: '10px 24px',
            fontWeight: 700, fontSize: 14,
            boxShadow: '0 4px 12px rgba(37,99,235,.3)',
          }}>
            اختر الملف
          </div>
        )}
        <input
          ref={fileInput} type="file" accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }}
        />
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: '#FEF2F2', border: '1px solid #FECACA',
          borderRadius: 10, padding: '14px 18px',
          color: '#DC2626', marginBottom: 20,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <span style={{ flexShrink: 0, marginTop: 1 }}>⛔</span>
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="card" style={{ overflow: 'hidden', marginBottom: 24 }}>
          <div style={{
            background: '#ECFDF5', padding: '14px 20px',
            borderBottom: '1px solid #A7F3D0',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ fontSize: 18 }}>✅</span>
            <div>
              <strong style={{ color: '#059669', fontSize: 14 }}>تم قراءة الملف بنجاح</strong>
              <span style={{ color: '#64748B', fontSize: 13, marginRight: 10 }}>
                "{result.sheetName}" — {result.fields.length} حقل مُكتشَف
              </span>
            </div>
          </div>

          <div style={{ padding: '16px 20px' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC' }}>
                    {['الحقل', 'النوع', 'عمود Sheets', 'إلزامي'].map(h => (
                      <th key={h} style={{ padding: '9px 14px', textAlign: 'right', border: '1px solid #E2E8F0', fontWeight: 700, color: '#475569', fontSize: 12 }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.fields.map((f, i) => (
                    <tr key={f.id} style={{ background: i % 2 === 0 ? '#fff' : '#FAFBFD' }}>
                      <td style={{ padding: '9px 14px', border: '1px solid #E2E8F0', fontWeight: 600, color: '#0F172A' }}>{f.arabicName}</td>
                      <td style={{ padding: '9px 14px', border: '1px solid #E2E8F0', color: '#64748B' }}>
                        {FIELD_TYPE_LABELS[f.type] || f.type}
                      </td>
                      <td style={{ padding: '9px 14px', border: '1px solid #E2E8F0', color: '#2563EB', fontWeight: 700, textAlign: 'center', fontFamily: 'monospace' }}>
                        {String.fromCharCode(68 + i)}
                      </td>
                      <td style={{ padding: '9px 14px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
                        {f.required ? <span style={{ color: '#059669', fontWeight: 700 }}>✓</span> : <span style={{ color: '#CBD5E1' }}>—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{
              marginTop: 14, padding: '11px 14px',
              background: '#FFF4F2', borderRadius: 8,
              fontSize: 12, color: '#475569',
              border: '1px solid #FECACA',
            }}>
              <strong style={{ color: '#FF6D5A' }}>ℹ️</strong>
              {' '}أعمدة A، B، C محجوزة لـ n8n (رقم الطلب، التاريخ، الوقت). بيانات المستخدم تبدأ من D.
            </div>

            {result.warnings.map((w, i) => (
              <div key={i} style={{ marginTop: 8, padding: '8px 12px', background: '#FFFBEB', borderRadius: 6, fontSize: 12, color: '#D97706', border: '1px solid #FDE68A' }}>
                ⚠️ {w}
              </div>
            ))}

            <button onClick={confirmImport} className="btn-primary" style={{ marginTop: 16, width: '100%', fontSize: 15, padding: '13px' }}>
              تعديل الحقول ←
            </button>
          </div>
        </div>
      )}

      {/* Templates */}
      <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
          أو ابدأ من قالب جاهز:
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TEMPLATES.map(t => (
            <button
              key={t.id} onClick={() => startWithTemplate(t.id)}
              style={{
                background: '#F8FAFC', border: '1.5px solid #E2E8F0',
                borderRadius: 8, padding: '10px 18px',
                cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 13, fontWeight: 600, color: '#0F172A',
                transition: 'all .2s',
              }}
              onMouseEnter={e => {
                const b = e.currentTarget as HTMLButtonElement;
                b.style.borderColor = '#2563EB'; b.style.background = '#EFF6FF'; b.style.color = '#2563EB';
              }}
              onMouseLeave={e => {
                const b = e.currentTarget as HTMLButtonElement;
                b.style.borderColor = '#E2E8F0'; b.style.background = '#F8FAFC'; b.style.color = '#0F172A';
              }}
            >
              {t.icon} {t.name}
            </button>
          ))}
          <button
            onClick={startBlank}
            style={{
              background: 'transparent', border: '2px dashed #CBD5E1',
              borderRadius: 8, padding: '10px 18px',
              cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 13, color: '#94A3B8', transition: 'all .2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#2563EB'; (e.currentTarget as HTMLButtonElement).style.color = '#2563EB'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#CBD5E1'; (e.currentTarget as HTMLButtonElement).style.color = '#94A3B8'; }}
          >
            ✏️ ابدأ من صفر
          </button>
        </div>
      </div>
    </div>
  );
}
