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

  const [orgNameDraft,   setOrgNameDraft]   = useState(config?.orgName ?? '');
  const [accentColor,    setAccentColor]    = useState(config?.accentColor ?? '#2563EB');
  const [logoEmoji,      setLogoEmoji]      = useState(config?.logoEmoji ?? '🏢');
  const [showAddForm,    setShowAddForm]    = useState(false);
  const [showAutoFields, setShowAutoFields] = useState(true);
  const [newField,       setNewField]       = useState<Partial<FormField>>({
    type: 'text', required: true, arabicName: '', options: [],
  });
  const [newOptionsText, setNewOptionsText] = useState('');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  if (!config) return null;

  const allFields  = config.fields;
  const autoFields = allFields.filter(f => f.isAuto);
  const userFields = allFields.filter(f => !f.isAuto);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = userFields.findIndex(f => f.id === active.id);
    const newIndex = userFields.findIndex(f => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    updateConfig({ fields: [...autoFields, ...arrayMove(userFields, oldIndex, newIndex)] });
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
    <div style={{ maxWidth: 780, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>✏️ تعديل الحقول</h2>
        <p style={{ color: '#94A3B8', fontSize: 14, marginTop: 4 }}>
          أضف الحقول، رتّبها بالسحب والإفلات، وخصّص إعدادات المشروع
        </p>
      </div>

      {/* معلومات الجهة */}
      <div className="card" style={{ padding: 24, marginBottom: 18 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '.04em', color: '#64748B' }}>
          🏢 معلومات الجهة
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>اسم الجهة / المؤسسة *</label>
            <input
              value={orgNameDraft}
              onChange={e => setOrgNameDraft(e.target.value)}
              onBlur={saveBasicInfo}
              className="input-base"
              placeholder="مثال: عيادة الأمل"
              autoFocus
            />
          </div>
          <div>
            <label style={lbl}>الأيقونة</label>
            <input
              value={logoEmoji}
              onChange={e => setLogoEmoji(e.target.value)}
              onBlur={saveBasicInfo}
              className="input-base"
              style={{ width: 64, textAlign: 'center', fontSize: 22 }}
            />
          </div>
          <div>
            <label style={lbl}>لون النموذج</label>
            <input
              type="color"
              value={accentColor}
              onChange={e => setAccentColor(e.target.value)}
              onBlur={saveBasicInfo}
              style={{ width: 64, height: 44, border: '1.5px solid #E2E8F0', borderRadius: 8, cursor: 'pointer', padding: 4 }}
            />
          </div>
        </div>
      </div>

      {/* الحقول التلقائية */}
      <div className="card" style={{ padding: 24, marginBottom: 18 }}>
        <button
          onClick={() => setShowAutoFields(v => !v)}
          style={{
            width: '100%', background: 'none', border: 'none',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            cursor: 'pointer', padding: 0, fontFamily: 'inherit',
          }}
        >
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#64748B', display: 'flex', alignItems: 'center', gap: 8, textTransform: 'uppercase', letterSpacing: '.04em' }}>
            <span className="badge badge-orange">n8n</span>
            الحقول التلقائية ({autoFields.length})
          </h3>
          <span style={{ fontSize: 12, color: '#FF6D5A', fontWeight: 700 }}>
            {showAutoFields ? '▲ إخفاء' : '▼ إظهار'}
          </span>
        </button>

        <p style={{ fontSize: 13, color: '#94A3B8', marginTop: 6, marginBottom: showAutoFields ? 14 : 0 }}>
          تُضاف تلقائياً بواسطة n8n — يمكن تعديل أسمائها وخياراتها
        </p>

        {showAutoFields && (
          <>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#FF6D5A', marginBottom: 6 }}>
                📌 أولى الأعمدة (A، B، C)
              </div>
              {autoFields.filter(f => f.autoPosition === 'prefix').map(field => (
                <FieldCard key={field.id} field={field} readOnly />
              ))}
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#FF6D5A', marginBottom: 6 }}>
                📌 آخر الأعمدة (بعد بيانات المستخدم)
              </div>
              {autoFields.filter(f => f.autoPosition === 'suffix').map(field => (
                <FieldCard key={field.id} field={field} readOnly />
              ))}
            </div>

            {/* Column layout */}
            <div style={{
              marginTop: 14, padding: '12px 14px',
              background: '#FFF4F2', borderRadius: 8,
              border: '1px solid #FECACA', fontSize: 12, overflowX: 'auto',
            }}>
              <strong style={{ color: '#FF6D5A', display: 'block', marginBottom: 8 }}>
                📊 ترتيب أعمدة Google Sheets:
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
                      background: item.auto ? '#FFF4F2' : '#EFF6FF',
                      border: `1px solid ${item.auto ? '#FECACA' : '#BFDBFE'}`,
                      borderRadius: 6, padding: '4px 8px', textAlign: 'center', minWidth: 70,
                    }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: item.auto ? '#FF6D5A' : '#2563EB' }}>
                        {item.col}
                      </div>
                      <div style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>{item.name}</div>
                    </div>
                    {idx < arr.length - 1 && (
                      <span style={{ color: '#CBD5E1', fontSize: 14, margin: '0 3px' }}>→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* حقول المستخدم */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.04em' }}>
            📋 حقول النموذج ({userFields.length})
          </h3>
          <button
            onClick={() => setShowAddForm(v => !v)}
            className="btn-primary"
            style={{ fontSize: 13, padding: '8px 18px' }}
          >
            + إضافة حقل
          </button>
        </div>

        {showAddForm && (
          <div style={{
            background: '#F8FAFC', border: '1.5px solid #E2E8F0',
            borderRadius: 10, padding: 18, marginBottom: 16,
          }} className="animate-fadeInUp">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10 }}>
              <div>
                <label style={lbl}>اسم الحقل (عربي) *</label>
                <input
                  value={newField.arabicName}
                  onChange={e => setNewField(d => ({ ...d, arabicName: e.target.value }))}
                  className="input-base"
                  placeholder="مثال: الاسم الكامل"
                  autoFocus
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !TYPES_WITH_OPTIONS.includes(newField.type as FormField['type'])) handleAddField();
                  }}
                />
              </div>
              <div>
                <label style={lbl}>نوع الحقل</label>
                <select
                  value={newField.type}
                  onChange={e => {
                    const t = e.target.value as FormField['type'];
                    setNewField(d => ({ ...d, type: t }));
                    if (!TYPES_WITH_OPTIONS.includes(t)) setNewOptionsText('');
                  }}
                  className="input-base"
                >
                  {ALL_FIELD_TYPES.map(t => (
                    <option key={t} value={t}>{FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}</option>
                  ))}
                </select>
              </div>
            </div>

            {TYPES_WITH_OPTIONS.includes(newField.type as FormField['type']) && (
              <div style={{ marginBottom: 10 }}>
                <label style={lbl}>
                  الخيارات <span style={{ fontWeight: 400, color: '#94A3B8' }}>(سطر لكل خيار)</span>
                </label>
                <textarea
                  value={newOptionsText}
                  onChange={e => setNewOptionsText(e.target.value)}
                  className="input-base"
                  style={{ height: 90, resize: 'vertical', lineHeight: '1.8' }}
                  placeholder={'خيار 1\nخيار 2\nخيار 3'}
                />
                {newOptionsText.split('\n').filter(s => s.trim()).length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    {newOptionsText.split('\n').filter(s => s.trim()).map((opt, i) => (
                      <span key={i} className="badge badge-blue">{opt.trim()}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {newField.type === 'rating' && (
              <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={lbl}>عدد النجوم:</label>
                <select
                  value={(newField as FormField).maxRating || 5}
                  onChange={e => setNewField(d => ({ ...d, maxRating: +e.target.value }))}
                  className="input-base"
                  style={{ width: 90 }}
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
                  style={{ accentColor: '#2563EB' }}
                />
                إلزامي
              </label>
              <button onClick={handleAddField} className="btn-primary" style={{ fontSize: 13, padding: '7px 18px' }}>
                إضافة
              </button>
              <button
                onClick={() => { setShowAddForm(false); setNewOptionsText(''); }}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit' }}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {userFields.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: '#94A3B8', background: '#F8FAFC', borderRadius: 10,
            border: '2px dashed #E2E8F0',
          }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📭</div>
            <p>لا توجد حقول بعد. أضف حقولاً يدوياً أو ارجع لاستيراد ملف Excel.</p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={userFields.map(f => f.id)} strategy={verticalListSortingStrategy}>
              {userFields.map(field => <FieldCard key={field.id} field={field} />)}
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} className="btn-outline">← السابق</button>
        <button
          onClick={() => { saveBasicInfo(); if (canProceed) nextStep(); }}
          disabled={!canProceed}
          className="btn-primary"
          style={{ opacity: canProceed ? 1 : .5, cursor: canProceed ? 'pointer' : 'not-allowed' }}
        >
          التالي: إعدادات n8n ←
        </button>
      </div>
      {!canProceed && (
        <p style={{ textAlign: 'center', color: '#DC2626', fontSize: 13, marginTop: 10 }}>
          {!orgNameDraft.trim() ? '⚠️ أدخل اسم الجهة أولاً' : '⚠️ أضف حقلاً واحداً على الأقل'}
        </p>
      )}
    </div>
  );
}

const lbl: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#64748B', marginBottom: 6,
  textTransform: 'uppercase', letterSpacing: '.03em',
};
