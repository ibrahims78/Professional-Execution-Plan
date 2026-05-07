import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import { TIMEZONES } from '../../constants/timezones';

export function N8nSettingsScreen() {
  const config          = useProjectStore(s => s.config);
  const updateN8nConfig = useProjectStore(s => s.updateN8nConfig);
  const prevStep        = useUiStore(s => s.prevStep);
  const nextStep        = useUiStore(s => s.nextStep);

  if (!config) return null;
  const n8n = config.n8n;

  const canProceed = n8n.adminEmail.trim().length > 0;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 10 }}>
          ⚙️ إعدادات n8n
          <span style={{ background: '#FF6D5A', color: '#fff', borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>
            n8n
          </span>
        </h2>
        <p style={{ color: '#94A3B8', fontSize: 14, marginTop: 4 }}>
          إعدادات الاتصال والـ Credentials — لا قلق، يمكن تعديلها لاحقاً في n8n
        </p>
      </div>

      {/* Google Sheets */}
      <SectionCard title="📊 Google Sheets" desc="أين تُحفَظ بيانات الطلبات">
        <FieldRow
          label="Spreadsheet ID *"
          hint='من الرابط: /spreadsheets/d/[المعرّف]/edit'
          value={n8n.spreadsheetId}
          onChange={v => updateN8nConfig({ spreadsheetId: v })}
          placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
          dir="ltr"
        />
        <FieldRow
          label="اسم الورقة (Sheet Name)"
          value={n8n.sheetName}
          onChange={v => updateN8nConfig({ sheetName: v })}
          placeholder="سجل الطلبات"
        />
        <FieldRow
          label="اسم Credential في n8n"
          hint="يجب مطابقته تماماً لاسم الـ Credential في n8n"
          value={n8n.sheetsCredential}
          onChange={v => updateN8nConfig({ sheetsCredential: v })}
          placeholder="Google Sheets Account"
        />
      </SectionCard>

      {/* Webhook */}
      <SectionCard title="🔗 Webhook" desc="نقطة استقبال بيانات النموذج">
        <div style={{ marginBottom: 4 }}>
          <label style={lbl}>مسار الـ Webhook</label>
          <div style={{
            display: 'flex', borderRadius: 8, overflow: 'hidden',
            border: '1.5px solid #E2E8F0', background: '#fff',
          }}>
            <span style={{
              padding: '10px 13px', background: '#F1F5F9',
              borderLeft: '1.5px solid #E2E8F0',
              fontSize: 12, color: '#94A3B8', whiteSpace: 'nowrap', flexShrink: 0,
            }}>
              /webhook/
            </span>
            <input
              value={n8n.webhookPath}
              onChange={e => updateN8nConfig({ webhookPath: e.target.value })}
              style={{
                flex: 1, padding: '10px 13px', border: 'none',
                fontFamily: 'inherit', fontSize: 14, outline: 'none', color: '#0F172A',
              }}
              placeholder="form-requests"
              dir="ltr"
            />
          </div>
          <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
            اختر مساراً فريداً لكل مشروع لتجنّب التعارض
          </p>
        </div>
      </SectionCard>

      {/* Email */}
      <SectionCard title="📧 البريد الإلكتروني" desc="إشعارات Gmail للمسؤول والمستخدم">
        <FieldRow
          label="بريد المسؤول *"
          value={n8n.adminEmail}
          onChange={v => updateN8nConfig({ adminEmail: v })}
          placeholder="admin@org.com"
          type="email"
          required={!n8n.adminEmail.trim()}
        />
        <FieldRow
          label="اسم Credential البريد في n8n"
          value={n8n.gmailCredential}
          onChange={v => updateN8nConfig({ gmailCredential: v })}
          placeholder="Gmail Account"
        />

        {/* Email template */}
        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>قالب البريد</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {([
              { val: 'corporate', label: '🏢 المؤسسي',   desc: 'جدول HTML احترافي' },
              { val: 'friendly',  label: '🌟 الدافئ',    desc: 'تصميم ودود وملوّن' },
              { val: 'minimal',   label: '📄 البسيط',    desc: 'نص فقط — لا Spam' },
            ] as const).map(opt => (
              <label
                key={opt.val}
                style={{
                  flex: 1, minWidth: 110,
                  border: `2px solid ${n8n.emailTemplate === opt.val ? '#2563EB' : '#E2E8F0'}`,
                  borderRadius: 10, padding: '11px 12px',
                  cursor: 'pointer',
                  background: n8n.emailTemplate === opt.val ? '#EFF6FF' : '#fff',
                  transition: 'all .2s',
                }}
              >
                <input
                  type="radio" name="emailTemplate" value={opt.val}
                  checked={n8n.emailTemplate === opt.val}
                  onChange={() => updateN8nConfig({ emailTemplate: opt.val })}
                  style={{ display: 'none' }}
                />
                <div style={{ fontWeight: 700, fontSize: 13, color: n8n.emailTemplate === opt.val ? '#2563EB' : '#0F172A' }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{opt.desc}</div>
              </label>
            ))}
          </div>
        </div>

        {/* User email toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 14, padding: '12px 14px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
          <input
            type="checkbox"
            checked={n8n.enableUserEmail}
            onChange={e => updateN8nConfig({ enableUserEmail: e.target.checked })}
            style={{ width: 17, height: 17, accentColor: '#2563EB' }}
          />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>إرسال تأكيد للمستخدم</div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 1 }}>
              يُرسَل إن كان للمستخدم حقل بريد إلكتروني في النموذج
            </div>
          </div>
        </label>

        {/* Timezone */}
        <div>
          <label style={lbl}>المنطقة الزمنية</label>
          <select
            value={n8n.timezone}
            onChange={e => updateN8nConfig({ timezone: e.target.value })}
            style={{
              width: '100%', padding: '10px 13px',
              border: '1.5px solid #E2E8F0', borderRadius: 8,
              fontFamily: 'inherit', fontSize: 14, color: '#0F172A',
              background: '#fff', cursor: 'pointer',
            }}
          >
            {TIMEZONES.map(tz => (
              <option key={tz.value} value={tz.value}>{tz.label}</option>
            ))}
          </select>
        </div>
      </SectionCard>

      {/* Info about workflow editor */}
      <div style={{
        background: 'linear-gradient(135deg, #EFF6FF, #F5F3FF)',
        border: '1px solid #BFDBFE', borderRadius: 12,
        padding: '16px 20px', marginBottom: 24,
        display: 'flex', gap: 12, alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: 20, flexShrink: 0 }}>🔀</span>
        <div>
          <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 14, marginBottom: 4 }}>
            الخطوة التالية: محرر الـ Workflow
          </div>
          <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.7 }}>
            في الخطوة القادمة ستتمكن من رؤية التدفق بصرياً وإضافة قنوات إشعار إضافية:
            Slack، Discord، Teams، SMS، WhatsApp
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} className="btn-outline">← السابق</button>
        <button
          onClick={() => canProceed && nextStep()}
          disabled={!canProceed}
          className="btn-primary"
          style={{ opacity: canProceed ? 1 : .5, cursor: canProceed ? 'pointer' : 'not-allowed' }}
        >
          التالي: محرر الـ Workflow ←
        </button>
      </div>
      {!canProceed && (
        <p style={{ textAlign: 'center', color: '#DC2626', fontSize: 13, marginTop: 10 }}>
          ⚠️ أدخل بريد المسؤول أولاً
        </p>
      )}
    </div>
  );
}

function SectionCard({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: 24, marginBottom: 18 }}>
      <div style={{ marginBottom: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>{title}</h3>
        {desc && <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 3 }}>{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function FieldRow({ label, value, onChange, placeholder, type = 'text', hint, required, dir }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; hint?: string;
  required?: boolean; dir?: 'ltr' | 'rtl';
}) {
  const hasError = required && !value.trim();
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={lbl}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="input-base"
        style={{ borderColor: hasError ? '#FECACA' : undefined }}
        placeholder={placeholder}
        dir={dir || (type === 'email' ? 'ltr' : undefined)}
      />
      {hint && <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{hint}</p>}
      {hasError && <p style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>⚠️ هذا الحقل مطلوب</p>}
    </div>
  );
}

const lbl: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#64748B', marginBottom: 6,
  textTransform: 'uppercase', letterSpacing: '.03em',
};
