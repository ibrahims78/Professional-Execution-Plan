import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ProjectConfig } from '../types/project';
import { generateFormHtml }      from './generators/formHtmlGenerator';
import { generateN8nWorkflow }   from './generators/n8nWorkflowGenerator';
import { generateInstructions }  from './generators/instructionsGenerator';
import { sanitizeForJson }       from './sanitizers';

export async function buildAndDownloadZip(config: ProjectConfig): Promise<void> {
  const zip = new JSZip();

  const formHtml    = generateFormHtml(config);
  const workflow    = generateN8nWorkflow(config);
  const instructions= generateInstructions(config);
  const projectJson = JSON.stringify(config, null, 2);

  const readmeTxt = `مولّد نماذج الطلبات — نسخة n8n
========================================
الجهة: ${config.orgName}
الحقول: ${config.fields.filter(f => !f.hidden).length}
Webhook Path: /webhook/${config.n8n.webhookPath}
تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}

الملفات:
• form.html         — النموذج الاحترافي (ارفعه على Netlify)
• workflow.json     — ملف n8n جاهز للاستيراد
• تعليمات-الإعداد.md — دليل الإعداد خطوة بخطوة
• project-config.json — لاستئناف التعديل في التطبيق

ابدأ بقراءة تعليمات-الإعداد.md
`;

  zip.file('form.html',               formHtml);
  zip.file('workflow.json',           JSON.stringify(workflow, null, 2));
  zip.file('تعليمات-الإعداد.md',      instructions);
  zip.file('README.txt',              readmeTxt);
  zip.file('project-config.json',     projectJson);

  const blob     = await zip.generateAsync({ type: 'blob' });
  const orgSlug  = sanitizeForJson(config.orgName)
    .replace(/[^\w\u0600-\u06FF]/g, '-')
    .slice(0, 20);
  const dateStr  = new Date().toISOString().split('T')[0];

  saveAs(blob, `نموذج-${orgSlug}-${dateStr}.zip`);
}

export function downloadWorkflowJson(config: ProjectConfig): void {
  const workflow = generateN8nWorkflow(config);
  const blob     = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
  saveAs(blob, 'workflow.json');
}

export function downloadFormHtml(config: ProjectConfig): void {
  const html = generateFormHtml(config);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  saveAs(blob, 'form.html');
}

export function downloadInstructions(config: ProjectConfig): void {
  const md   = generateInstructions(config);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  saveAs(blob, 'تعليمات-الإعداد.md');
}
