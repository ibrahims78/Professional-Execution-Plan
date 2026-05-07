# مولّد نماذج الطلبات الذكي — n8n Edition

تطبيق ويب يحوّل ملفات Excel إلى نموذج HTML احترافي + workflow.json جاهز للاستيراد في n8n، بدون كود.

## Run & Operate

- `pnpm --filter @workspace/form-generator run dev` — تشغيل التطبيق الرئيسي (port 19903)
- `pnpm run typecheck` — فحص TypeScript كامل عبر جميع الحزم
- `pnpm run build` — بناء جميع الحزم

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 6 + CSS-in-JS (inline styles)
- State: Zustand (persist to localStorage)
- Excel: SheetJS (xlsx)
- Drag & Drop: @dnd-kit/core + @dnd-kit/sortable
- ZIP: JSZip + file-saver
- IDs: uuid

## Where things live

```
artifacts/form-generator/src/
├── types/          — TypeScript types (project.ts, n8n.ts)
├── store/          — Zustand stores (projectStore, uiStore)
├── lib/
│   ├── generators/ — مولّدات الملفات (formHtml, n8nWorkflow, instructions)
│   │   └── n8nNodes/ — n8n node builders (webhook, code, sheets, gmail, if, respond, extras)
│   ├── excelReader.ts   — قراءة ملفات Excel بـ SheetJS
│   ├── fieldGuesser.ts  — تخمين نوع الحقل من الاسم العربي
│   ├── sanitizers.ts    — تنقية HTML/JSON/Code
│   └── zipBuilder.ts    — بناء وتنزيل ZIP
├── constants/      — field types, templates, timezones
├── features/
│   ├── importer/   — WelcomeScreen + ImporterScreen
│   ├── editor/     — EditorScreen + N8nSettingsScreen + FieldCard
│   ├── preview/    — PreviewScreen (iframe + workflow graph)
│   └── exporter/   — ExporterScreen (download buttons)
└── components/layout/ — Header + Stepper
```

## Architecture decisions

- **100% Client-Side**: لا خادم، لا قاعدة بيانات — كل الحوسبة في المتصفح
- **RTL-First**: كل الواجهة بـ `dir="rtl"` ونمط Cairo font
- **Inline Styles**: CSS-in-JS مباشر بدلاً من Tailwind للتحكم الكامل في التصميم RTL
- **Step-based Flow**: 5 خطوات (welcome → import → editor → n8n settings → preview/export)
- **LocalStorage Persist**: المشروع يُحفظ تلقائياً ويُستأنف عند إعادة التحميل

## Product

المستخدم يمر بـ 5 خطوات:
1. **الاستقبال** — شرح النظام + قوالب جاهزة + رفع Excel
2. **الاستيراد** — قراءة Excel وعرض الحقول المكتشفة
3. **تعديل الحقول** — drag & drop + تعديل نوع/اسم/خيارات كل حقل
4. **إعدادات n8n** — Sheets ID، webhook path، Gmail، قنوات إضافية
5. **معاينة + تصدير** — iframe preview + workflow graph + تنزيل ZIP

## User preferences

- واجهة عربية RTL بالكامل
- خط Cairo
- اللون الأساسي: #1565C0 (أزرق)، لون n8n: #FF6D5A (برتقالي)

## Gotchas

- ملف `@types/file-saver` و `@types/uuid` مطلوبان في devDependencies
- PreviewScreen يستخدم iframe مع `sandbox="allow-scripts allow-same-origin"`
- الـ setPreviewTab في uiStore يدعم قيمة ثالثة: `'export'`
