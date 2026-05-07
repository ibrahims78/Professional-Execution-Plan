import type { ProjectConfig } from '../../types/project';

export function generateInstructions(config: ProjectConfig): string {
  const { orgName, fields, n8n } = config;
  const visibleFields = fields.filter(f => !f.hidden);

  const colTable = [
    '| العمود | اسم الحقل | النوع | ملاحظة |',
    '|--------|----------|-------|--------|',
    '| A | رقم الطلب | تلقائي | يُولَّد بواسطة n8n |',
    '| B | تاريخ الإرسال | تلقائي | يُولَّد بواسطة n8n |',
    '| C | وقت الإرسال | تلقائي | يُولَّد بواسطة n8n |',
    ...visibleFields.map((f, i) =>
      `| ${String.fromCharCode(68 + i)} | ${f.arabicName} | ${f.type} | ${f.required ? 'إلزامي' : 'اختياري'} |`
    ),
    `| ${String.fromCharCode(68 + visibleFields.length)} | الحالة | تلقائي | افتراضي: جديد |`,
  ].join('\n');

  const today = new Date().toLocaleDateString('ar-SA', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return `# دليل الإعداد — نظام الطلبات بـ n8n
## المشروع: ${orgName}
## تاريخ الإنشاء: ${today}

---

## الخطوة 1: إنشاء Google Sheets

1. اذهب إلى https://sheets.google.com
2. أنشئ جدولاً جديداً واسمه: **${n8n.sheetName}**
3. أضف الأعمدة التالية في الصف الأول:

${colTable}

4. نسّق صف العناوين (لون خلفية + خط عريض)
5. ثبّت الصف الأول: عرض → تجميد → صف واحد
6. احفظ معرّف الجدول من الرابط:
   \`/spreadsheets/d/**[هذا_هو_المعرّف]**/edit\`
   ${n8n.spreadsheetId ? `**معرّفك الحالي:** ${n8n.spreadsheetId}` : '⚠️ **لم يُدخَل معرّف بعد — أضفه في إعدادات n8n**'}

---

## الخطوة 2: إعداد Credentials في n8n

### 2.1 Google Sheets
1. n8n → Settings → Credentials → Add Credential
2. اختر: **Google Sheets OAuth2 API**
3. الاسم المطلوب في هذا المشروع: **${n8n.sheetsCredential}**
4. اتبع خطوات ربط حساب Google

### 2.2 Gmail
1. n8n → Settings → Credentials → Add Credential
2. اختر: **Gmail OAuth2**
3. الاسم المطلوب في هذا المشروع: **${n8n.gmailCredential}**
4. اتبع خطوات ربط حساب Gmail
${n8n.extraChannels.map(ch => `
### 2.3 ${ch.label}
- اختر Credential مناسب للخدمة: **${ch.type}**
- الاسم: **${ch.credential}**`).join('\n')}

---

## الخطوة 3: استيراد workflow.json

1. n8n → Workflows → Import from File
2. اختر ملف **workflow.json** من هذه الحزمة
3. ستجد الـ Workflow جاهزاً مع كل الـ Nodes
4. تحقق من ربط الـ Credentials لكل Node:
   - **Save to Google Sheets** → ${n8n.sheetsCredential}
   - **Admin Notification** → ${n8n.gmailCredential}
   ${n8n.enableUserEmail ? `- **User Confirmation** → ${n8n.gmailCredential}` : ''}
5. اضغط **Save**

---

## الخطوة 4: تفعيل الـ Workflow والحصول على Webhook URL

1. في الـ Workflow، اضغط زر التفعيل (التبديل إلى ON)
2. انقر على Node **Webhook Trigger**
3. انسخ الـ **Production URL**:
   \`https://[عنوان-n8n]/webhook/${n8n.webhookPath}\`
4. احتفظ بهذا الرابط للخطوة التالية

---

## الخطوة 5: ربط النموذج بـ n8n

1. افتح ملف **form.html** في محرر نصوص
2. ابحث عن: \`__N8N_WEBHOOK_URL__\`
3. استبدله بـ Webhook URL من الخطوة 4
4. احفظ الملف

---

## الخطوة 6: استضافة النموذج على Netlify

1. اذهب إلى: https://app.netlify.com/drop
2. اسحب ملف **form.html** وأفلته
3. انتظر ثوانٍ → احصل على رابط مثل:
   \`https://amazing-babbage-xxxx.netlify.app\`
4. هذا هو رابط النموذج للعملاء!

---

## الخطوة 7: اختبار شامل

1. افتح رابط Netlify في المتصفح
2. عبّئ النموذج كاملاً واضغط "إرسال"
3. تحقق من:
   - ✅ ظهور رقم الطلب في صفحة النجاح
   - ✅ وصول البيانات لـ Google Sheets بالأعمدة الصحيحة
   - ✅ وصول إيميل الإشعار للمسؤول (${n8n.adminEmail || '—'})
   ${n8n.enableUserEmail ? '- ✅ وصول تأكيد الاستلام للعميل' : ''}
4. إذا نجح كل شيء — النظام جاهز 🎉

---

## استكشاف الأخطاء

**لم تصل البيانات لـ Sheets:**
→ تحقق من تفعيل الـ Workflow (التبديل أخضر)
→ افتح Executions في n8n وابحث عن السبب
→ تحقق من صحة معرّف الجدول: \`${n8n.spreadsheetId || '—'}\`

**لم يصل الإيميل:**
→ تحقق من Credentials في n8n
→ أعد ربط حساب Gmail

**خطأ CORS في المتصفح:**
→ تحقق من أن الـ Webhook URL صحيح في form.html
→ تحقق من تفعيل الـ Workflow

---

*دليل مُولَّد تلقائياً — مولّد نماذج الطلبات بـ n8n — ${today}*
`;
}
