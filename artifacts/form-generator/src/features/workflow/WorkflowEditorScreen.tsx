import { useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useUiStore } from '../../store/uiStore';
import type { ExtraChannel, ExtraChannelType, N8nConfig, ProjectConfig } from '../../types/project';
import { DS } from '../../lib/designTokens';

/* ── Channel definitions ── */
interface ChannelDef {
  type : ExtraChannelType;
  icon : string;
  label: string;
  color: string;
  bg   : string;
  fields: { key: string; label: string; ph: string; required: boolean }[];
}

const CHANNEL_DEFS: ChannelDef[] = [
  {
    type: 'slack', icon: '💬', label: 'Slack', color: '#7C3AED', bg: '#F5F3FF',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', ph: 'Slack API', required: true },
      { key: 'channel',    label: 'القناة',             ph: '#general', required: true },
    ],
  },
  {
    type: 'telegram', icon: '✈️', label: 'Telegram', color: '#0891B2', bg: '#ECFEFF',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', ph: 'Telegram Bot',    required: true },
      { key: 'chatId',     label: 'Chat ID',             ph: '-1001234567890', required: true },
    ],
  },
  {
    type: 'discord', icon: '🎮', label: 'Discord', color: '#4F46E5', bg: '#EEF2FF',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', ph: 'Discord Bot', required: true },
      { key: 'channelId',  label: 'Channel ID',          ph: '1234567890', required: true },
    ],
  },
  {
    type: 'teams', icon: '🏢', label: 'Microsoft Teams', color: '#7C3AED', bg: '#F5F3FF',
    fields: [
      { key: 'webhookUrl', label: 'Teams Webhook URL', ph: 'https://outlook.office.com/...', required: true },
    ],
  },
  {
    type: 'sms', icon: '📱', label: 'SMS (Twilio)', color: '#E11D48', bg: '#FFF1F2',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential', ph: 'Twilio Account',  required: true },
      { key: 'from',       label: 'رقم المُرسِل',       ph: '+1234567890',     required: true },
      { key: 'to',         label: 'رقم المستقبِل',      ph: '+966501234567',   required: true },
    ],
  },
  {
    type: 'whatsapp', icon: '💚', label: 'WhatsApp (Twilio)', color: '#16A34A', bg: '#F0FDF4',
    fields: [
      { key: 'credential', label: 'اسم الـ Credential',     ph: 'Twilio Account',  required: true },
      { key: 'from',       label: 'رقم WhatsApp المُرسِل', ph: '+14155238886',    required: true },
      { key: 'to',         label: 'رقم المستقبِل',          ph: '+966501234567',   required: true },
    ],
  },
  {
    type: 'webhook', icon: '🔗', label: 'Webhook مخصّص', color: '#475569', bg: '#F8FAFC',
    fields: [
      { key: 'url',    label: 'رابط الـ Webhook', ph: 'https://...',  required: true },
      { key: 'method', label: 'الطريقة',           ph: 'POST',         required: false },
    ],
  },
];

/* ── Core nodes for visual diagram ── */
interface CoreNode {
  key      : string;
  icon     : string;
  label    : string;
  getSub   : (n8n: N8nConfig) => string;
  editable : boolean;
  colors   : { bg: string; border: string; text: string; dot: string };
}

const CORE_NODES: CoreNode[] = [
  {
    key: 'webhook', icon: '🔗', label: 'Webhook Trigger', editable: true,
    getSub: n => `/${n.webhookPath || 'form-requests'}`,
    colors: DS.nodeColors.webhook,
  },
  {
    key: 'code', icon: '⚙️', label: 'التحقق والإثراء', editable: false,
    getSub: () => 'رقم الطلب + التاريخ + الوقت',
    colors: DS.nodeColors.code,
  },
  {
    key: 'sheets', icon: '📊', label: 'Google Sheets', editable: true,
    getSub: n => n.sheetName || 'سجل الطلبات',
    colors: DS.nodeColors.sheets,
  },
  {
    key: 'adminEmail', icon: '📧', label: 'إشعار المسؤول', editable: true,
    getSub: n => n.adminEmail || '⚠️ لم يُحدَّد البريد',
    colors: DS.nodeColors.adminEmail,
  },
  {
    key: 'if', icon: '🔀', label: 'فحص البريد', editable: false,
    getSub: () => 'هل لدى المستخدم email؟',
    colors: DS.nodeColors.if_,
  },
];

