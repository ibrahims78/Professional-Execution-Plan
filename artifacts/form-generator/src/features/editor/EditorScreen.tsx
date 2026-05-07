import { useState } from 'react';
import {
  DndContext, closestCenter, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { FieldCard } from './FieldCard';
import { v4 as uuid } from 'uuid';
import type { FormField } from '../../types/project';

export function EditorScreen() {
  const config      = useProjectStore(s => s.config);
  const updateConfig= useProjectStore(s => s.updateConfig);
  const addField    = useProjectStore(s => s.addField);
  const prevStep    = useUiStore(s => s.prevStep);
  const nextStep    = useUiStore(s => s.nextStep);

  const [orgNameDraft, setOrgNameDraft] = useState(config?.orgName ?? '');
  const [accentColor,  setAccentColor]  = useState(config?.accentColor ?? '#1565C0');
  const [logoEmoji,    setLogoEmoji]    = useState(config?.logoEmoji ?? '🏢');
  const [showAddForm,  setShowAddForm]  = useState(false);
  const [newField,     setNewField]     = useState<Partial<FormField>>({
    type: 'text', required: true, arabicName: '', options: [],
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  if (!config) return null;

  const fields = config.fields;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = fields.findIndex(f => f.id === active.id);
    const newIndex = fields.findIndex(f => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(fields, oldIndex, newIndex);
    updateConfig({ fields: reordered });
  }

  function handleAddField() {
    if (!newField.arabicName?.trim()) return;
    addField({
      id         : uuid(),
      arabicName : newField.arabicName.trim(),
      jsKey      : newField.arabicName.trim().replace(/\s+/g, '_').slice(0, 20),
      excelCol   : '',
      type       : (newField.type || 'text') as FormField['type'],
      placeholder: '',
      required   : newField.required ?? true,
      hidden     : false,
      options    : newField.options || [],
      validation : newField.required ? ['required'] : [],
      step       : 1,
    });
    setNewField({ type: 'text', required: true, arabicName: '', options: [] });
    setShowAddForm(false);
  }

  function saveBasicInfo() {
    updateConfig({ orgName: orgNameDraft, accentColor, logoEmoji });
  }

  const canProceed = orgNameDraft.trim().length > 0 && fields.length > 0;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E', marginBottom: 24 }}>
        ✏️ تعديل الحقول وإعدادات المشروع
      </h2>

      {/* المعلومات الأساسية */}
      <div style={{
        background: '#fff',
        borderRadius: 14,
        padding: '24px',
        boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        marginBottom: 20,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1A1A2E', marginBottom: 16 }}>
          🏢 معلومات الجهة
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12, marginBottom: 12, alignItems: 'flex-end' }}>
          <div>
            <label style={labelStyle}>اسم الجهة / المؤسسة</label>
            <input
              value={orgNameDraft}
              onChange={e => setOrgNameDraft(e.target.value)}
              onBlur={saveBasicInfo}
              style={inputStyle}
              placeholder="مثال: عيادة الأمل"
              autoFocus
            />
          </div>
          <div>
            <label style={labelStyle}>الأيقونة</label>
            <input
              value={logoEmoji}
              onChange={e => { setLogoEmoji(e.target.value); }}
              onBlur={saveBasicInfo}
              style={{ ...inputStyle, width: 60, textAlign: 'center', fontSize: 22 }}
            />
          </div>
          <div>
            <label style={labelStyle}>لون النموذج</label>
            <input
              type="color"
              value={accentColor}
              onChange={e => { setAccentColor(e.target.value); }}
              onBlur={saveBasicInfo}
              style={{ width: 60, height: 42, border: '1.5px solid #DDE3EF', borderRadius: 7, cursor: 'pointer' }}
            />
          </div>
        </div>
      </div>

      {/* محرر الحقول */}
      <div style={{
        background: '#fff',
        borderRadius: 14,
        padding: '24px',
        boxShadow: '0 4px 16px rgba(21,101,192,.08)',
        marginBottom: 20,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1A1A2E' }}>
            📋 حقول النموذج ({fields.length})
          </h3>
          <button
            onClick={() => setShowAddForm(v => !v)}
            style={{
              background: '#1565C0', color: '#fff',
              border: 'none', borderRadius: 7, padding: '8px 18px',
              fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + إضافة حقل
          </button>
        </div>

        {showAddForm && (
          <div style={{
            background: '#F4F6FB',
            border: '1.5px solid #DDE3EF',
            borderRadius: 10, padding: 16,
            marginBottom: 16,
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, marginBottom: 10 }}>
              <input
                value={newField.arabicName}
                onChange={e => setNewField(d => ({ ...d, arabicName: e.target.value }))}
                style={inputStyle}
                placeholder="اسم الحقل (عربي)"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleAddField()}
              />
              <select
                value={newField.type}
                onChange={e => setNewField(d => ({ ...d, type: e.target.value as FormField['type'] }))}
                style={{ ...inputStyle, width: 140 }}
              >
                <option value="text">📝 نص</option>
                <option value="tel">📱 هاتف</option>
                <option value="email">📧 بريد</option>
                <option value="number">🔢 رقم</option>
                <option value="date">📅 تاريخ</option>
                <option value="textarea">📄 نص طويل</option>
                <option value="select">📋 قائمة</option>
                <option value="checkbox">☑️ خانة</option>
              </select>
            </div>
            {newField.type === 'select' && (
              <textarea
                value={(newField.options || []).join('\n')}
                onChange={e => setNewField(d => ({ ...d, options: e.target.value.split('\n').filter(Boolean) }))}
                style={{ ...inputStyle, height: 80, marginBottom: 10 }}
                placeholder="خيار 1&#10;خيار 2&#10;خيار 3"
              />
            )}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer', fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={newField.required ?? true}
                  onChange={e => setNewField(d => ({ ...d, required: e.target.checked }))}
                />
                إلزامي
              </label>
              <button onClick={handleAddField} style={{
                background: '#1565C0', color: '#fff',
                border: 'none', borderRadius: 7, padding: '7px 18px',
                fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
              }}>
                إضافة
              </button>
              <button onClick={() => setShowAddForm(false)} style={{
                background: 'none', border: 'none', color: '#8888AA', cursor: 'pointer', fontSize: 14,
              }}>
                إلغاء
              </button>
            </div>
          </div>
        )}

        {fields.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: '#8888AA', background: '#F4F6FB',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
            <p>لا توجد حقول بعد. أضف حقولاً أو استورد ملف Excel.</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={fields.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              {fields.map(field => (
                <FieldCard key={field.id} field={field} />
              ))}
            </SortableContext>
          </DndContext>
        )}

        {/* الحقول التلقائية من n8n */}
        <div style={{
          marginTop: 16,
          padding: '12px 16px',
          background: '#FFF0EE',
          borderRadius: 8,
          border: '1px solid #FFCDC9',
          fontSize: 13, color: '#555577',
        }}>
          <strong style={{ color: '#FF6D5A' }}>🔒 الحقول التلقائية (تُضاف بواسطة n8n):</strong>
          <br/>رقم الطلب | تاريخ الإرسال | وقت الإرسال | الحالة | ملاحظات المسؤول
        </div>
      </div>

      {/* أزرار التنقل */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} style={outlineBtn}>
          ← السابق
        </button>
        <button
          onClick={() => {
            saveBasicInfo();
            if (canProceed) nextStep();
          }}
          disabled={!canProceed}
          style={{
            background: canProceed ? '#1565C0' : '#8888AA',
            color: '#fff', border: 'none', borderRadius: 8,
            padding: '12px 28px', fontFamily: 'inherit',
            fontSize: 15, fontWeight: 700, cursor: canProceed ? 'pointer' : 'not-allowed',
            transition: 'all .2s',
          }}
        >
          التالي: إعدادات n8n ←
        </button>
      </div>

      {!canProceed && (
        <p style={{ textAlign: 'center', color: '#C62828', fontSize: 13, marginTop: 10 }}>
          {!orgNameDraft.trim() ? '⚠️ أدخل اسم الجهة أولاً' : '⚠️ أضف حقلاً واحداً على الأقل'}
        </p>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700,
  color: '#555577', marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  border: '1.5px solid #DDE3EF', borderRadius: 7,
  fontFamily: 'inherit', fontSize: 14, outline: 'none',
};

const outlineBtn: React.CSSProperties = {
  background: '#fff', color: '#1565C0',
  border: '1.5px solid #1565C0', borderRadius: 8,
  padding: '12px 24px', fontFamily: 'inherit',
  fontSize: 15, fontWeight: 600, cursor: 'pointer',
};
