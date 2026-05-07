import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useProjectStore } from '../../store/projectStore';
import { FIELD_TYPE_LABELS, FIELD_TYPE_ICONS, ALL_FIELD_TYPES, TYPES_WITH_OPTIONS, TYPES_WITH_RANGE } from '../../constants/fieldTypes';
import type { FormField } from '../../types/project';

interface Props {
  field    : FormField;
  readOnly?: boolean;
}

export function FieldCard({ field, readOnly }: Props) {
  const [editing,     setEditing]     = useState(false);
  const [draft,       setDraft]       = useState<FormField>(field);
  const [optionsText, setOptionsText] = useState(field.options.join('\n'));

  const updateField = useProjectStore(s => s.updateField);
  const removeField = useProjectStore(s => s.removeField);
  const addField    = useProjectStore(s => s.addField);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const isAuto    = !!field.isAuto;
  const accentHex = isAuto ? '#FF6D5A' : '#1565C0';

  function openEdit() {
    setDraft(field);
    setOptionsText(field.options.join('\n'));
    setEditing(true);
  }

  function saveEdit() {
    const finalOptions = TYPES_WITH_OPTIONS.includes(draft.type)
      ? optionsText.split('\n').map(s => s.trim()).filter(Boolean)
      : [];
    updateField(field.id, { ...draft, options: finalOptions });
    setEditing(false);
  }

  function cancelEdit() {
    setDraft(field);
    setOptionsText(field.options.join('\n'));
    setEditing(false);
  }

  function duplicateField() {
    addField({
      ...field,
      id        : uuid(),
      arabicName: field.arabicName + ' (نسخة)',
      jsKey     : field.jsKey + '_copy',
      isAuto    : false,
    });
  }

  /* ——— وضع التعديل ——— */
  if (editing) {
    return (
      <div style={{
        background: '#fff', border: `2px solid ${accentHex}`,
        borderRadius: 12, padding: '20px',
        boxShadow: `0 4px 20px ${isAuto ? 'rgba(255,109,90,.15)' : 'rgba(21,101,192,.12)'}`,
        marginBottom: 10,
      }}>
        {isAuto && (
          <div style={{ fontSize: 12, color: '#FF6D5A', fontWeight: 700, marginBottom: 12 }}>
            🔒 حقل تلقائي — يمكن تعديل الاسم والوصف والخيارات فقط
          </div>
        )}

        {/* الاسم + النوع */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={lbl}>اسم الحقل (عربي)</label>
            <input
              value={draft.arabicName}
              onChange={e => setDraft(d => ({ ...d, arabicName: e.target.value }))}
              style={inp} autoFocus
            />
          </div>
          <div>
            <label style={lbl}>نوع الحقل</label>
            <select
              value={draft.type}
              disabled={isAuto}
              onChange={e => setDraft(d => ({ ...d, type: e.target.value as FormField['type'], options: [] }))}
              style={{ ...inp, opacity: isAuto ? 0.6 : 1 }}
            >
              {ALL_FIELD_TYPES.map(t => (
                <option key={t} value={t}>
                  {FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* نص توضيحي (placeholder) */}
        {!isAuto && (
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>نص توضيحي (placeholder)</label>
            <input
              value={draft.placeholder}
              onChange={e => setDraft(d => ({ ...d, placeholder: e.target.value }))}
              style={inp}
              placeholder={`مثال: أدخل ${draft.arabicName} هنا...`}
            />
          </div>
        )}

        {/* وصف / تلميح */}
        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>
            وصف مساعد{' '}
            <span style={{ fontWeight: 400, color: '#8888AA' }}>(يظهر تحت الحقل في النموذج)</span>
          </label>
          <input
            value={draft.description}
            onChange={e => setDraft(d => ({ ...d, description: e.target.value }))}
            style={inp}
            placeholder="مثال: الرجاء إدخال رقم هاتف صالح بصيغة 05xxxxxxxx"
          />
        </div>

        {/* خيارات القائمة / الراديو / المتعدد */}
        {TYPES_WITH_OPTIONS.includes(draft.type) && (
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>
              الخيارات{' '}
              <span style={{ fontWeight: 400, color: '#8888AA' }}>(سطر لكل خيار)</span>
            </label>
            <textarea
              value={optionsText}
              onChange={e => setOptionsText(e.target.value)}
              style={{ ...inp, height: 110, resize: 'vertical', lineHeight: '1.9' }}
              placeholder={'خيار 1\nخيار 2\nخيار 3'}
            />
            {optionsText.split('\n').filter(s => s.trim()).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                {optionsText.split('\n').filter(s => s.trim()).map((opt, i) => (
                  <span key={i} style={{
                    background: '#E3F2FD', borderRadius: 20,
                    padding: '2px 10px', fontSize: 12, color: '#1565C0', border: '1px solid #90CAF9',
                  }}>
                    {opt.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* rating: عدد النجوم */}
        {draft.type === 'rating' && (
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>عدد النجوم (الحد الأقصى)</label>
            <select
              value={draft.maxRating || 5}
              onChange={e => setDraft(d => ({ ...d, maxRating: +e.target.value }))}
              style={{ ...inp, width: 100 }}
            >
              {[3, 4, 5, 7, 10].map(n => (
                <option key={n} value={n}>{n} نجوم</option>
              ))}
            </select>
            <span style={{ marginRight: 10, fontSize: 20 }}>
              {'⭐'.repeat(draft.maxRating || 5)}
            </span>
          </div>
        )}

        {/* min/max للأرقام والتواريخ والوقت */}
        {TYPES_WITH_RANGE.includes(draft.type) && draft.type !== 'rating' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={lbl}>الحد الأدنى</label>
              <input
                value={draft.minValue || ''}
                onChange={e => setDraft(d => ({ ...d, minValue: e.target.value }))}
                style={inp}
                type={draft.type === 'number' ? 'number' : draft.type}
              />
            </div>
            <div>
              <label style={lbl}>الحد الأقصى</label>
              <input
                value={draft.maxValue || ''}
                onChange={e => setDraft(d => ({ ...d, maxValue: e.target.value }))}
                style={inp}
                type={draft.type === 'number' ? 'number' : draft.type}
              />
            </div>
          </div>
        )}

        {/* إلزامي + مخفي */}
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
          {!isAuto && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              <input
                type="checkbox" checked={draft.required}
                onChange={e => setDraft(d => ({ ...d, required: e.target.checked }))}
                style={{ width: 16, height: 16 }}
              />
              إلزامي
            </label>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox" checked={draft.hidden}
              onChange={e => setDraft(d => ({ ...d, hidden: e.target.checked }))}
              style={{ width: 16, height: 16 }}
            />
            {isAuto ? 'مخفي في النموذج (تلقائي)' : 'مخفي (لا يظهر للمستخدم)'}
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={saveEdit} style={{
            background: accentHex, color: '#fff', border: 'none',
            borderRadius: 7, padding: '9px 22px',
            fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
          }}>✓ حفظ</button>
          <button onClick={cancelEdit} style={{
            background: '#F4F6FB', color: '#555577',
            border: '1px solid #DDE3EF', borderRadius: 7, padding: '9px 18px',
            fontFamily: 'inherit', fontSize: 14, cursor: 'pointer',
          }}>إلغاء</button>
        </div>
      </div>
    );
  }

  /* ——— وضع العرض ——— */
  return (
    <div
      ref={setNodeRef}
      style={{
        transform : CSS.Transform.toString(transform),
        transition,
        opacity   : isDragging ? 0.45 : 1,
        background: isAuto ? '#FFF8F7' : field.hidden ? '#F7F7FB' : '#fff',
        border    : `1.5px solid ${isAuto ? '#FFCDC9' : field.hidden ? '#DDE3EF' : '#E8EEFF'}`,
        borderRadius: 10,
        padding   : '11px 14px',
        display   : 'flex', alignItems: 'center', gap: 10,
        marginBottom: 8,
      }}
    >
      {/* مقبض السحب */}
      <button
        {...(isAuto ? {} : listeners)}
        {...(isAuto ? {} : attributes)}
        style={{
          background: 'none', border: 'none',
          cursor    : isAuto ? 'default' : 'grab',
          color     : isAuto ? '#FFCDC9' : '#AAAACC',
          fontSize  : 18, padding: 2, touchAction: 'none',
        }}
        title={isAuto ? 'ترتيب ثابت' : 'اسحب لإعادة الترتيب'}
      >
        {isAuto ? '🔒' : '⠿'}
      </button>

      <span style={{ fontSize: 20 }}>{FIELD_TYPE_ICONS[field.type]}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 700, color: '#1A1A2E', fontSize: 14,
          display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        }}>
          {field.arabicName}
          {isAuto && (
            <span style={{
              fontSize: 10, fontWeight: 800, padding: '1px 8px', borderRadius: 20,
              background: '#FFF0EE', color: '#FF6D5A', border: '1px solid #FFCDC9',
            }}>n8n تلقائي</span>
          )}
          {field.hidden && !isAuto && (
            <span style={{ fontSize: 11, color: '#8888AA', fontWeight: 400 }}>(مخفي)</span>
          )}
        </div>
        <div style={{ fontSize: 12, color: '#8888AA', marginTop: 2 }}>
          {FIELD_TYPE_LABELS[field.type]}
          {field.type === 'rating' && ` — ${field.maxRating || 5} نجوم`}
          {TYPES_WITH_OPTIONS.includes(field.type) && field.options.length > 0 &&
            ` — ${field.options.length} خيار: ${field.options.slice(0, 3).join('، ')}${field.options.length > 3 ? '...' : ''}`
          }
          {field.description && (
            <span style={{ marginRight: 6, color: '#AAAACC' }}>· {field.description.slice(0, 30)}{field.description.length > 30 ? '...' : ''}</span>
          )}
          {isAuto && field.excelCol && (
            <span style={{ marginRight: 8, color: '#FF6D5A', fontWeight: 700 }}>عمود {field.excelCol}</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {!isAuto && (
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
            background: field.required ? '#E8F5E9' : '#F4F6FB',
            color     : field.required ? '#2E7D32' : '#8888AA',
            border    : `1px solid ${field.required ? '#A5D6A7' : '#DDE3EF'}`,
          }}>
            {field.required ? 'إلزامي' : 'اختياري'}
          </span>
        )}

        {/* نسخ */}
        {!isAuto && (
          <button
            onClick={duplicateField}
            title="نسخ الحقل"
            style={{
              background: '#F4F6FB', border: '1px solid #DDE3EF', borderRadius: 6,
              color: '#555577', padding: '5px 9px', fontSize: 13, cursor: 'pointer',
            }}
          >⧉</button>
        )}

        {/* تعديل */}
        <button
          onClick={openEdit}
          style={{
            background : isAuto ? '#FFF0EE' : '#E3F2FD', border: 'none', borderRadius: 6,
            color      : accentHex, padding: '5px 12px',
            fontSize   : 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          }}
        >تعديل</button>

        {/* حذف */}
        {!readOnly && !isAuto && (
          <button
            onClick={() => { if (confirm(`حذف حقل "${field.arabicName}"؟`)) removeField(field.id); }}
            style={{
              background: '#FFEBEE', border: 'none', borderRadius: 6,
              color: '#C62828', padding: '5px 10px', fontSize: 13, cursor: 'pointer',
            }}
          >✕</button>
        )}
      </div>
    </div>
  );
}

const lbl: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700, color: '#555577', marginBottom: 4,
};
const inp: React.CSSProperties = {
  width: '100%', padding: '8px 12px', border: '1.5px solid #DDE3EF', borderRadius: 7,
  fontFamily: 'inherit', fontSize: 14, outline: 'none', transition: 'border-color .2s',
};
