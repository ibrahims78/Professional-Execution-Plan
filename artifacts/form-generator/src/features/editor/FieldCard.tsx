import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useProjectStore } from '../../store/projectStore';
import { FIELD_TYPE_LABELS, FIELD_TYPE_ICONS, ALL_FIELD_TYPES } from '../../constants/fieldTypes';
import type { FormField } from '../../types/project';

interface Props {
  field    : FormField;
  readOnly?: boolean;   // للحقول التي لا تُحذف (التلقائية)
}

export function FieldCard({ field, readOnly }: Props) {
  const [editing,     setEditing]     = useState(false);
  const [draft,       setDraft]       = useState<FormField>(field);
  // نخزّن نص الخيارات كـ string خام حتى لا تُحذف أسطر الـ Enter
  const [optionsText, setOptionsText] = useState(field.options.join('\n'));

  const updateField = useProjectStore(s => s.updateField);
  const removeField = useProjectStore(s => s.removeField);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const dragStyle = {
    transform : CSS.Transform.toString(transform),
    transition,
    opacity   : isDragging ? 0.5 : 1,
  };

  function openEdit() {
    setDraft(field);
    setOptionsText(field.options.join('\n'));
    setEditing(true);
  }

  function saveEdit() {
    const finalOptions = optionsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    updateField(field.id, { ...draft, options: finalOptions });
    setEditing(false);
  }

  function cancelEdit() {
    setDraft(field);
    setOptionsText(field.options.join('\n'));
    setEditing(false);
  }

  // ——— وضع التعديل ———
  if (editing) {
    return (
      <div style={{
        background  : '#fff',
        border      : `2px solid ${field.isAuto ? '#FF6D5A' : '#1565C0'}`,
        borderRadius: 12,
        padding     : '18px',
        boxShadow   : `0 4px 16px ${field.isAuto ? 'rgba(255,109,90,.12)' : 'rgba(21,101,192,.12)'}`,
        marginBottom: 10,
      }}>
        {field.isAuto && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            marginBottom: 12, fontSize: 12, color: '#FF6D5A', fontWeight: 700,
          }}>
            🔒 حقل تلقائي — يمكنك تعديل الاسم العربي والخيارات فقط
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={labelSt}>اسم الحقل (عربي)</label>
            <input
              value={draft.arabicName}
              onChange={e => setDraft(d => ({ ...d, arabicName: e.target.value }))}
              style={inputSt}
              autoFocus
            />
          </div>
          <div>
            <label style={labelSt}>نوع الحقل</label>
            <select
              value={draft.type}
              disabled={field.isAuto}   // نوع الحقل التلقائي لا يتغيّر
              onChange={e => setDraft(d => ({ ...d, type: e.target.value as FormField['type'] }))}
              style={{ ...inputSt, opacity: field.isAuto ? 0.6 : 1 }}
            >
              {ALL_FIELD_TYPES.map(t => (
                <option key={t} value={t}>
                  {FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* placeholder — للحقول غير التلقائية فقط */}
        {!field.isAuto && (
          <div style={{ marginBottom: 12 }}>
            <label style={labelSt}>نص توضيحي (placeholder)</label>
            <input
              value={draft.placeholder}
              onChange={e => setDraft(d => ({ ...d, placeholder: e.target.value }))}
              style={inputSt}
              placeholder={`مثال: أدخل ${draft.arabicName} هنا...`}
            />
          </div>
        )}

        {/* خيارات القائمة */}
        {draft.type === 'select' && (
          <div style={{ marginBottom: 12 }}>
            <label style={labelSt}>
              خيارات القائمة{' '}
              <span style={{ fontWeight: 400, color: '#8888AA' }}>(سطر لكل خيار — اضغط Enter للسطر التالي)</span>
            </label>
            <textarea
              value={optionsText}
              onChange={e => setOptionsText(e.target.value)}
              style={{
                ...inputSt,
                height    : 110,
                resize    : 'vertical',
                lineHeight: '1.8',
                whiteSpace: 'pre-wrap',
              }}
              placeholder={'خيار 1\nخيار 2\nخيار 3'}
            />
            {/* معاينة الخيارات */}
            {optionsText.split('\n').filter(s => s.trim()).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {optionsText.split('\n').filter(s => s.trim()).map((opt, i) => (
                  <span key={i} style={{
                    background: '#E3F2FD', borderRadius: 20,
                    padding: '2px 10px', fontSize: 12, color: '#1565C0',
                    border: '1px solid #90CAF9',
                  }}>
                    {opt.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
          {!field.isAuto && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={draft.required}
                onChange={e => setDraft(d => ({ ...d, required: e.target.checked }))}
                style={{ width: 16, height: 16 }}
              />
              حقل إلزامي
            </label>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={draft.hidden}
              onChange={e => setDraft(d => ({ ...d, hidden: e.target.checked }))}
              style={{ width: 16, height: 16 }}
            />
            {field.isAuto ? 'مخفي في النموذج (تلقائي)' : 'مخفي (يُرسَل فارغاً)'}
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={saveEdit} style={{
            background: field.isAuto ? '#FF6D5A' : '#1565C0', color: '#fff',
            border: 'none', borderRadius: 7, padding: '9px 20px',
            fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
          }}>
            ✓ حفظ
          </button>
          <button onClick={cancelEdit} style={{
            background: '#F4F6FB', color: '#555577',
            border: '1px solid #DDE3EF', borderRadius: 7, padding: '9px 20px',
            fontFamily: 'inherit', fontSize: 14, cursor: 'pointer',
          }}>
            إلغاء
          </button>
        </div>
      </div>
    );
  }

  // ——— وضع العرض ———
  return (
    <div
      ref={setNodeRef}
      style={{
        ...dragStyle,
        background  : field.isAuto ? '#FFF8F7' : field.hidden ? '#F4F6FB' : '#fff',
        border      : `1.5px solid ${field.isAuto ? '#FFCDC9' : field.hidden ? '#DDE3EF' : '#E8EEFF'}`,
        borderRadius: 10,
        padding     : '11px 14px',
        display     : 'flex',
        alignItems  : 'center',
        gap         : 10,
        marginBottom: 8,
        opacity     : field.hidden && !field.isAuto ? 0.6 : 1,
      }}
    >
      {/* مقبض السحب */}
      <button
        {...(field.isAuto ? {} : listeners)}
        {...(field.isAuto ? {} : attributes)}
        style={{
          background: 'none', border: 'none',
          cursor    : field.isAuto ? 'default' : 'grab',
          color     : field.isAuto ? '#FFCDC9' : '#8888AA',
          fontSize  : 18, lineHeight: 1, padding: 2,
          touchAction: 'none',
        }}
        title={field.isAuto ? 'الحقول التلقائية لها ترتيب ثابت' : 'اسحب لإعادة الترتيب'}
      >
        {field.isAuto ? '🔒' : '⠿'}
      </button>

      <span style={{ fontSize: 18 }}>{FIELD_TYPE_ICONS[field.type]}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 700, color: '#1A1A2E', fontSize: 14,
          display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        }}>
          {field.arabicName}
          {field.isAuto && (
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '1px 7px',
              borderRadius: 20, background: '#FFF0EE',
              color: '#FF6D5A', border: '1px solid #FFCDC9',
            }}>
              n8n تلقائي
            </span>
          )}
          {field.hidden && !field.isAuto && (
            <span style={{ fontSize: 11, color: '#8888AA', fontWeight: 400 }}>(مخفي)</span>
          )}
        </div>
        <div style={{ fontSize: 12, color: '#8888AA', marginTop: 1 }}>
          {FIELD_TYPE_LABELS[field.type]}
          {field.options.length > 0 && ` — ${field.options.length} خيار: ${field.options.slice(0, 3).join('، ')}${field.options.length > 3 ? '...' : ''}`}
          {field.isAuto && field.excelCol && (
            <span style={{ marginRight: 8, color: '#FF6D5A', fontWeight: 700 }}>
              عمود {field.excelCol}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {!field.isAuto && (
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 8px',
            borderRadius: 20,
            background: field.required ? '#E8F5E9' : '#F4F6FB',
            color     : field.required ? '#2E7D32' : '#8888AA',
            border    : `1px solid ${field.required ? '#A5D6A7' : '#DDE3EF'}`,
          }}>
            {field.required ? 'إلزامي' : 'اختياري'}
          </span>
        )}

        <button
          onClick={openEdit}
          style={{
            background  : field.isAuto ? '#FFF0EE' : '#E3F2FD',
            border      : 'none', borderRadius: 6,
            color       : field.isAuto ? '#FF6D5A' : '#1565C0',
            padding     : '5px 12px',
            fontSize    : 13, fontWeight: 600, cursor: 'pointer',
            fontFamily  : 'inherit',
          }}
        >
          تعديل
        </button>

        {!readOnly && !field.isAuto && (
          <button
            onClick={() => {
              if (confirm(`حذف حقل "${field.arabicName}"؟`)) removeField(field.id);
            }}
            style={{
              background: '#FFEBEE', border: 'none', borderRadius: 6,
              color: '#C62828', padding: '5px 10px',
              fontSize: 13, cursor: 'pointer',
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700, color: '#555577', marginBottom: 4,
};

const inputSt: React.CSSProperties = {
  width: '100%', padding: '8px 12px',
  border: '1.5px solid #DDE3EF', borderRadius: 7,
  fontFamily: 'inherit', fontSize: 14, outline: 'none',
  transition: 'border-color .2s',
};
