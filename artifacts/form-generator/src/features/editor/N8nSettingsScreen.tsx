import { useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { TIMEZONES } from '../../constants/timezones';
import type { ExtraChannel } from '../../types/project';

const CHANNEL_TYPES = [
  {
    type  : 'slack' as const,
    label : 'Slack',
    icon  : '💬',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', placeholder: 'Slack API' },
      { key: 'channel',    label: 'اسم القناة', placeholder: '#general' },
    ],
  },
  {
    type  : 'telegram' as const,
    label : 'Telegram',
    icon  : '✈️',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', placeholder: 'Telegram Bot' },
      { key: 'chatId',     label: 'Chat ID', placeholder: '-100123456789' },
    ],
  },
  {
    type  : 'webhook' as const,
    label : 'Webhook مخصّص',
    icon  : '🔗',
    fields: [
      { key: 'url',    label: 'رابط الـ Webhook', placeholder: 'https://...' },
      { key: 'method', label: 'الطريقة', placeholder: 'POST' },
    ],
  },
];

export function N8nSettingsScreen() {
  const config          = useProjectStore(s => s.config);
  const updateN8nConfig = useProjectStore(s => s.updateN8nConfig);
  const addExtraChannel = useProjectStore(s => s.addExtraChannel);
  const removeExtraChannel = useProjectStore(s => s.removeExtraChannel);
  const prevStep        = useUiStore(s => s.prevStep);
  const nextStep        = useUiStore(s => s.nextStep);

  const [addingChannel, setAddingChannel] = useState<string | null>(null);
  const [channelDraft,  setChannelDraft]  = useState<Record<string, string>>({});

  if (!config) return null;
  const n8n = config.n8n;

  function handleChannel() {
    if (!addingChannel) return;
    const def = CHANNEL_TYPES.find(c => c.type === addingChannel);
    if (!def) return;
    const ch: ExtraChannel = {
      type      : addingChannel as ExtraChannel['type'],
      label     : def.label,
      credential: channelDraft.credential || def.fields.find(f => f.key === 'credential')?.placeholder || '',
      config    : { ...channelDraft },
    };
    addExtraChannel(ch);
    setAddingChannel(null);
    setChannelDraft({});
  }

  const canProceed = n8n.adminEmail.trim().length > 0;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E' }}>
          ⚙️ إعدادات n8n Workflow
        </h2>
        <span style={{
          background: '#FF6D5A', color: '#fff',
          borderRadius: 6, padding: '2px 10px',
          fontSize: 12, fontWeight: 700,
        }}>
          n8n
        </span>
      </div>

      {/* Google Sheets */}
      <Section title="📊 Google Sheets">
        <Field
          label="معرّف الجدول (Spreadsheet ID)"
          hint='من الرابط: /spreadsheets/d/[المعرّف]/edit'
          value={n8n.spreadsheetId}
          onChange={v => updateN8nConfig({ spreadsheetId: v })}
          placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
        />
        <Field
          label="اسم الورقة (Sheet Name)"
          value={n8n.sheetName}
          onChange={v => updateN8nConfig({ sheetName: v })}
          placeholder="سجل الطلبات"
        />
        <Field
          label="اسم Credential في n8n"
          hint='يجب مطابقته تماماً لاسم الـ Credential في n8n'
          value={n8n.sheetsCredential}
          onChange={v => updateN8nConfig({ sheetsCredential: v })}
          placeholder="Google Sheets Account"
        />
      </Section>

      {/* Webhook */}
      <Section title="🔗 إعدادات Webhook">
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>مسار الـ Webhook (Webhook Path)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <span style={{
              padding: '9px 12px',
              background: '#F4F6FB',
              border: '1.5px solid #DDE3EF',
              borderRadius: '7px 0 0 7px',
              borderLeft: 'none',
              fontSize: 12, color: '#8888AA',
              whiteSpace: 'nowrap',
            }}>
              /webhook/
            </span>
            <input
              value={n8n.webhookPath}
              onChange={e => updateN8nConfig({ webhookPath: e.target.value })}
              style={{
                flex: 1, padding: '9px 12px',
                border: '1.5px solid #DDE3EF',
                borderRadius: '0 7px 7px 0',
                fontFamily: 'inherit', fontSize: 14, outline: 'none',
              }}
              placeholder="form-requests"
              dir="ltr"
            />
          </div>
          <p style={{ fontSize: 12, color: '#8888AA', marginTop: 4 }}>
            اختر مساراً فريداً ومميّزاً لكل مشروع
          </p>
        </div>
      </Section>

      {/* البريد */}
      <Section title="📧 إعدادات البريد الإلكتروني">
        <Field
          label="بريد المسؤول (للإشعارات) *"
          value={n8n.adminEmail}
          onChange={v => updateN8nConfig({ adminEmail: v })}
          placeholder="admin@org.com"
          type="email"
          required
        />
        <Field
          label="اسم Credential البريد في n8n"
          value={n8n.gmailCredential}
          onChange={v => updateN8nConfig({ gmailCredential: v })}
          placeholder="Gmail Account"
        />

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>نمط قالب البريد</label>
          <div style={{ display: 'flex', gap: 12 }}>
            {([
              { val: 'corporate', label: 'المؤسسي 🏢', desc: 'جدول HTML احترافي' },
              { val: 'friendly',  label: 'الدافئ 🌟',  desc: 'تصميم ودود وملوّن' },
              { val: 'minimal',   label: 'البسيط 📄',  desc: 'نص فقط، لا يقع في Spam' },
            ] as const).map(opt => (
              <label key={opt.val} style={{
                flex: 1, border: `2px solid ${n8n.emailTemplate === opt.val ? '#1565C0' : '#DDE3EF'}`,
                borderRadius: 8, padding: '10px 12px',
                cursor: 'pointer', background: n8n.emailTemplate === opt.val ? '#E3F2FD' : '#fff',
                transition: 'all .2s',
              }}>
                <input
                  type="radio"
                  name="emailTemplate"
                  value={opt.val}
                  checked={n8n.emailTemplate === opt.val}
                  onChange={() => updateN8nConfig({ emailTemplate: opt.val })}
                  style={{ display: 'none' }}
                />
                <div style={{ fontWeight: 700, fontSize: 13, color: n8n.emailTemplate === opt.val ? '#1565C0' : '#1A1A2E' }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: 11, color: '#8888AA', marginTop: 2 }}>{opt.desc}</div>
              </label>
            ))}
          </div>
        </div>

        <label style={{
          display: 'flex', alignItems: 'center', gap: 8,
          cursor: 'pointer', marginBottom: 16,
        }}>
          <input
            type="checkbox"
            checked={n8n.enableUserEmail}
            onChange={e => updateN8nConfig({ enableUserEmail: e.target.checked })}
            style={{ width: 16, height: 16 }}
          />
          <span style={{ fontSize: 14, fontWeight: 600 }}>
            إرسال تأكيد للمستخدم (إن كان لديه حقل بريد إلكتروني)
          </span>
        </label>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>المنطقة الزمنية</label>
          <select
            value={n8n.timezone}
            onChange={e => updateN8nConfig({ timezone: e.target.value })}
            style={inputStyle}
          >
            {TIMEZONES.map(tz => (
              <option key={tz.value} value={tz.value}>{tz.label}</option>
            ))}
          </select>
        </div>
      </Section>

      {/* قنوات إضافية */}
      <Section title="🔔 قنوات إشعار إضافية (اختياري)">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          {CHANNEL_TYPES.map(ch => {
            const exists = n8n.extraChannels.some(c => c.type === ch.type);
            return (
              <button
                key={ch.type}
                onClick={() => !exists && setAddingChannel(ch.type)}
                disabled={exists}
                style={{
                  background: exists ? '#E8F5E9' : '#F4F6FB',
                  border: `1.5px solid ${exists ? '#A5D6A7' : '#DDE3EF'}`,
                  borderRadius: 7, padding: '8px 16px',
                  cursor: exists ? 'default' : 'pointer',
                  fontFamily: 'inherit', fontSize: 14,
                  color: exists ? '#2E7D32' : '#1A1A2E',
                  fontWeight: 600,
                }}
              >
                {ch.icon} {exists ? `✓ ${ch.label}` : `+ ${ch.label}`}
              </button>
            );
          })}
        </div>

        {addingChannel && (() => {
          const def = CHANNEL_TYPES.find(c => c.type === addingChannel);
          if (!def) return null;
          return (
            <div style={{
              background: '#F4F6FB', border: '1.5px solid #DDE3EF',
              borderRadius: 10, padding: 16, marginBottom: 16,
            }}>
              <h4 style={{ marginBottom: 12, color: '#1A1A2E', fontSize: 14 }}>
                {def.icon} إعداد {def.label}
              </h4>
              {def.fields.map(f => (
                <div key={f.key} style={{ marginBottom: 10 }}>
                  <label style={{ ...labelStyle, fontSize: 13 }}>{f.label}</label>
                  <input
                    value={channelDraft[f.key] || ''}
                    onChange={e => setChannelDraft(d => ({ ...d, [f.key]: e.target.value }))}
                    style={inputStyle}
                    placeholder={f.placeholder}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={handleChannel} style={{
                  background: '#1565C0', color: '#fff', border: 'none',
                  borderRadius: 7, padding: '8px 18px',
                  fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                }}>
                  إضافة
                </button>
                <button onClick={() => { setAddingChannel(null); setChannelDraft({}); }} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#8888AA', fontSize: 14, fontFamily: 'inherit',
                }}>
                  إلغاء
                </button>
              </div>
            </div>
          );
        })()}

        {n8n.extraChannels.map(ch => (
          <div key={ch.type} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 14px',
            background: '#E8F5E9', borderRadius: 8,
            border: '1px solid #A5D6A7', marginBottom: 8,
          }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: '#2E7D32' }}>
              ✓ {CHANNEL_TYPES.find(c => c.type === ch.type)?.icon} {ch.label}
              {ch.config.channel && <span style={{ fontWeight: 400, color: '#555577', marginRight: 8 }}>({ch.config.channel})</span>}
            </span>
            <button
              onClick={() => removeExtraChannel(ch.type)}
              style={{
                background: '#FFEBEE', border: 'none', borderRadius: 6,
                color: '#C62828', padding: '4px 10px', cursor: 'pointer', fontSize: 13,
              }}
            >
              حذف
            </button>
          </div>
        ))}
      </Section>

      {/* أزرار */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} style={outlineBtn}>← السابق</button>
        <button
          onClick={() => canProceed && nextStep()}
          disabled={!canProceed}
          style={{
            background: canProceed ? '#1565C0' : '#8888AA',
            color: '#fff', border: 'none', borderRadius: 8,
            padding: '12px 28px', fontFamily: 'inherit',
            fontSize: 15, fontWeight: 700,
            cursor: canProceed ? 'pointer' : 'not-allowed',
          }}
        >
          التالي: معاينة ←
        </button>
      </div>

      {!canProceed && (
        <p style={{ textAlign: 'center', color: '#C62828', fontSize: 13, marginTop: 10 }}>
          ⚠️ أدخل بريد المسؤول أولاً
        </p>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14,
      padding: '24px', boxShadow: '0 4px 16px rgba(21,101,192,.08)',
      marginBottom: 20,
    }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1A1A2E', marginBottom: 16 }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Field({
  label, value, onChange, placeholder, type = 'text', hint, required,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; hint?: string; required?: boolean;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          ...inputStyle,
          borderColor: required && !value.trim() ? '#FFCDD2' : '#DDE3EF',
        }}
        placeholder={placeholder}
        dir={type === 'email' ? 'ltr' : undefined}
      />
      {hint && <p style={{ fontSize: 12, color: '#8888AA', marginTop: 4 }}>{hint}</p>}
      {required && !value.trim() && (
        <p style={{ fontSize: 12, color: '#C62828', marginTop: 4 }}>⚠️ هذا الحقل مطلوب</p>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700, color: '#555577', marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  border: '1.5px solid #DDE3EF', borderRadius: 7,
  fontFamily: 'inherit', fontSize: 14, outline: 'none',
  transition: 'border-color .2s',
};

const outlineBtn: React.CSSProperties = {
  background: '#fff', color: '#1565C0',
  border: '1.5px solid #1565C0', borderRadius: 8,
  padding: '12px 24px', fontFamily: 'inherit',
  fontSize: 15, fontWeight: 600, cursor: 'pointer',
};
