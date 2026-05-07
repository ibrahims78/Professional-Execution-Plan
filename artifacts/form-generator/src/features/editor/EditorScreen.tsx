import { useState } from 'react';
import {
  DndContext, closestCenter, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { FieldCard } from './FieldCard';
import { v4 as uuid } from 'uuid';
import type { FormField } from '../../types/project';
import { FIELD_TYPE_ICONS, FIELD_TYPE_LABELS, ALL_FIELD_TYPES, TYPES_WITH_OPTIONS } from '../../constants/fieldTypes';

export function EditorScreen() {
  const config       = useProjectStore(s => s.config);
  const updateConfig = useProjectStore(s => s.updateConfig);
  const addField     = useProjectStore(s => s.addField);
  const prevStep     = useUiStore(s => s.prevStep);
  const nextStep     = useUiStore(s => s.nextStep);

  const [orgNameDraft,  setOrgNameDraft]  = useState(config?.orgName ?? '');
  const [accentColor,   setAccentColor]   = useState(config?.accentColor ?? '#1565C0');
  const [logoEmoji,     setLogoEmoji]     = useState(config?.logoEmoji ?? '🏢');
  const [showAddForm,   setShowAddForm]   = useState(false);
  const [showAutoFields,setShowAutoFields]= useState(true);
  const [newField, setNewField] = useState<Partial<FormField>>({
    type: 'text', required: true, arabicName: '', options: [],
  });
  // نص الخيارات خام لتجنّب حذف الأسطر الفارغة أثناء الكتابة
  const [newOptionsText, setNewOptionsText] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  if (!config) return null;

  const allFields  = config.fields;
  const autoFields = allFields.filter(f => f.isAuto);
  const userFields = allFields.filter(f => !f.isAuto);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    // سحب الحقول فقط بين حقول المستخدم (وليس التلقائية)
    const oldIndex = userFields.findIndex(f => f.id === active.id);
    const newIndex = userFields.findIndex(f => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(userFields, oldIndex, newIndex);
    updateConfig({ fields: [...autoFields, ...reordered] });
  }

  function handleAddField() {
    if (!newField.arabicName?.trim()) return;
    const options = newOptionsText.split('\n').map(s => s.trim()).filter(Boolean);
    addField({
      id          : uuid(),
      arabicName  : newField.arabicName.trim(),
      jsKey       : newField.arabicName.trim().replace(/\s+/g, '_').slice(0, 20),
      excelCol    : '',
      type        : (newField.type || 'text') as FormField['type'],
      placeholder : '',
      description : '',
      required    : newField.required ?? true,
      hidden      : false,
      options,
      validation  : newField.required ? ['required'] : [],
      step        : 1,
      maxRating   : (newField as FormField).maxRating || 5,
    });
    setNewField({ type: 'text', required: true, arabicName: '', options: [] });
    setNewOptionsText('');
    setShowAddForm(false);
  }

  function saveBasicInfo() {
    updateConfig({ orgName: orgNameDraft, accentColor, logoEmoji });
  }

  const canProceed = orgNameDraft.trim().length > 0 && userFields.length > 0;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E', marginBottom: 24 }}>
        ✏️ تعديل الحقول وإعدادات المشروع
      </h2>

      {/* معلومات الجهة */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>🏢 معلومات الجهة</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <label style={labelSt}>اسم الجهة / المؤسسة</label>
            <input
              value={orgNameDraft}
              onChange={e => setOrgNameDraft(e.target.value)}
              onBlur={saveBasicInfo}
              style={inputSt}
              placeholder="مثال: عيادة الأمل"
              autoFocus
            />
          </div>
          <div>
            <label style={labelSt}>الأيقونة</label>
            <input
              value={logoEmoji}
              onChange={e => setLogoEmoji(e.target.value)}
              onBlur={saveBasicInfo}
              style={{ ...inputSt, width: 60, textAlign: 'center', fontSize: 22 }}
            />
          </div>
          <div>
            <label style={labelSt}>لون النموذج</label>
            <input
              type="color"
              value={accentColor}
              onChange={e => setAccentColor(e.target.value)}
              onBlur={saveBasicInfo}
              style={{ width: 60, height: 42, border: '1.5px solid #DDE3EF', borderRadius: 7, cursor: 'pointer' }}
            />
          </div>
        </div>
      </div>

      {/* حقول n8n التلقائية */}
      <div style={cardStyle}>
        <button
          onClick={() => setShowAutoFields(v => !v)}
          style={{
            width: '100%', background: 'none', border: 'none',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            cursor: 'pointer', padding: 0, fontFamily: 'inherit',
          }}
        >
          <h3 style={{ ...sectionTitle, marginBottom: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              background: '#FFF0EE', border: '1.5px solid #FFCDC9',
              borderRadius: 8, padding: '2px 10px', fontSize: 12,
              color: '#FF6D5A', fontWeight: 800,
            }}>
              n8n
            </span>
            الحقول التلقائية ({autoFields.length})
          </h3>
          <span style={{ fontSize: 13, color: '#FF6D5A', fontWeight: 700 }}>
            {showAutoFields ? '▲ إخفاء' : '▼ إظهار'}
          </span>
        </button>

        <p style={{ fontSize: 13, color: '#8888AA', marginTop: 6, marginBottom: showAutoFields ? 14 : 0 }}>
          تُضاف تلقائياً بواسطة n8n — يمكنك تعديل أسمائها وخياراتها
        </p>

        {showAutoFields && (
          <>
            {/* Prefix fields: A, B, C */}
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#FF6D5A', marginBottom: 6 }}>
                📌 أولى الأعمدة في Sheets (A، B، C)
              </div>
              {autoFields.filter(f => f.autoPosition === 'prefix').map(field => (
                <FieldCard key={field.id} field={field} readOnly />
              ))}
            </div>

            {/* Suffix fields: الحالة، ملاحظات المسؤول */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#FF6D5A', marginBottom: 6 }}>
                📌 آخر الأعمدة في Sheets (بعد حقول المستخدم)
              </div>
              {autoFields.filter(f => f.autoPosition === 'suffix').map(field => (
                <FieldCard key={field.id} field={field} readOnly />
              ))}
            </div>

            {/* رسم الأعمدة */}
            <div style={{
              marginTop: 12, padding: '10px 14px',
              background: '#FFF8F7', borderRadius: 8,
              border: '1px solid #FFCDC9', fontSize: 12,
              overflowX: 'auto',
            }}>
              <strong style={{ color: '#FF6D5A', display: 'block', marginBottom: 6 }}>
                📊 ترتيب الأعمدة في Google Sheets:
              </strong>
              <div style={{ display: 'flex', gap: 0, flexWrap: 'nowrap', alignItems: 'stretch' }}>
                {[
                  ...autoFields.filter(f => f.autoPosition === 'prefix').map((f, i) => ({
                    col: String.fromCharCode(65 + i), name: f.arabicName, auto: true,
                  })),
                  ...userFields.map((f, i) => ({
                    col: String.fromCharCode(65 + autoFields.filter(x => x.autoPosition === 'prefix').length + i),
                    name: f.arabicName, auto: false,
                  })),
                  ...autoFields.filter(f => f.autoPosition === 'suffix').map((f, i) => ({
                    col: String.fromCharCode(65 + autoFields.filter(x => x.autoPosition === 'prefix').length + userFields.length + i),
                    name: f.arabicName, auto: true,
                  })),
                ].map((item, idx, arr) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{
                      background: item.auto ? '#FFF0EE' : '#E3F2FD',
                      border    : `1px solid ${item.auto ? '#FFCDC9' : '#90CAF9'}`,
                      borderRadius: 6, padding: '4px 8px', textAlign: 'center',
                      minWidth  : 70,
                    }}>
                      <div style={{ fontWeight: 800, fontSize: 13, color: item.auto ? '#FF6D5A' : '#1565C0' }}>
                        {item.col}
                      </div>
                      <div style={{ fontSize: 10, color: '#555577', marginTop: 1 }}>
                        {item.name}
                      </div>
                    </div>
                    {idx < arr.length - 1 && (
                      <span style={{ color: '#8888AA', fontSize: 14, margin: '0 3px' }}>→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* حقول المستخدم */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ ...sectionTitle, marginBottom: 0 }}>
            📋 حقول النموذج ({userFields.length})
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

        {/* نموذج إضافة حقل */}
        {showAddForm && (
          <div style={{
            background: '#F4F6FB', border: '1.5px solid #DDE3EF',
            borderRadius: 10, padding: 16, marginBottom: 16,
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10 }}>
              <input
                value={newField.arabicName}
                onChange={e => setNewField(d => ({ ...d, arabicName: e.target.value }))}
                style={inputSt}
                placeholder="اسم الحقل (عربي)"
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter' && !TYPES_WITH_OPTIONS.includes(newField.type as FormField['type'])) handleAddField();
                }}
              />
              <select
                value={newField.type}
                onChange={e => {
                  const t = e.target.value as FormField['type'];
                  setNewField(d => ({ ...d, type: t }));
                  if (!TYPES_WITH_OPTIONS.includes(t)) setNewOptionsText('');
                }}
                style={inputSt}
              >
                {ALL_FIELD_TYPES.map(t => (
                  <option key={t} value={t}>
                    {FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            {/* خيارات للقائمة / الراديو / المتعدد */}
            {TYPES_WITH_OPTIONS.includes(newField.type as FormField['type']) && (
              <div style={{ marginBottom: 10 }}>
                <label style={{ ...labelSt, marginBottom: 6 }}>
                  الخيارات{' '}
                  <span style={{ fontWeight: 400, color: '#8888AA' }}>(اضغط Enter للسطر التالي)</span>
                </label>
                <textarea
                  value={newOptionsText}
                  onChange={e => setNewOptionsText(e.target.value)}
                  style={{ ...inputSt, height: 100, resize: 'vertical', lineHeight: '1.8' }}
                  placeholder={'خيار 1\nخيار 2\nخيار 3'}
                />
                {newOptionsText.split('\n').filter(s => s.trim()).length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    {newOptionsText.split('\n').filter(s => s.trim()).map((opt, i) => (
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

            {/* عدد النجوم للتقييم */}
            {newField.type === 'rating' && (
              <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={labelSt}>عدد النجوم:</label>
                <select
                  value={(newField as FormField).maxRating || 5}
                  onChange={e => setNewField(d => ({ ...d, maxRating: +e.target.value }))}
                  style={{ ...inputSt, width: 90 }}
                >
                  {[3, 4, 5, 7, 10].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <span style={{ fontSize: 18 }}>{'⭐'.repeat((newField as FormField).maxRating || 5)}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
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
              <button onClick={() => { setShowAddForm(false); setNewOptionsText(''); }} style={{
                background: 'none', border: 'none', color: '#8888AA', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
              }}>
                إلغاء
              </button>
            </div>
          </div>
        )}

        {userFields.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: '#8888AA', background: '#F4F6FB', borderRadius: 10,
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
            <p>لا توجد حقول بعد. أضف حقولاً يدوياً أو ارجع لاستيراد ملف Excel.</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={userFields.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              {userFields.map(field => (
                <FieldCard key={field.id} field={field} />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* أزرار التنقل */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} style={outlineBtn}>← السابق</button>
        <button
          onClick={() => { saveBasicInfo(); if (canProceed) nextStep(); }}
          disabled={!canProceed}
          style={{
            background: canProceed ? '#1565C0' : '#8888AA',
            color: '#fff', border: 'none', borderRadius: 8,
            padding: '12px 28px', fontFamily: 'inherit',
            fontSize: 15, fontWeight: 700,
            cursor: canProceed ? 'pointer' : 'not-allowed',
          }}
        >
          التالي: إعدادات n8n ←
        </button>
      </div>
      {!canProceed && (
        <p style={{ textAlign: 'center', color: '#C62828', fontSize: 13, marginTop: 10 }}>
          {!orgNameDraft.trim() ? '⚠️ أدخل اسم الجهة أولاً' : '⚠️ أضف حقلاً واحداً على الأقل للنموذج'}
        </p>
      )}
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background  : '#fff',
  borderRadius: 14,
  padding     : '24px',
  boxShadow   : '0 4px 16px rgba(21,101,192,.08)',
  marginBottom: 20,
};

const sectionTitle: React.CSSProperties = {
  fontSize: 16, fontWeight: 700, color: '#1A1A2E', marginBottom: 16,
};

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700, color: '#555577', marginBottom: 4,
};

const inputSt: React.CSSProperties = {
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
