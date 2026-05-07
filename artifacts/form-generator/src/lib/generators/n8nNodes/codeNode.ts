import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';
import type { FormField } from '../../../types/project';
import { sanitizeForCodeInjection } from '../../sanitizers';

export function buildCodeNode(fields: FormField[], timezone: string): N8nNode {
  const requiredFields = fields
    .filter(f => f.required && !f.hidden)
    .map(f => `  '${f.jsKey}': '${sanitizeForCodeInjection(f.arabicName)}',`)
    .join('\n');

  const jsCode = `// ══════════════════════════════════════════
// Validate & Enrich — مُوَلَّد تلقائياً بواسطة مولّد n8n Forms
// ══════════════════════════════════════════

const body = $input.first().json;

// 1. التحقق من الحقول الإلزامية
const REQUIRED = {
${requiredFields}
};

for (const [field, label] of Object.entries(REQUIRED)) {
  if (!body[field] || !body[field].toString().trim()) {
    throw new Error(\`حقل "\${label}" مطلوب ولا يمكن أن يكون فارغاً\`);
  }
}

// 2. توليد رقم الطلب الفريد
function generateRequestNumber() {
  const now   = new Date();
  const yymm  = String(now.getFullYear()).slice(2)
              + String(now.getMonth() + 1).padStart(2, '0');
  const seq   = String(Math.floor(Math.random() * 9000) + 1000);
  return \`REQ-\${yymm}-\${seq}\`;
}

// 3. الوقت بالمنطقة الزمنية الصحيحة
function getLocalTime(timezone) {
  const now     = new Date();
  const options = { timeZone: timezone, hour12: false };
  const dateStr = now.toLocaleDateString('ar-EG', {
    ...options, year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const timeStr = now.toLocaleTimeString('ar-EG', {
    ...options, hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  return { dateStr, timeStr };
}

const { dateStr, timeStr } = getLocalTime('${timezone}');
const requestNumber = generateRequestNumber();

return [{
  json: {
    ...body,
    requestNumber,
    submissionDate: dateStr,
    submissionTime: timeStr,
    status        : 'جديد',
  }
}];`;

  return {
    id         : uuid(),
    name       : 'Validate & Enrich',
    type       : 'n8n-nodes-base.code',
    typeVersion: 2,
    position   : [460, 300],
    parameters : {
      mode  : 'runOnceForAllItems',
      jsCode: jsCode.trim(),
    },
  };
}