/* ───────────────────────────────────────────── */
export function WorkflowEditorScreen() {
  const config         = useProjectStore(s => s.config);
  const updateN8nConfig = useProjectStore(s => s.updateN8nConfig);
  const addExtraChannel = useProjectStore(s => s.addExtraChannel);
  const removeExtraChannel = useProjectStore(s => s.removeExtraChannel);
  const prevStep = useUiStore(s => s.prevStep);
  const nextStep = useUiStore(s => s.nextStep);

  const [selectedNode,   setSelectedNode]   = useState<string | null>(null);
  const [addingChannel,  setAddingChannel]  = useState<ExtraChannelType | null>(null);
  const [channelDraft,   setChannelDraft]   = useState<Record<string, string>>({});

  if (!config) return null;
  const n8n = config.n8n;

  function toggleNode(key: string) {
    setSelectedNode(prev => prev === key ? null : key);
  }

  function handleAddChannel() {
    if (!addingChannel) return;
    const def = CHANNEL_DEFS.find(d => d.type === addingChannel);
    if (!def) return;
    const ch: ExtraChannel = {
      type      : addingChannel,
      label     : def.label,
      credential: channelDraft.credential || '',
      config    : { ...channelDraft },
    };
    addExtraChannel(ch);
    setAddingChannel(null);
    setChannelDraft({});
  }

  const totalNodes   = 7 + n8n.extraChannels.length;
  const channelCount = n8n.extraChannels.length;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: DS.colors.textMain }}>
            🔀 محرر الـ Workflow
          </h2>
          <p style={{ color: DS.colors.textHint, fontSize: 14, marginTop: 4 }}>
            {totalNodes} عقدة — انقر على أي عقدة لتعديل إعداداتها
          </p>
        </div>
        <span className="badge badge-orange">n8n Workflow</span>
      </div>

      {/* Main 2-column layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: selectedNode ? '1fr 340px' : '1fr',
        gap: 20, marginBottom: 24,
        transition: 'all .3s',
      }}>
        {/* ── Left: Flow Diagram ── */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: DS.colors.textHint,
            textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 20,
          }}>
            التدفق الرئيسي
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
            {/* Top 4 core nodes: Webhook → Code → Sheets → Admin Email */}
            {CORE_NODES.slice(0, 4).map((node, i) => (
              <div key={node.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <NodeCard
                  nodeKey={node.key}
                  icon={node.icon}
                  label={node.label}
                  sub={node.getSub(n8n)}
                  colors={node.colors}
                  selected={selectedNode === node.key}
                  editable={node.editable}
                  onClick={() => toggleNode(node.key)}
                />
                <Connector />
              </div>
            ))}

            {/* Fan-out: IF + extra channels side by side */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
              <NodeCard
                nodeKey="if"
                icon={CORE_NODES[4].icon}
                label={CORE_NODES[4].label}
                sub={CORE_NODES[4].getSub(n8n)}
                colors={CORE_NODES[4].colors}
                selected={selectedNode === 'if'}
                editable={false}
                onClick={() => toggleNode('if')}
                compact
              />
              {n8n.extraChannels.map(ch => {
                const def = CHANNEL_DEFS.find(d => d.type === ch.type);
                return (
                  <div key={ch.type} style={{
                    background: def?.bg || '#F8FAFC',
                    border: `1.5px solid ${def?.color || '#E2E8F0'}40`,
                    borderRadius: 10, padding: '10px 14px',
                    textAlign: 'center', minWidth: 100,
                  }}>
                    <div style={{ fontSize: 18 }}>{def?.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: def?.color, marginTop: 3 }}>
                      {ch.label}
                    </div>
                    <div style={{ fontSize: 10, color: DS.colors.textHint, marginTop: 2 }}>
                      {ch.config?.channel || ch.config?.to || ch.config?.chatId || ch.config?.channelId || '—'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom branches: User email + Respond */}
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
              {n8n.enableUserEmail && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
                  <Connector />
                  <NodeCard
                    nodeKey="userEmail"
                    icon="✉️"
                    label="تأكيد للمستخدم"
                    sub="يُرسَل إن وُجد بريد"
                    colors={DS.nodeColors.userEmail}
                    selected={selectedNode === 'userEmail'}
                    editable
                    onClick={() => toggleNode('userEmail')}
                    compact
                  />
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
                <Connector />
                <NodeCard
                  nodeKey="respond"
                  icon="✅"
                  label="رد الـ API"
                  sub="رقم الطلب للنموذج"
                  colors={DS.nodeColors.respond}
                  selected={selectedNode === 'respond'}
                  editable={false}
                  onClick={() => toggleNode('respond')}
                  compact
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Node Editor Panel ── */}
        {selectedNode && (
          <div className="animate-slideIn">
            <NodeEditorPanel
              selectedNode={selectedNode}
              n8n={n8n}
              config={config}
              onUpdate={updateN8nConfig}
              onClose={() => setSelectedNode(null)}
            />
          </div>
        )}
      </div>

      {/* ── Notification Channels Manager ── */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: DS.colors.textMain }}>
              🔔 قنوات الإشعار
            </h3>
            <p style={{ fontSize: 13, color: DS.colors.textHint, marginTop: 2 }}>
              تُشغَّل كلها بالتوازي بعد حفظ الطلب في Google Sheets
            </p>
          </div>
          {channelCount > 0 && (
            <span className="badge badge-green">{channelCount} قناة مُضافة</span>
          )}
        </div>

        {/* Channel type buttons */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: channelCount > 0 || addingChannel ? 16 : 0 }}>
          {CHANNEL_DEFS.map(def => {
            const exists = n8n.extraChannels.some(c => c.type === def.type);
            return (
              <button
                key={def.type}
                disabled={exists}
                onClick={() => { if (!exists) { setAddingChannel(def.type); setChannelDraft({}); } }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '7px 14px', borderRadius: 8, fontFamily: 'inherit',
                  border: `1.5px solid ${exists ? def.color + '40' : DS.colors.border}`,
                  background: exists ? def.bg : '#fff',
                  color: exists ? def.color : DS.colors.textSub,
                  fontSize: 13, fontWeight: 600,
                  cursor: exists ? 'default' : 'pointer',
                  transition: 'all .2s',
                }}
              >
                <span>{def.icon}</span>
                <span>{exists ? `✓ ${def.label}` : `+ ${def.label}`}</span>
              </button>
            );
          })}
        </div>

        {/* Add channel form */}
        {addingChannel && (() => {
          const def = CHANNEL_DEFS.find(d => d.type === addingChannel);
          if (!def) return null;
          return (
            <div style={{
              background: def.bg,
              border: `1.5px solid ${def.color}40`,
              borderRadius: 12, padding: 20, marginBottom: 14,
            }} className="animate-fadeInUp">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>{def.icon}</span>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: def.color }}>
                  إعداد {def.label}
                </h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                {def.fields.map(f => (
                  <div key={f.key}>
                    <label style={lbl}>
                      {f.label}
                      {f.required && <span style={{ color: '#DC2626', marginRight: 2 }}>*</span>}
                    </label>
                    <input
                      value={channelDraft[f.key] || ''}
                      onChange={e => setChannelDraft(d => ({ ...d, [f.key]: e.target.value }))}
                      className="input-base"
                      placeholder={f.ph}
                      dir="ltr"
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  onClick={handleAddChannel}
                  style={{
                    background: def.color, color: '#fff', border: 'none',
                    borderRadius: 7, padding: '9px 20px',
                    fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  ✓ إضافة
                </button>
                <button
                  onClick={() => { setAddingChannel(null); setChannelDraft({}); }}
                  style={{
                    background: 'transparent', border: 'none',
                    color: DS.colors.textHint, fontFamily: 'inherit',
                    fontSize: 14, cursor: 'pointer',
                  }}
                >
                  إلغاء
                </button>
              </div>
            </div>
          );
        })()}

        {/* Existing channels list */}
        {n8n.extraChannels.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {n8n.extraChannels.map(ch => {
              const def = CHANNEL_DEFS.find(d => d.type === ch.type);
              return (
                <div key={ch.type} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: def?.bg || '#F8FAFC',
                  border: `1px solid ${def?.color || '#E2E8F0'}30`,
                  borderRadius: 10,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{def?.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: def?.color }}>
                        {ch.label}
                      </div>
                      <div style={{ fontSize: 12, color: DS.colors.textHint }}>
                        {ch.config?.channel || ch.config?.chatId || ch.config?.channelId ||
                         ch.config?.to || ch.config?.webhookUrl || 'مُعدَّد'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeExtraChannel(ch.type)}
                    style={{
                      background: '#FEF2F2', border: 'none', borderRadius: 6,
                      color: '#DC2626', padding: '5px 14px', cursor: 'pointer',
                      fontSize: 13, fontFamily: 'inherit', fontWeight: 600,
                    }}
                  >
                    حذف
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {n8n.extraChannels.length === 0 && !addingChannel && (
          <div style={{
            textAlign: 'center', padding: '24px',
            color: DS.colors.textHint, fontSize: 13,
            border: '1.5px dashed #E2E8F0', borderRadius: 10,
            background: '#FAFBFD',
          }}>
            📭 لا توجد قنوات إضافية — أضف من الأزرار أعلاه
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button onClick={prevStep} className="btn-outline">← السابق</button>
        <button onClick={nextStep} className="btn-primary">
          التالي: معاينة وتصدير ←
        </button>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function NodeCard({
  nodeKey, icon, label, sub, colors, selected, editable, onClick, compact = false,
}: {
  nodeKey  : string;
  icon     : string;
  label    : string;
  sub      : string;
  colors   : { bg: string; border: string; text: string; dot: string };
  selected : boolean;
  editable : boolean;
  onClick  : () => void;
  compact ?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background  : selected ? colors.bg : '#fff',
        border      : `2px solid ${selected ? colors.dot : DS.colors.border}`,
        borderRadius: 10,
        padding     : compact ? '10px 14px' : '13px 20px',
        cursor      : 'pointer',
        transition  : 'all .2s',
        minWidth    : compact ? 110 : 220,
        maxWidth    : compact ? 150 : 340,
        width       : compact ? undefined : '75%',
        boxShadow   : selected ? `0 0 0 3px ${colors.dot}20` : '0 1px 3px rgba(0,0,0,.06)',
        display     : 'flex', alignItems: 'center', gap: 10,
      }}
      onMouseEnter={e => {
        if (!selected) (e.currentTarget as HTMLDivElement).style.borderColor = colors.dot;
      }}
      onMouseLeave={e => {
        if (!selected) (e.currentTarget as HTMLDivElement).style.borderColor = DS.colors.border;
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
        background: colors.bg,
        border: `1.5px solid ${colors.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18,
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 700, fontSize: 13, color: colors.text,
          display: 'flex', alignItems: 'center', gap: 5,
        }}>
          {label}
          {editable && <span style={{ fontSize: 10, color: DS.colors.textHint, opacity: .7 }}>✎</span>}
        </div>
        <div style={{
          fontSize: 11, color: DS.colors.textHint, marginTop: 2,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {sub}
        </div>
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '2px 0' }}>
      <div style={{ width: 2, height: 14, background: DS.colors.border }} />
      <div style={{ color: DS.colors.textHint, fontSize: 10, lineHeight: 1 }}>▼</div>
    </div>
  );
}

function NodeEditorPanel({
  selectedNode, n8n, config, onUpdate, onClose,
}: {
  selectedNode: string;
  n8n         : N8nConfig;
  config      : ProjectConfig;
  onUpdate    : (u: Partial<N8nConfig>) => void;
  onClose     : () => void;
}) {
  return (
    <div className="card" style={{ padding: 22, height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <h4 style={{ fontSize: 14, fontWeight: 700, color: DS.colors.textMain }}>
          ⚙️ إعدادات العقدة
        </h4>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: DS.colors.textHint }}
        >
          ✕
        </button>
      </div>

      {selectedNode === 'webhook' && (
        <div>
          <label style={lbl}>مسار الـ Webhook *</label>
          <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden', border: '1.5px solid #E2E8F0' }}>
            <span style={{
              padding: '10px 12px', background: '#F1F5F9',
              fontSize: 12, color: DS.colors.textHint,
              borderLeft: '1.5px solid #E2E8F0', whiteSpace: 'nowrap', flexShrink: 0,
            }}>
              /webhook/
            </span>
            <input
              value={n8n.webhookPath}
              onChange={e => onUpdate({ webhookPath: e.target.value })}
              style={{
                flex: 1, padding: '10px 12px', border: 'none',
                fontFamily: 'inherit', fontSize: 14, outline: 'none',
              }}
              placeholder="form-requests"
              dir="ltr"
            />
          </div>
          <p style={{ fontSize: 11, color: DS.colors.textHint, marginTop: 6 }}>
            اختر مساراً فريداً لكل مشروع
          </p>
        </div>
      )}

      {selectedNode === 'sheets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={lbl}>Spreadsheet ID *</label>
            <input
              value={n8n.spreadsheetId}
              onChange={e => onUpdate({ spreadsheetId: e.target.value })}
              className="input-base"
              placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
              dir="ltr"
            />
            <p style={{ fontSize: 11, color: DS.colors.textHint, marginTop: 4 }}>
              من الرابط: /spreadsheets/d/<strong>[المعرّف]</strong>/edit
            </p>
          </div>
          <div>
            <label style={lbl}>اسم الورقة</label>
            <input
              value={n8n.sheetName}
              onChange={e => onUpdate({ sheetName: e.target.value })}
              className="input-base"
              placeholder="سجل الطلبات"
            />
          </div>
        </div>
      )}

      {selectedNode === 'adminEmail' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={lbl}>بريد المسؤول *</label>
            <input
              type="email"
              value={n8n.adminEmail}
              onChange={e => onUpdate({ adminEmail: e.target.value })}
              className="input-base"
              placeholder="admin@org.com"
              dir="ltr"
            />
          </div>
          <div>
            <label style={lbl}>قالب البريد</label>
            {(['corporate', 'friendly', 'minimal'] as const).map(opt => (
              <label key={opt} style={{
                display: 'flex', alignItems: 'flex-start', gap: 8,
                marginBottom: 8, cursor: 'pointer',
              }}>
                <input
                  type="radio"
                  name="wf-template"
                  checked={n8n.emailTemplate === opt}
                  onChange={() => onUpdate({ emailTemplate: opt })}
                  style={{ marginTop: 3, flexShrink: 0 }}
                />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: DS.colors.textMain }}>
                    {opt === 'corporate' ? '🏢 المؤسسي' : opt === 'friendly' ? '🌟 الدافئ' : '📄 البسيط'}
                  </div>
                  <div style={{ fontSize: 11, color: DS.colors.textHint }}>
                    {opt === 'corporate' ? 'جدول HTML احترافي بالألوان' : opt === 'friendly' ? 'تصميم ودود وعصري' : 'نص فقط — يصل بأمان ولا يقع في Spam'}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {selectedNode === 'userEmail' && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <label style={{
              display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
            }}>
              <div
                onClick={() => onUpdate({ enableUserEmail: !n8n.enableUserEmail })}
                style={{
                  width: 44, height: 24, borderRadius: 12,
                  background: n8n.enableUserEmail ? '#2563EB' : '#CBD5E1',
                  position: 'relative', cursor: 'pointer', transition: 'background .2s', flexShrink: 0,
                }}
              >
                <div style={{
                  position: 'absolute', top: 3,
                  left: n8n.enableUserEmail ? 23 : 3,
                  width: 18, height: 18, borderRadius: '50%',
                  background: '#fff', transition: 'left .2s',
                }} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: DS.colors.textMain }}>
                إرسال تأكيد للمستخدم
              </span>
            </label>
          </div>
          <div style={{
            background: '#F8FAFC', padding: '12px 14px', borderRadius: 8,
            border: '1px solid #E2E8F0', fontSize: 13, color: DS.colors.textHint, lineHeight: 1.7,
          }}>
            يُرسَل فقط إن كان للمستخدم حقل بريد إلكتروني مفعَّل في النموذج.
            البريد يحتوي رقم الطلب المرجعي.
          </div>
        </div>
      )}

      {(selectedNode === 'code' || selectedNode === 'if' || selectedNode === 'respond') && (
        <div style={{
          background: '#F8FAFC', padding: 16, borderRadius: 8,
          border: '1px solid #E2E8F0',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DS.colors.textSub, marginBottom: 8 }}>
            🔒 عقدة تلقائية — للقراءة فقط
          </div>
          <div style={{ fontSize: 13, color: DS.colors.textHint, lineHeight: 1.8 }}>
            {selectedNode === 'code'    && 'توليد رقم الطلب (REQ-YYMM-NNNN) + تسجيل التاريخ والوقت + التحقق من البيانات'}
            {selectedNode === 'if'      && 'يتحقق من وجود حقل email — يُوجّه التدفق لإرسال تأكيد أو تخطّيه مباشرة'}
            {selectedNode === 'respond' && 'يُرسِل رقم الطلب مع رسالة النجاح لـ form.html — يدعم CORS الكامل'}
          </div>
        </div>
      )}

      {!selectedNode && (
        <div style={{ textAlign: 'center', color: DS.colors.textHint, padding: 24 }}>
          انقر على عقدة لتعديلها
        </div>
      )}
    </div>
  );
}

const lbl: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#64748B', marginBottom: 6,
  textTransform: 'uppercase', letterSpacing: '.03em',
};
