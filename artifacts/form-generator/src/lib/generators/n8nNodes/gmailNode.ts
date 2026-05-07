import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';
import type { N8nConfig, FormField, ProjectConfig } from '../../../types/project';
import { sanitizeHtml } from '../../sanitizers';

function buildTableRows(fields: FormField[]): string {
  return fields
    .filter(f => !f.hidden)
    .map(f => `
      <tr>
        <td style="padding:8px 12px;border:1px solid #DDE3EF;background:#F4F6FB;
                   font-weight:600;color:#1A1A2E;text-align:right;">
          ${sanitizeHtml(f.arabicName)}
        </td>
        <td style="padding:8px 12px;border:1px solid #DDE3EF;color:#555577;text-align:right;">
          {{ $json.${f.jsKey} || '—' }}
        </td>
      </tr>`)
    .join('');
}

function buildCorporateBody(orgName: string, fields: FormField[]): string {
  return `<!DOCTYPE html><html dir="rtl" lang="ar">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:'Cairo',Tahoma,sans-serif;background:#F4F6FB;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:24px 16px;">
      <table width="600" cellpadding="0" cellspacing="0"
             style="background:#fff;border-radius:14px;box-shadow:0 4px 24px rgba(21,101,192,.10);overflow:hidden;">
        <tr>
          <td style="background:#1565C0;padding:24px 32px;">
            <h1 style="color:#fff;margin:0;font-size:20px;">📋 طلب جديد — ${sanitizeHtml(orgName)}</h1>
            <p style="color:#B3D1F7;margin:6px 0 0;">رقم الطلب: <strong>{{ $json.requestNumber }}</strong></p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              ${buildTableRows(fields)}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px;background:#F4F6FB;border-top:1px solid #DDE3EF;text-align:center;">
            <p style="color:#8888AA;margin:0;font-size:13px;">
              تم الإرسال: {{ $json.submissionDate }} الساعة {{ $json.submissionTime }}
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function buildFriendlyBody(orgName: string, fields: FormField[]): string {
  const rows = fields.filter(f => !f.hidden)
    .map(f => `<p><strong>${sanitizeHtml(f.arabicName)}:</strong> {{ $json.${f.jsKey} || '—' }}</p>`)
    .join('');

  return `<!DOCTYPE html><html dir="rtl" lang="ar">
<head><meta charset="UTF-8"></head>
<body style="font-family:'Cairo',Tahoma,sans-serif;max-width:600px;margin:20px auto;background:#fff;padding:24px;border-radius:14px;border:1px solid #DDE3EF;">
  <div style="background:linear-gradient(135deg,#1565C0,#0D47A1);padding:20px;border-radius:10px;margin-bottom:20px;text-align:center;">
    <h2 style="color:#fff;margin:0;">🎉 طلب جديد!</h2>
    <p style="color:#B3D1F7;margin:8px 0 0;">الرقم المرجعي: <strong>{{ $json.requestNumber }}</strong></p>
  </div>
  <p style="color:#555577;">مرحباً، وصل طلب جديد إلى <strong>${sanitizeHtml(orgName)}</strong>:</p>
  ${rows}
  <p style="color:#8888AA;font-size:13px;border-top:1px solid #DDE3EF;padding-top:12px;margin-top:20px;">
    تاريخ الإرسال: {{ $json.submissionDate }} — {{ $json.submissionTime }}
  </p>
</body></html>`;
}

function buildMinimalBody(fields: FormField[]): string {
  return fields.filter(f => !f.hidden)
    .map(f => `${f.arabicName}: {{ $json.${f.jsKey} || '—' }}`)
    .join('\n');
}

export function buildGmailNode(
  type   : 'admin' | 'user',
  orgName: string,
  n8n    : N8nConfig,
  config : ProjectConfig,
): N8nNode {
  const isAdmin = type === 'admin';
  const fields  = config.fields.filter(f => !f.hidden);

  let body: string;
  if (n8n.emailTemplate === 'corporate') {
    body = buildCorporateBody(orgName, fields);
  } else if (n8n.emailTemplate === 'friendly') {
    body = buildFriendlyBody(orgName, fields);
  } else {
    body = buildMinimalBody(fields);
  }

  const userBody = `<!DOCTYPE html><html dir="rtl" lang="ar">
<head><meta charset="UTF-8"></head>
<body style="font-family:'Cairo',Tahoma,sans-serif;max-width:600px;margin:20px auto;">
  <div style="background:#1565C0;padding:20px;border-radius:10px;text-align:center;color:#fff;">
    <h2 style="margin:0;">✅ تم استلام طلبك</h2>
    <p style="margin:8px 0 0;font-size:18px;">رقمك المرجعي: <strong>{{ $json.requestNumber }}</strong></p>
  </div>
  <div style="padding:20px;background:#fff;border:1px solid #DDE3EF;border-radius:0 0 10px 10px;">
    <p>مرحباً،</p>
    <p>تم استلام طلبك في <strong>${sanitizeHtml(orgName)}</strong> بنجاح.</p>
    <p>احتفظ برقمك المرجعي: <strong>{{ $json.requestNumber }}</strong> للمتابعة والاستفسار.</p>
    <p style="color:#8888AA;font-size:13px;">وقت الاستلام: {{ $json.submissionDate }} — {{ $json.submissionTime }}</p>
  </div>
</body></html>`;

  return {
    id         : uuid(),
    name       : isAdmin ? 'Admin Notification' : 'User Confirmation',
    type       : 'n8n-nodes-base.gmail',
    typeVersion: 2,
    position   : isAdmin ? [900, 300] : [1120, 160],
    parameters : {
      operation: 'send',
      sendTo   : isAdmin ? n8n.adminEmail || '__ADMIN_EMAIL__' : '={{ $json.email }}',
      subject  : isAdmin
        ? `=[اسم المؤسسة] طلب جديد رقم {{ $json.requestNumber }} — ${sanitizeHtml(orgName)}`
        : `=تأكيد استلام طلبك — رقم {{ $json.requestNumber }}`,
      emailType: n8n.emailTemplate === 'minimal' ? 'text' : 'html',
      message  : isAdmin ? body : userBody,
    },
    credentials: {
      gmailOAuth2: {
        id  : 'gmail-credential',
        name: n8n.gmailCredential,
      },
    },
  };
}
