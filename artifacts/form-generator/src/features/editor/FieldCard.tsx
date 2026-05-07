import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useProjectStore } from '../../store/projectStore';
import { FIELD_TYPE_LABELS, FIELD_TYPE_ICONS, ALL_FIELD_TYPES } from '../../constants/fieldTypes';
import type { FormField } from '../../types/project';

interface Props {
  field: FormField;
}

export function FieldCard({ field }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState<FormField>(field);

  const updateField  = useProjectStore(s => s.updateField);
  const removeField  = useProjectStore(s => s.removeField);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  function saveEdit() {
    updateField(field.id, draft);
    setEditing(false);
  }

  function cancelEdit() {
    setDraft(field);
    setEditing(false);
  }

  if (editing) {
    return (
      <div style={{
        background: '#fff',
        border: '2px solid #1565C0',
        borderRadius: 12,
        padding: '18px',
        boxShadow: '0 4px 16px rgba(21,101,192,.12)',
        marginBottom: 10,
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#555577', display: 'block', marginBottom: 4 }}>
              اسم الحقل (عربي)
            </label>
            <input
              value={draft.arabicName}
              onChange={e => setDraft(d => ({ ...d, arabicName: e.target.value }))}
              style={inputStyle}
              autoFocus
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#555577', display: 'block', marginBottom: 4 }}>
              نوع الحقل
            </label>
            <select
              value={draft.type}
              onChange={e => setDraft(d => ({ ...d, type: e.target.value as FormField['type'] }))}
              style={inputStyle}
            >
              {ALL_FIELD_TYPES.map(t => (
                <option key={t} value={t}>
                  {FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#555577', display: 'block', marginBottom: 4 }}>
            نص توضيحي (placeholder)
          </label>
          <input
            value={draft.placeholder}
            onChange={e => setDraft(d => ({ ...d, placeholder: e.target.value }))}
            style={inputStyle}
            placeholder={`مثال: أدخل ${draft.arabicName} هنا...`}
          />
        </div>

        {draft.type === 'select' && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#555577', display: 'block', marginBottom: 4 }}>
              خيارات القائمة (سطر لكل خيار)
            </label>
            <textarea
              value={draft.options.join('\n')}
              onChange={e => setDraft(d => ({ ...d, options: e.target.value.split('\n').filter(Boolean) }))}
              style={{ ...inputStyle, height: 90, resize: 'vertical' }}
              placeholder="خيار 1&#10;خيار 2&#10;خيار 3"
            />
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 6,
            cursor: 'pointer', fontSize: 14, fontWeight: 600,
          }}>
            <input
              type="checkbox"
              checked={draft.required}
              onChange={e => setDraft(d => ({ ...d, required: e.target.checked }))}
              style={{ width: 16, height: 16 }}
            />
            حقل إلزامي
          </label>

          <label style={{
            display: 'flex', alignItems: 'center', gap: 6,
            cursor: 'pointer', fontSize: 14, fontWeight: 600,
          }}>
            <input
              type="checkbox"
              checked={draft.hidden}
              onChange={e => setDraft(d => ({ ...d, hidden: e.target.checked }))}
              style={{ width: 16, height: 16 }}
            />
            مخفي (يُرسَل فارغاً)
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={saveEdit} style={{
            background: '#1565C0', color: '#fff',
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

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: field.hidden ? '#F4F6FB' : '#fff',
        border: `1.5px solid ${field.hidden ? '#DDE3EF' : '#E8EEFF'}`,
        borderRadius: 10,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
        opacity: field.hidden ? 0.6 : 1,
      }}
    >
      <button
        {...listeners}
        {...attributes}
        style={{
          background: 'none', border: 'none',
          cursor: 'grab', color: '#8888AA',
          fontSize: 18, lineHeight: 1, padding: 2,
          touchAction: 'none',
        }}
        title="اسحب لإعادة الترتيب"
      >
        ⠿
      </button>

      <span style={{ fontSize: 20 }}>{FIELD_TYPE_ICONS[field.type]}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: '#1A1A2E', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          {field.arabicName}
          {field.hidden && <span style={{ fontSize: 11, color: '#8888AA', fontWeight: 400 }}>(مخفي)</span>}
        </div>
        <div style={{ fontSize: 12, color: '#8888AA' }}>
          {FIELD_TYPE_LABELS[field.type]}
          {field.options.length > 0 && ` (${field.options.length} خيار)`}
        </div>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        flexShrink: 0,
      }}>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: '2px 8px',
          borderRadius: 20,
          background: field.required ? '#E8F5E9' : '#F4F6FB',
          color: field.required ? '#2E7D32' : '#8888AA',
          border: `1px solid ${field.required ? '#A5D6A7' : '#DDE3EF'}`,
        }}>
          {field.required ? 'إلزامي' : 'اختياري'}
        </span>

        <button
          onClick={() => { setDraft(field); setEditing(true); }}
          style={{
            background: '#E3F2FD', border: 'none', borderRadius: 6,
            color: '#1565C0', padding: '5px 12px',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          تعديل
        </button>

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
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1.5px solid #DDE3EF',
  borderRadius: 7,
  fontFamily: 'inherit',
  fontSize: 14,
  outline: 'none',
  transition: 'border-color .2s',
};
