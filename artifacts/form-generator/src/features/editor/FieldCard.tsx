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
  const mainColor = isAuto ? '#FF6D5A' : '#2563EB';
  const mainBg    = isAuto ? '#FFF4F2' : '#EFF6FF';
  const mainBorder = isAuto ? '#FECACA' : '#BFDBFE';

  function openEdit() { setDraft(field); setOptionsText(field.options.join('\n')); setEditing(true); }
  function cancelEdit() { setDraft(field); setOptionsText(field.options.join('\n')); setEditing(false); }

  function saveEdit() {
    const finalOptions = TYPES_WITH_OPTIONS.includes(draft.type)
      ? optionsText.split('\n').map(s => s.trim()).filter(Boolean)
      : [];
    updateField(field.id, { ...draft, options: finalOptions });
    setEditing(false);
  }

  function duplicateField() {
    addField({ ...field, id: uuid(), arabicName: field.arabicName + ' (نسخة)', jsKey: field.jsKey + '_copy', isAuto: false });
  }

  if (editing) {
    return (
      <div style={{
        background: '#fff', border: `2px solid ${mainColor}`,
        borderRadius: 12, padding: 20, marginBottom: 10,
        boxShadow: `0 4px 20px ${mainColor}20`,
      }}>
        {isAuto && (
          <div style={{
            fontSize: 12, color: '#FF6D5A', fontWeight: 700, marginBottom: 12,
            padding: '6px 10px', background: '#FFF4F2', borderRadius: 6, border: '1px solid #FECACA',
          }}>
            🔒 حقل تلقائي — يمكن تعديل الاسم والوصف فقط
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={lbl}>اسم الحقل (عربي)</label>
            <input value={draft.arabicName} onChange={e => setDraft(d => ({ ...d, arabicName: e.target.value }))} className="input-base" autoFocus />
          </div>
          <div>
            <label style={lbl}>نوع الحقل</label>
            <select
              value={draft.type} disabled={isAuto}
              onChange={e => setDraft(d => ({ ...d, type: e.target.value as FormField['type'], options: [] }))}
              className="input-base"
              style={{ opacity: isAuto ? .6 : 1 }}
            >
              {ALL_FIELD_TYPES.map(t => (
                <option key={t} value={t}>{FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}</option>
              ))}
            </select>
          </div>
        </div>

        {!isAuto && (
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>نص توضيحي (Placeholder)</label>
            <input value={draft.placeholder} onChange={e => setDraft(d => ({ ...d, placeholder: e.target.value }))} className="input-base" placeholder={`مثال: أدخل ${draft.arabicName} هنا...`} />
          </div>
        )}

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>وصف مساعد <span style={{ fontWeight: 400, color: '#94A3B8' }}>(يظهر تحت الحقل)</span></label>
          <input value={draft.description} onChange={e => setDraft(d => ({ ...d, description: e.target.value }))} className="input-base" placeholder="مثال: الرجاء إدخال رقم هاتف صالح" />
        </div>

        {TYPES_WITH_OPTIONS.includes(draft.type) && (
          <div style={{ marginBottom: 12 }}>
            <label style={lbl}>الخيارات <span style={{ fontWeight: 400, color: '#94A3B8' }}>(سطر لكل خيار)</span></label>
            <textarea
              value={optionsText} onChange={e => setOptionsText(e.target.value)}
              className="input-base" style={{ height: 110, resize: 'vertical', lineHeight: '1.9' }}
              placeholder={'خيار 1\nخيار 2\nخيار 3'}
            />
            {optionsText.split('\n').filter(s => s.trim()).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                {optionsText.split('\n').filter(s => s.trim()).map((opt, i) => (
                  <span key={i} className="badge badge-blue">{opt.trim()}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {draft.type === 'rating' && (
          <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={lbl}>عدد النجوم:</label>
            <select value={draft.maxRating || 5} onChange={e => setDraft(d => ({ ...d, maxRating: +e.target.value }))} className="input-base" style={{ width: 100 }}>
              {[3, 4, 5, 7, 10].map(n => <option key={n} value={n}>{n} نجوم</option>)}
            </select>
            <span style={{ fontSize: 20 }}>{'⭐'.repeat(draft.maxRating || 5)}</span>
          </div>
        )}

        {TYPES_WITH_RANGE.includes(draft.type) && draft.type !== 'rating' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={lbl}>الحد الأدنى</label>
              <input value={draft.minValue || ''} onChange={e => setDraft(d => ({ ...d, minValue: e.target.value }))} className="input-base" type={draft.type === 'number' ? 'number' : draft.type} />
            </div>
            <div>
              <label style={lbl}>الحد الأقصى</label>
              <input value={draft.maxValue || ''} onChange={e => setDraft(d => ({ ...d, maxValue: e.target.value }))} className="input-base" type={draft.type === 'number' ? 'number' : draft.type} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 14 }}>
          {!isAuto && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              <input type="checkbox" checked={draft.required} onChange={e => setDraft(d => ({ ...d, required: e.target.checked }))} style={{ accentColor: '#2563EB' }} />
              إلزامي
            </label>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            <input type="checkbox" checked={draft.hidden} onChange={e => setDraft(d => ({ ...d, hidden: e.target.checked }))} style={{ accentColor: '#475569' }} />
            {isAuto ? 'مخفي تلقائياً' : 'مخفي في النموذج'}
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={saveEdit} style={{ background: mainColor, color: '#fff', border: 'none', borderRadius: 8, padding: '9px 22px', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            ✓ حفظ
          </button>
          <button onClick={cancelEdit} style={{ background: '#F8FAFC', color: '#64748B', border: '1px solid #E2E8F0', borderRadius: 8, padding: '9px 18px', fontFamily: 'inherit', fontSize: 14, cursor: 'pointer' }}>
            إلغاء
          </button>
        </div>
      </div>
    );
  }

  /* ── View mode ── */
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        background: isAuto ? '#FFF8F7' : field.hidden ? '#F8FAFC' : '#fff',
        border: `1.5px solid ${isAuto ? '#FECACA' : field.hidden ? '#E2E8F0' : '#E8EEFF'}`,
        borderRadius: 10, padding: '11px 14px',
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8,
        transition: 'box-shadow .2s',
      }}
    >
      {/* Drag handle */}
      <button
        {...(isAuto ? {} : listeners)}
        {...(isAuto ? {} : attributes)}
        style={{
          background: 'none', border: 'none',
          cursor: isAuto ? 'default' : 'grab',
          color: isAuto ? '#FECACA' : '#CBD5E1',
          fontSize: 18, padding: 2, touchAction: 'none',
        }}
        title={isAuto ? 'ترتيب ثابت' : 'اسحب لإعادة الترتيب'}
      >
        {isAuto ? '🔒' : '⠿'}
      </button>

      <span style={{ fontSize: 20 }}>{FIELD_TYPE_ICONS[field.type]}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {field.arabicName}
          {isAuto && <span className="badge badge-orange">n8n تلقائي</span>}
          {field.hidden && !isAuto && <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 400 }}>(مخفي)</span>}
        </div>
        <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
          {FIELD_TYPE_LABELS[field.type]}
          {field.type === 'rating' && ` — ${field.maxRating || 5} نجوم`}
          {TYPES_WITH_OPTIONS.includes(field.type) && field.options.length > 0 &&
            ` — ${field.options.length} خيار: ${field.options.slice(0, 3).join('، ')}${field.options.length > 3 ? '...' : ''}`
          }
          {field.description && (
            <span style={{ marginRight: 8, color: '#CBD5E1' }}>· {field.description.slice(0, 30)}{field.description.length > 30 ? '...' : ''}</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {!isAuto && (
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 20,
            background: field.required ? '#ECFDF5' : '#F8FAFC',
            color: field.required ? '#059669' : '#94A3B8',
            border: `1px solid ${field.required ? '#A7F3D0' : '#E2E8F0'}`,
          }}>
            {field.required ? 'إلزامي' : 'اختياري'}
          </span>
        )}

        {!isAuto && (
          <button
            onClick={duplicateField} title="نسخ"
            style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6, color: '#64748B', padding: '5px 9px', fontSize: 13, cursor: 'pointer' }}
          >
            ⧉
          </button>
        )}

        <button
          onClick={openEdit}
          style={{
            background: isAuto ? '#FFF4F2' : '#EFF6FF', border: 'none', borderRadius: 6,
            color: mainColor, padding: '5px 12px', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          تعديل
        </button>

        {!readOnly && !isAuto && (
          <button
            onClick={() => { if (confirm(`حذف حقل "${field.arabicName}"؟`)) removeField(field.id); }}
            style={{ background: '#FEF2F2', border: 'none', borderRadius: 6, color: '#DC2626', padding: '5px 10px', fontSize: 13, cursor: 'pointer' }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

const lbl: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#64748B', marginBottom: 5,
  textTransform: 'uppercase', letterSpacing: '.03em',
};
