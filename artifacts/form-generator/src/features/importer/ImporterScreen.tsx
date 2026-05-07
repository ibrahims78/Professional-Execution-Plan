import { useState, useRef, useCallback } from 'react';
import { readExcelFile, type ExcelReadResult } from '../../lib/excelReader';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { TEMPLATES } from '../../constants/templates';
import { v4 as uuid } from 'uuid';
import type { WizardStep } from '../../types/project';

export function ImporterScreen() {
  const [result,   setResult]   = useState<ExcelReadResult | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileInput  = useRef<HTMLInputElement>(null);
  const initProject = useProjectStore(s => s.initProject);
  const nextStep    = useUiStore(s => s.nextStep);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError('يرجى اختيار ملف Excel صالح (.xlsx أو .xls أو .csv)');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await readExcelFile(file);
      setResult(res);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : 'خطأ في قراءة الملف'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  function confirmImport() {
    if (!result) return;
    const steps: WizardStep[] = [{ id: uuid(), title: 'بيانات الطلب', fields: result.fields }];
    initProject({
      fields: result.fields,
      steps,
      n8n: {
        webhookPath     : 'form-requests',
        spreadsheetId   : '',
        sheetName       : result.suggestedSheetName,
        adminEmail      : '',
        gmailCredential : 'Gmail Account',
        sheetsCredential: 'Google Sheets Account',
        timezone        : 'Asia/Damascus',
        emailTemplate   : 'corporate',
        enableUserEmail : true,
        extraChannels   : [],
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
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E', marginBottom: 24 }}>
        📂 استيراد البيانات
      </h2>

      {/* منطقة رفع الملف */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInput.current?.click()}
        style={{
          border: `2px dashed ${dragging ? '#1565C0' : '#DDE3EF'}`,
          borderRadius: 14,
          padding: '48px 24px',
          textAlign: 'center',
          background: dragging ? '#E3F2FD' : '#F4F6FB',
          cursor: 'pointer',
          transition: 'all .2s',
          marginBottom: 24,
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 12 }}>
          {loading ? '⏳' : '📁'}
        </div>
        <p style={{ fontWeight: 700, color: '#1A1A2E', fontSize: 16, marginBottom: 8 }}>
          {loading ? 'جارٍ قراءة الملف...' : 'اسحب ملف Excel هنا وأفلته'}
        </p>
        {!loading && (
          <>
            <p style={{ color: '#8888AA', fontSize: 14, marginBottom: 16 }}>أو</p>
            <div style={{
              display: 'inline-block',
              background: '#1565C0', color: '#fff',
              borderRadius: 8, padding: '10px 24px',
              fontWeight: 700, fontSize: 14,
            }}>
              اختر الملف من جهازك
            </div>
            <p style={{ color: '#8888AA', fontSize: 12, marginTop: 12 }}>
              يدعم: .xlsx .xls .csv
            </p>
          </>
        )}
        <input
          ref={fileInput}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      {/* رسالة خطأ */}
      {error && (
        <div style={{
          background: '#FFEBEE', border: '1px solid #FFCDD2',
          borderRadius: 10, padding: '14px 16px',
          color: '#C62828', marginBottom: 20,
          display: 'flex', gap: 8,
        }}>
          <span>⛔</span> {error}
        </div>
      )}

      {/* نتائج القراءة */}
      {result && (
        <div style={{
          background: '#fff',
          border: '1px solid #DDE3EF',
          borderRadius: 14,
          overflow: 'hidden',
          marginBottom: 24,
          boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        }}>
          <div style={{
            background: '#E8F5E9', padding: '14px 20px',
            display: 'flex', alignItems: 'center', gap: 10,
            borderBottom: '1px solid #C8E6C9',
          }}>
            <span style={{ fontSize: 20 }}>✅</span>
            <div>
              <strong style={{ color: '#2E7D32' }}>تم قراءة الملف بنجاح</strong>
              <span style={{ color: '#555577', fontSize: 13, marginRight: 8 }}>
                الجدول: "{result.sheetName}" | {result.fields.length} حقل مُكتشَف
              </span>
            </div>
          </div>

          <div style={{ padding: '16px 20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#F4F6FB' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #DDE3EF', fontWeight: 700 }}>اسم الحقل</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #DDE3EF', fontWeight: 700 }}>النوع المُكتشَف</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #DDE3EF', fontWeight: 700 }}>عمود Sheets</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right', border: '1px solid #DDE3EF', fontWeight: 700 }}>الزامي</th>
                </tr>
              </thead>
              <tbody>
                {result.fields.map((f, i) => (
                  <tr key={f.id} style={{ background: i % 2 === 0 ? '#fff' : '#FAFBFD' }}>
                    <td style={{ padding: '8px 12px', border: '1px solid #DDE3EF', fontWeight: 600 }}>{f.arabicName}</td>
                    <td style={{ padding: '8px 12px', border: '1px solid #DDE3EF', color: '#555577' }}>
                      {f.type === 'text' ? '📝 نص' : f.type === 'tel' ? '📱 هاتف' :
                       f.type === 'email' ? '📧 بريد' : f.type === 'textarea' ? '📄 طويل' :
                       f.type === 'select' ? '📋 قائمة' : f.type === 'number' ? '🔢 رقم' :
                       f.type === 'date' ? '📅 تاريخ' : f.type}
                    </td>
                    <td style={{ padding: '8px 12px', border: '1px solid #DDE3EF', color: '#1565C0', fontWeight: 700, textAlign: 'center' }}>
                      {String.fromCharCode(68 + i)}
                    </td>
                    <td style={{ padding: '8px 12px', border: '1px solid #DDE3EF', textAlign: 'center' }}>
                      {f.required ? '✅' : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ملاحظات n8n */}
            <div style={{
              marginTop: 16, padding: '12px 16px',
              background: '#FFF0EE', borderRadius: 8,
              fontSize: 13, color: '#555577',
              border: '1px solid #FFCDC9',
            }}>
              <strong style={{ color: '#FF6D5A' }}>ℹ️ ملاحظة:</strong>
              {' '}أعمدة A، B، C محجوزة لرقم الطلب والتاريخ والوقت — تُضاف تلقائياً بواسطة n8n Workflow.
              بيانات المستخدم تبدأ من العمود D.
            </div>

            {result.warnings.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {result.warnings.map((w, i) => (
                  <div key={i} style={{
                    padding: '6px 12px',
                    background: '#FFF3E0',
                    borderRadius: 6,
                    fontSize: 13,
                    color: '#E65100',
                    marginBottom: 4,
                  }}>
                    ⚠️ {w}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={confirmImport}
              style={{
                marginTop: 20,
                background: '#1565C0', color: '#fff',
                border: 'none', borderRadius: 8,
                padding: '12px 28px',
                fontFamily: 'inherit', fontSize: 15,
                fontWeight: 700, cursor: 'pointer',
                width: '100%',
                transition: 'all .2s',
              }}
            >
              تعديل الحقول ←
            </button>
          </div>
        </div>
      )}

      {/* قوالب جاهزة */}
      <div style={{
        background: '#fff',
        borderRadius: 14,
        padding: '20px',
        boxShadow: '0 2px 12px rgba(0,0,0,.06)',
        marginBottom: 16,
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1A1A2E', marginBottom: 14 }}>
          أو ابدأ من قالب جاهز:
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => startWithTemplate(t.id)}
              style={{
                background: '#F4F6FB', border: '2px solid #DDE3EF',
                borderRadius: 8, padding: '10px 18px',
                cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 14, fontWeight: 600,
                color: '#1A1A2E', transition: 'all .2s',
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
              {t.icon} {t.name}
            </button>
          ))}
          <button
            onClick={startBlank}
            style={{
              background: 'transparent', border: '2px dashed #DDE3EF',
              borderRadius: 8, padding: '10px 18px',
              cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 14, color: '#8888AA', transition: 'all .2s',
            }}
          >
            ✏️ ابدأ من صفر
          </button>
        </div>
      </div>
    </div>
  );
}
